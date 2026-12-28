import React from 'react';
import { Salad } from 'lucide-react';
import { computeMatch, isInPantry, typedNames } from '../../lib/matchScore';
import type { RecipeIngredient } from '../../lib/recipeTypes';

interface RecipePantryIngredientsProps {
  ingredients: RecipeIngredient[];
  pantryNames: string[];
}

export const RecipePantryIngredients: React.FC<RecipePantryIngredientsProps> = ({
  ingredients,
  pantryNames,
}) => {
  const owned = typedNames(ingredients);
  // Pantry only, so the percentage is the same as in history and favorites.
  const match = computeMatch(ingredients, pantryNames);

  return (
    <div>
      <h3 className="mb-2.5 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-muted">
        <Salad className="h-4 w-4 text-brand-500" />
        Ingredients
      </h3>

      {pantryNames.length > 0 && ingredients.length > 0 && (
        <div className="mb-2">
          <div className="flex items-center justify-between text-[10.5px] font-semibold">
            <span className="text-muted">Pantry match</span>
            <span
              className={
                match.percent >= 80
                  ? 'text-leaf-600'
                  : match.percent >= 50
                    ? 'text-brand-600'
                    : 'text-berry-600'
              }
            >
              {match.have}/{match.total} ({match.percent}%)
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-canvas">
            <div
              className={`h-full rounded-full transition-all ${match.percent >= 80 ? 'bg-leaf-500' : match.percent >= 50 ? 'bg-brand-500' : 'bg-berry-500'}`}
              style={{ width: `${match.percent}%` }}
            />
          </div>
        </div>
      )}

      <div className="mb-2 flex items-center gap-3 text-[10.5px] font-semibold text-muted">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-brand-500" /> to buy
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-line-strong" /> have
        </span>
      </div>

      <ul className="divide-y divide-line rounded-2xl border border-line bg-canvas/60 px-4">
        {ingredients.map((ingredient, index) => {
          const missing = !isInPantry(ingredient.name, pantryNames, owned);
          return (
            <li key={index} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
              <span className="flex items-center gap-2 font-medium text-ink">
                {missing && <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}
                {ingredient.name}
                {missing && (
                  <span className="text-[10px] font-bold uppercase tracking-wide text-brand-600">
                    buy
                  </span>
                )}
              </span>
              <span
                className={
                  'shrink-0 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ring-1 ' +
                  (missing
                    ? 'bg-brand-50 text-brand-700 ring-brand-200'
                    : 'bg-white text-brand-600 ring-brand-100')
                }
              >
                {ingredient.amount} {ingredient.unit}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
