import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../api/client';
import { getErrorMessage } from '../lib/errors';
import { collectPantryNames, isInPantry, typedNames } from '../lib/matchScore';
import type { RecipeDetailData } from '../lib/recipeTypes';
import { Button } from '../components/ui/Button';
import { RecipeDetailError } from '../components/recipe-detail/RecipeDetailError';
import { RecipeDetailHeader } from '../components/recipe-detail/RecipeDetailHeader';
import { RecipeDetailSkeleton } from '../components/recipe-detail/RecipeDetailSkeleton';
import { RecipeIngredients } from '../components/recipe-detail/RecipeIngredients';
import { RecipeInstructions } from '../components/recipe-detail/RecipeInstructions';
import { RecipeMacros } from '../components/recipe-detail/RecipeMacros';
import { RecipeServingsControl } from '../components/recipe-detail/RecipeServingsControl';
import { RecipeTimeSummary } from '../components/recipe-detail/RecipeTimeSummary';
import { scaleAmount } from '../lib/servings';

export const RecipeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<RecipeDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pantryNames, setPantryNames] = useState<string[]>([]);
  const [servings, setServings] = useState<number>(1);

  useEffect(() => {
    if (!id) return;
    let active = true;
    api
      .get<RecipeDetailData>(`/recipes/${id}`)
      .then((response) => {
        if (!active) return;
        setError('');
        setServings(response.data.servings || 1);
        setRecipe(response.data);
      })
      .catch((err) => {
        console.error('Failed to load recipe:', err);
        if (active) setError(getErrorMessage(err, 'Recipe not found.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    api
      .get('/pantry')
      .then((res) => {
        if (active) setPantryNames(collectPantryNames(res.data));
      })
      .catch(() => {
        // ignore pantry errors so the recipe still loads
      });

    return () => {
      active = false;
    };
  }, [id]);

  const isMissing = (ingredientName: string) =>
    !isInPantry(ingredientName, pantryNames, typedNames(recipe?.ingredients ?? []));
  const baseServings = recipe?.servings || 1;
  const scaledAmount = (amount: number) => scaleAmount(amount, servings, baseServings);
  const totalTime =
    recipe?.totalTimeMinutes ?? (recipe?.prepTimeMinutes ?? 0) + (recipe?.cookTimeMinutes ?? 0);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-50/70 to-transparent" />

      <div className="relative mx-auto max-w-5xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('/favorites')}
          className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[12px] font-semibold text-muted ring-1 ring-line transition-colors hover:text-ink hover:ring-brand-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to saved recipes
        </button>

        {loading ? (
          <RecipeDetailSkeleton />
        ) : error ? (
          <RecipeDetailError message={error} />
        ) : recipe ? (
          <article className="animate-rise mt-5 overflow-hidden rounded-3xl border border-line bg-surface shadow-lift">
            <RecipeDetailHeader recipe={recipe}>
              <RecipeServingsControl
                servings={servings}
                baseServings={baseServings}
                onChange={setServings}
              />

              <RecipeMacros recipe={recipe} />

              <div className="mt-8 grid gap-7 md:grid-cols-[minmax(0,0.85fr)_1.15fr]">
                <RecipeIngredients
                  ingredients={recipe.ingredients}
                  isMissing={isMissing}
                  scaledAmount={scaledAmount}
                />
                <RecipeInstructions instructions={recipe.instructions} />
              </div>

              <RecipeTimeSummary
                totalTime={totalTime}
                prepTimeMinutes={recipe.prepTimeMinutes}
                cookTimeMinutes={recipe.cookTimeMinutes}
              />
            </RecipeDetailHeader>
          </article>
        ) : null}

        {!loading && !error && !recipe && (
          <div className="mt-5 text-center">
            <Link to="/favorites">
              <Button variant="secondary">
                <ArrowLeft className="h-4 w-4" />
                Return to saved recipes
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
