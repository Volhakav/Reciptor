import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { AlertCircle, Check, Loader2, Plus, X } from 'lucide-react';
import { Button } from '../components/ui/Button';

const DIET_OPTIONS = [
  { value: 'weight_loss', label: 'Weight Loss' },
  { value: 'weight_gain', label: 'Muscle Gain' },
  { value: 'keto', label: 'Keto' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'gluten_free', label: 'Gluten-Free' },
  { value: 'lactose_free', label: 'Lactose-Free' },
];

const ALLERGEN_OPTIONS = [
  'gluten',
  'lactose',
  'nuts',
  'eggs',
  'fish',
  'shellfish',
  'soy',
  'celery',
  'mustard',
  'sesame',
  'sulfites',
  'lupin',
  'molluscs',
];

const CUISINE_OPTIONS = [
  'polish',
  'italian',
  'asian',
  'mexican',
  'french',
  'indian',
  'mediterranean',
  'american',
];

interface Preferences {
  dietType?: string | null;
  allergens: string[];
  excludedIngredients: string[];
  cuisinePreferences: string[];
}

export const PreferencesPage: React.FC = () => {
  const [prefs, setPrefs] = useState<Preferences>({
    dietType: undefined,
    allergens: [],
    excludedIngredients: [],
    cuisinePreferences: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  // local draft state
  const [draftDiet, setDraftDiet] = useState<string>('');
  const [draftAllergen, setDraftAllergen] = useState<string>('');
  const [draftExcluded, setDraftExcluded] = useState<string>('');
  const [draftCuisine, setDraftCuisine] = useState<string>('');

  useEffect(() => {
    fetchPrefs();
  }, []);

  const fetchPrefs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/preferences');
      setPrefs({
        dietType: res.data.dietType || undefined,
        allergens: res.data.allergens || [],
        excludedIngredients: res.data.excludedIngredients || [],
        cuisinePreferences: res.data.cuisinePreferences || [],
      });
      setDraftDiet(res.data.dietType || '');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load preferences.');
    } finally {
      setLoading(false);
    }
  };

  const toggleAllergen = (allergen: string) => {
    setJustSaved(false);
    setPrefs((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter((a) => a !== allergen)
        : [...prev.allergens, allergen],
    }));
  };

  const toggleExcluded = (ingredient: string) => {
    setJustSaved(false);
    setPrefs((prev) => ({
      ...prev,
      excludedIngredients: prev.excludedIngredients.includes(ingredient)
        ? prev.excludedIngredients.filter((i) => i !== ingredient)
        : [...prev.excludedIngredients, ingredient],
    }));
  };

  const toggleCuisine = (cuisine: string) => {
    setJustSaved(false);
    setPrefs((prev) => ({
      ...prev,
      cuisinePreferences: prev.cuisinePreferences.includes(cuisine)
        ? prev.cuisinePreferences.filter((c) => c !== cuisine)
        : [...prev.cuisinePreferences, cuisine],
    }));
  };

  const addDraftAllergen = () => {
    const a = draftAllergen.trim();
    if (!a || prefs.allergens.includes(a)) return;
    setJustSaved(false);
    setPrefs((prev) => ({ ...prev, allergens: [...prev.allergens, a] }));
    setDraftAllergen('');
  };

  const addDraftExcluded = () => {
    const i = draftExcluded.trim();
    if (!i || prefs.excludedIngredients.includes(i)) return;
    setJustSaved(false);
    setPrefs((prev) => ({ ...prev, excludedIngredients: [...prev.excludedIngredients, i] }));
    setDraftExcluded('');
  };

  const addDraftCuisine = () => {
    const c = draftCuisine.trim();
    if (!c || prefs.cuisinePreferences.includes(c)) return;
    setJustSaved(false);
    setPrefs((prev) => ({ ...prev, cuisinePreferences: [...prev.cuisinePreferences, c] }));
    setDraftCuisine('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/preferences', {
        dietType: draftDiet || null,
        allergens: prefs.allergens,
        excludedIngredients: prefs.excludedIngredients,
        cuisinePreferences: prefs.cuisinePreferences,
      });

      // Reflect exactly what the backend stored.
      if (res.data) {
        setPrefs({
          dietType: res.data.dietType || undefined,
          allergens: res.data.allergens || [],
          excludedIngredients: res.data.excludedIngredients || [],
          cuisinePreferences: res.data.cuisinePreferences || [],
        });
        setDraftDiet(res.data.dietType || '');
      }

      setError('');
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  const customAllergens = prefs.allergens.filter((a) => !ALLERGEN_OPTIONS.includes(a));
  const customCuisines = prefs.cuisinePreferences.filter((c) => !CUISINE_OPTIONS.includes(c));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-canvas text-ink pb-14">
      <div className="relative mx-auto max-w-2xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-sun-500 text-white shadow-glow">
            <Check className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
              User Preferences
            </h1>
            <p className="mt-0.5 text-[13px] text-muted">
              Save your preferences to be automatically applied when generating recipes.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-berry-500/25 bg-berry-50 p-3 text-[12.5px] font-medium text-berry-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="mt-6 rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6 space-y-5"
        >
          {/* Diet */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Default Diet
            </p>
            <select
              value={draftDiet}
              onChange={(e) => {
                setDraftDiet(e.target.value);
                setJustSaved(false);
              }}
              className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            >
              <option value="">Not selected</option>
              {DIET_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Allergens */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Allergens</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ALLERGEN_OPTIONS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAllergen(a)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    prefs.allergens.includes(a)
                      ? 'bg-brand-500 text-white'
                      : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2'
                  }`}
                >
                  #{a}
                </button>
              ))}
            </div>
            {customAllergens.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {customAllergens.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAllergen(a)}
                    title={`Remove ${a}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-berry-50 hover:text-berry-600 hover:ring-berry-500/25"
                  >
                    #{a}
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={draftAllergen}
                onChange={(e) => setDraftAllergen(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addDraftAllergen();
                  }
                }}
                placeholder="Add custom allergen…"
                className="flex-1 h-10 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none"
              />
              <Button type="button" size="sm" onClick={addDraftAllergen}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            <p className="text-[11px] text-muted">
              {prefs.allergens.length > 0
                ? `Active (${prefs.allergens.length}): ${prefs.allergens.join(', ')}`
                : 'No allergens selected.'}
            </p>
          </div>

          {/* Excluded ingredients */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Excluded Ingredients
            </p>
            {prefs.excludedIngredients.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {prefs.excludedIngredients.map((ing) => (
                  <button
                    key={ing}
                    type="button"
                    onClick={() => toggleExcluded(ing)}
                    title={`Remove ${ing}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-berry-50 hover:text-berry-600 hover:ring-berry-500/25"
                  >
                    #{ing}
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-muted">No excluded ingredients yet.</p>
            )}
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={draftExcluded}
                onChange={(e) => setDraftExcluded(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addDraftExcluded();
                  }
                }}
                placeholder="e.g. nuts, dill, onion…"
                className="flex-1 h-10 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none"
              />
              <Button type="button" size="sm" onClick={addDraftExcluded}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Preferred cuisines */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Preferred Cuisines
            </p>
            <div className="flex flex-wrap gap-2">
              {CUISINE_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCuisine(c)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    prefs.cuisinePreferences.includes(c)
                      ? 'bg-brand-500 text-white'
                      : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2'
                  }`}
                >
                  #{c}
                </button>
              ))}
            </div>
            {customCuisines.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {customCuisines.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCuisine(c)}
                    title={`Remove ${c}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-berry-50 hover:text-berry-600 hover:ring-berry-500/25"
                  >
                    #{c}
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={draftCuisine}
                onChange={(e) => setDraftCuisine(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addDraftCuisine();
                  }
                }}
                placeholder="Add cuisine…"
                className="flex-1 h-10 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none"
              />
              <Button type="button" size="sm" onClick={addDraftCuisine}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {justSaved && (
            <div className="flex items-start gap-2.5 rounded-xl border border-leaf-200 bg-leaf-50 p-3 text-[12.5px] font-medium text-leaf-700">
              <Check className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Preferences saved to your account. They will be applied automatically when
                generating recipes.
              </span>
            </div>
          )}

          <Button
            type="submit"
            loading={saving}
            variant={justSaved ? 'soft' : 'primary'}
            className="w-full"
          >
            {justSaved ? (
              <>
                <Check className="h-4 w-4" />
                Saved
              </>
            ) : (
              'Save Preferences'
            )}
          </Button>
        </form>

        <p className="mt-4 text-[12px] text-muted">
          Everything you add here is stored in your account. Come back to this page anytime to see
          the full list and change or remove any entry. Preferences are applied automatically when
          generating recipes — diet, allergens and excluded ingredients don't need to be selected
          again.
        </p>
      </div>
    </div>
  );
};
