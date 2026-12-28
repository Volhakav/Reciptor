import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { getErrorMessage } from '../lib/errors';
import { collectPantryNames, isInPantry, typedNames } from '../lib/matchScore';
import { GeneratorEmptyState } from '../components/generator/GeneratorEmptyState';
import { GeneratorForm } from '../components/generator/GeneratorForm';
import { GeneratorHero } from '../components/generator/GeneratorHero';
import { GeneratorRecipeSkeleton } from '../components/generator/GeneratorRecipeSkeleton';
import { RecipeResultCard } from '../components/generator/RecipeResultCard';
import { RecipeSelector } from '../components/generator/RecipeSelector';
import { ShoppingListModal } from '../components/generator/ShoppingListModal';
import type { AddNotice, GeneratedRecipe } from '../components/generator/types';

export const GeneratorPage: React.FC = () => {
  const [ingredientInput, setIngredientInput] = useState('');
  const [ingredients, setIngredients] = useState<string[]>([
    'chicken breast',
    'eggs',
    'spinach',
    'cheese',
  ]);
  const [dietType, setDietType] = useState('weight_loss');
  const [servings, setServings] = useState(1);
  const [category, setCategory] = useState('');
  const [maxTime, setMaxTime] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [excludeIngredients, setExcludeIngredients] = useState('');
  const [recipes, setRecipes] = useState<GeneratedRecipe[]>([]);
  const [activeRecipe, setActiveRecipe] = useState(0);
  const [pantryNames, setPantryNames] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [shoppingOpen, setShoppingOpen] = useState(false);
  const [buyChecked, setBuyChecked] = useState<Set<number>>(new Set());
  const [copiedBuy, setCopiedBuy] = useState(false);
  const [addNotice, setAddNotice] = useState<AddNotice | null>(null);

  useEffect(() => {
    api
      .get('/pantry')
      .then((res) => {
        setPantryNames(collectPantryNames(res.data));
      })
      .catch(() => {});
  }, []);

  // Load user preferences so the generator form is consistent with account settings
  useEffect(() => {
    api
      .get('/preferences')
      .then((res) => {
        const data = res.data || {};
        if (data.dietType) setDietType(data.dietType);
        if (data.cuisinePreferences?.[0]) setCuisine(data.cuisinePreferences[0]);
        if (data.excludedIngredients?.length) {
          setExcludeIngredients(data.excludedIngredients.join(', '));
        }
      })
      .catch(() => {});
  }, []);

  const recipe = recipes.length > 0 ? recipes[activeRecipe] : null;
  const totalMinutes = recipe
    ? (recipe.totalTimeMinutes ?? (recipe.prepTimeMinutes ?? 0) + (recipe.cookTimeMinutes ?? 0))
    : 0;

  const handleAddIngredient = (event: React.FormEvent) => {
    event.preventDefault();
    if (ingredientInput.trim() && !ingredients.includes(ingredientInput.trim())) {
      setIngredients([...ingredients, ingredientInput.trim()]);
      setIngredientInput('');
    }
  };

  const handleRemoveIngredient = (item: string) => {
    setIngredients(ingredients.filter((ingredient) => ingredient !== item));
  };

  const handleQuickAdd = (item: string) => {
    setIngredients([...ingredients, item]);
  };

  const handleUsePantry = async () => {
    try {
      const res = await api.get('/pantry');
      const names = collectPantryNames(res.data);
      setIngredients((prev) => {
        const set = new Set(prev.map((item) => item.toLowerCase().trim()));
        const next = [...prev];
        for (const name of names) {
          if (!set.has(name.toLowerCase().trim())) {
            next.push(name);
            set.add(name.toLowerCase().trim());
          }
        }
        return next;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) {
      setError('Please add at least one ingredient!');
      return;
    }

    setError('');
    setLoading(true);
    setRecipes([]);
    setSavedIds(new Set());
    setAddNotice(null);

    try {
      const response = await api.post<GeneratedRecipe[]>('/recipes/generate', {
        ingredients,
        dietType,
        servings,
        category: category || undefined,
        maxTimeMinutes: maxTime ? Number(maxTime) : undefined,
        cuisine: cuisine.trim() || undefined,
        excludeIngredients: excludeIngredients
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean),
      });

      setRecipes(response.data || []);
      setActiveRecipe(0);
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to generate recipe. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToFavorites = async () => {
    const recipeId = recipe?.id;
    if (!recipeId) return;
    try {
      await api.post(`/recipes/${recipeId}/save`);
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.add(recipeId);
        return next;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const isMissing = (ingredient: { name: string }) =>
    !isInPantry(ingredient.name, pantryNames, typedNames(recipe?.ingredients ?? []));

  const showAddNotice = (tone: AddNotice['tone'], text: string) => {
    setAddNotice({ tone, text });
    window.setTimeout(() => setAddNotice(null), 4000);
  };

  const handleAddMissingToShoppingList = async () => {
    if (!recipe) return;

    const missing = recipe.ingredients.filter((ingredient) => isMissing(ingredient));
    if (missing.length === 0) {
      showAddNotice('info', 'Nothing to add — everything is already in your pantry.');
      return;
    }

    const results = await Promise.allSettled(
      missing.map((ingredient) => {
        const amount = Number(ingredient.amount);
        return api.post('/shopping-list/items', {
          productName: ingredient.name,
          amount: Number.isFinite(amount) ? amount : undefined,
          unit: ingredient.unit || undefined,
        });
      }),
    );

    const added = results.filter((result) => result.status === 'fulfilled').length;
    if (added === 0) {
      showAddNotice('error', 'Failed to add items to the shopping list.');
      return;
    }

    showAddNotice(
      'success',
      added === 1
        ? 'Added 1 missing ingredient to your shopping list.'
        : `Added ${added} missing ingredients to your shopping list.`,
    );
  };

  const openShopping = () => {
    if (!recipe) return;
    const initial = new Set<number>();
    recipe.ingredients.forEach((ingredient, index) => {
      if (isMissing(ingredient)) initial.add(index);
    });
    setBuyChecked(initial);
    setCopiedBuy(false);
    setShoppingOpen(true);
  };

  const toggleBuy = (index: number) => {
    setBuyChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const copyBuyList = async () => {
    if (!recipe) return;
    const text = recipe.ingredients
      .filter((_, index) => buyChecked.has(index))
      .map((ingredient) => `${ingredient.amount} ${ingredient.unit} ${ingredient.name}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBuy(true);
      window.setTimeout(() => setCopiedBuy(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-50/80 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
        <GeneratorHero />

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(320px,390px)_1fr] lg:items-start">
          <GeneratorForm
            ingredients={ingredients}
            ingredientInput={ingredientInput}
            dietType={dietType}
            servings={servings}
            category={category}
            cuisine={cuisine}
            maxTime={maxTime}
            excludeIngredients={excludeIngredients}
            error={error}
            loading={loading}
            onIngredientInputChange={setIngredientInput}
            onAddIngredient={handleAddIngredient}
            onRemoveIngredient={handleRemoveIngredient}
            onUsePantry={handleUsePantry}
            onQuickAdd={handleQuickAdd}
            onDietChange={setDietType}
            onServingsChange={setServings}
            onCategoryChange={setCategory}
            onCuisineChange={setCuisine}
            onMaxTimeChange={setMaxTime}
            onExcludeIngredientsChange={setExcludeIngredients}
            onGenerate={handleGenerate}
          />

          <div className="min-w-0">
            {loading && <GeneratorRecipeSkeleton />}

            {!loading && recipes.length === 0 && <GeneratorEmptyState />}

            {!loading && recipes.length > 0 && recipe && (
              <div className="space-y-4">
                <RecipeSelector
                  count={recipes.length}
                  active={activeRecipe}
                  onSelect={setActiveRecipe}
                />

                <RecipeResultCard
                  recipe={recipe}
                  dietType={dietType}
                  totalMinutes={totalMinutes}
                  pantryNames={pantryNames}
                  saved={recipe.id ? savedIds.has(recipe.id) : false}
                  notice={addNotice}
                  onGenerate={handleGenerate}
                  onSave={handleSaveToFavorites}
                  onOpenShopping={openShopping}
                  onAddMissingToShoppingList={handleAddMissingToShoppingList}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {shoppingOpen && recipe && (
        <ShoppingListModal
          recipe={recipe}
          checked={buyChecked}
          copied={copiedBuy}
          onToggle={toggleBuy}
          onClose={() => setShoppingOpen(false)}
          onCopy={copyBuyList}
        />
      )}
    </div>
  );
};
