import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { AlertCircle, Check, Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';

const DIET_OPTIONS = [
  { value: 'weight_loss', label: 'Redukcja wagi' },
  { value: 'weight_gain', label: 'Przyrost masy' },
  { value: 'keto', label: 'Keto' },
  { value: 'balanced', label: 'Zrównoważona' },
  { value: 'vegan', label: 'Wegeńska' },
  { value: 'vegetarian', label: 'Wegetariańska' },
  { value: 'gluten_free', label: 'Bezglutenowa' },
  { value: 'lactose_free', label: 'Bez laktozy' },
];

const ALLERGEN_OPTIONS = [
  'gluten',
  'laktoza',
  'orzechy',
  'jaja',
  'ryby',
  'owoce morza',
  'soja',
  'seler',
  'gorczyca',
  'sezam',
  'dwutlenek siarki',
  'lupina',
  'mięczaki',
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
    setPrefs((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter((a) => a !== allergen)
        : [...prev.allergens, allergen],
    }));
  };

  const toggleExcluded = (ingredient: string) => {
    setPrefs((prev) => ({
      ...prev,
      excludedIngredients: prev.excludedIngredients.includes(ingredient)
        ? prev.excludedIngredients.filter((i) => i !== ingredient)
        : [...prev.excludedIngredients, ingredient],
    }));
  };

  const toggleCuisine = (cuisine: string) => {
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
    setPrefs((prev) => ({ ...prev, allergens: [...prev.allergens, a] }));
    setDraftAllergen('');
  };

  const addDraftExcluded = () => {
    const i = draftExcluded.trim();
    if (!i || prefs.excludedIngredients.includes(i)) return;
    setPrefs((prev) => ({ ...prev, excludedIngredients: [...prev.excludedIngredients, i] }));
    setDraftExcluded('');
  };

  const addDraftCuisine = () => {
    const c = draftCuisine.trim();
    if (!c || prefs.cuisinePreferences.includes(c)) return;
    setPrefs((prev) => ({ ...prev, cuisinePreferences: [...prev.cuisinePreferences, c] }));
    setDraftCuisine('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/preferences', {
        dietType: draftDiet || undefined,
        allergens: prefs.allergens,
        excludedIngredients: prefs.excludedIngredients,
        cuisinePreferences: prefs.cuisinePreferences,
      });
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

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
              Preferencje użytkownika
            </h1>
            <p className="mt-0.5 text-[13px] text-muted">
              Zapisz swoje preferencje, aby były automatycznie stosowane przy generowaniu przepisów.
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
              Dieta (domyślna)
            </p>
            <select
              value={draftDiet}
              onChange={(e) => setDraftDiet(e.target.value)}
              className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            >
              <option value="">Nie wybrano</option>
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
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Alergeny</p>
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
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={draftAllergen}
                onChange={(e) => setDraftAllergen(e.target.value)}
                placeholder="Dodaj własny alergen…"
                className="flex-1 h-10 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none"
              />
              <Button type="button" size="sm" onClick={addDraftAllergen}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            {prefs.allergens.length > 0 && (
              <p className="text-[11px] text-muted">Aktywne: {prefs.allergens.join(', ')}</p>
            )}
          </div>

          {/* Excluded ingredients */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Wykluczone składniki
            </p>
            <div className="flex flex-wrap gap-2">
              {prefs.excludedIngredients.map((ing) => (
                <button
                  key={ing}
                  type="button"
                  onClick={() => toggleExcluded(ing)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2'}`}
                >
                  #{ing}
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={draftExcluded}
                onChange={(e) => setDraftExcluded(e.target.value)}
                placeholder="np. orzechy, koper, cebula…"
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
              Preferowane kuchnie
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                'polish',
                'italian',
                'asian',
                'mexican',
                'french',
                'indian',
                'mediterranean',
                'american',
              ].map((c) => (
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
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={draftCuisine}
                onChange={(e) => setDraftCuisine(e.target.value)}
                placeholder="Dodaj kuchnię…"
                className="flex-1 h-10 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none"
              />
              <Button type="button" size="sm" onClick={addDraftCuisine}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <Button type="submit" loading={saving} className="w-full">
            Zapisz preferencje
          </Button>
        </form>

        <p className="mt-4 text-[12px] text-muted">
          Preferencje są automatycznie używane przy każdym generowaniu przepisu — dieta, alergeny i
          wykluczone składniki nie muszą być wybierane ponownie.
        </p>
      </div>
    </div>
  );
};
