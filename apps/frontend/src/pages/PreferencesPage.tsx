import React, { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { getErrorMessage } from '../lib/errors';
import { Button } from '../components/ui/Button';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { AllergensSection } from '../components/preferences/AllergensSection';
import { CuisinePreferencesSection } from '../components/preferences/CuisinePreferencesSection';
import { DietPreference } from '../components/preferences/DietPreference';
import { ExcludedIngredientsSection } from '../components/preferences/ExcludedIngredientsSection';
import { PreferencesSavedNotice } from '../components/preferences/PreferencesSavedNotice';
import type { Preferences } from '../components/preferences/types';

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
  const [draftDiet, setDraftDiet] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get<Preferences>('/preferences')
      .then((res) => {
        if (!active) return;
        setPrefs({
          dietType: res.data.dietType || undefined,
          allergens: res.data.allergens || [],
          excludedIngredients: res.data.excludedIngredients || [],
          cuisinePreferences: res.data.cuisinePreferences || [],
        });
        setDraftDiet(res.data.dietType || '');
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load preferences.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleAllergen = (allergen: string) => {
    setJustSaved(false);
    setPrefs((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter((value) => value !== allergen)
        : [...prev.allergens, allergen],
    }));
  };

  const toggleExcluded = (ingredient: string) => {
    setJustSaved(false);
    setPrefs((prev) => ({
      ...prev,
      excludedIngredients: prev.excludedIngredients.includes(ingredient)
        ? prev.excludedIngredients.filter((value) => value !== ingredient)
        : [...prev.excludedIngredients, ingredient],
    }));
  };

  const toggleCuisine = (cuisine: string) => {
    setJustSaved(false);
    setPrefs((prev) => ({
      ...prev,
      cuisinePreferences: prev.cuisinePreferences.includes(cuisine)
        ? prev.cuisinePreferences.filter((value) => value !== cuisine)
        : [...prev.cuisinePreferences, cuisine],
    }));
  };

  const addAllergen = (allergen: string) => {
    if (prefs.allergens.includes(allergen)) return;
    setJustSaved(false);
    setPrefs((prev) => ({ ...prev, allergens: [...prev.allergens, allergen] }));
  };

  const addExcluded = (ingredient: string) => {
    if (prefs.excludedIngredients.includes(ingredient)) return;
    setJustSaved(false);
    setPrefs((prev) => ({
      ...prev,
      excludedIngredients: [...prev.excludedIngredients, ingredient],
    }));
  };

  const addCuisine = (cuisine: string) => {
    if (prefs.cuisinePreferences.includes(cuisine)) return;
    setJustSaved(false);
    setPrefs((prev) => ({
      ...prev,
      cuisinePreferences: [...prev.cuisinePreferences, cuisine],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put<Preferences>('/preferences', {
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
      // Keep the confirmation visible until the user edits something or
      // reloads the page, so it is clearly visible that the save succeeded.
      setJustSaved(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save preferences.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-canvas pb-14 text-ink">
      <div className="relative mx-auto max-w-2xl px-4 pt-8 sm:px-6 lg:px-8">
        <PageHeader
          compact
          icon={<Check className="h-5 w-5" />}
          title="User Preferences"
          subtitle="Save your preferences to be automatically applied when generating recipes."
        />

        {error && <ErrorBanner message={error} />}

        <form
          onSubmit={handleSave}
          className="mt-6 space-y-5 rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6"
        >
          <DietPreference
            value={draftDiet}
            onChange={(value) => {
              setDraftDiet(value);
              setJustSaved(false);
            }}
          />

          <AllergensSection
            selected={prefs.allergens}
            onToggle={toggleAllergen}
            onAdd={addAllergen}
          />

          <ExcludedIngredientsSection
            selected={prefs.excludedIngredients}
            onToggle={toggleExcluded}
            onAdd={addExcluded}
          />

          <CuisinePreferencesSection
            selected={prefs.cuisinePreferences}
            onToggle={toggleCuisine}
            onAdd={addCuisine}
          />

          {justSaved && <PreferencesSavedNotice />}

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
