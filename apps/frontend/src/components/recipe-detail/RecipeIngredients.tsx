import React from 'react';
import type { RecipeIngredient } from '../../lib/recipeTypes';

interface RecipeIngredientsProps {
  ingredients: RecipeIngredient[];
  isMissing: (name: string) => boolean;
  scaledAmount: (amount: number) => number;
}

export const RecipeIngredients: React.FC<RecipeIngredientsProps> = ({
  ingredients,
  isMissing,
  scaledAmount,
}) => (
  <section>
    <h2 className="mb-3 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-muted">
      <span className="text-base">🥗</span> Ingredients
    </h2>
    <ul className="divide-y divide-line rounded-2xl border border-line bg-canvas/60 px-4">
      {ingredients.map((ingredient, index) => {
        const missing = isMissing(ingredient.name);
        return (
          <li key={index} className="flex items-center justify-between gap-3 py-3 text-[13.5px]">
            <span className="flex items-center gap-2 font-medium text-ink">
              {missing ? (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                  {ingredient.name}
                  <span className="text-[10px] font-bold uppercase tracking-wide text-brand-600">
                    buy
                  </span>
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" />
                  {ingredient.name}
                  <span className="text-[10px] font-bold uppercase tracking-wide text-leaf-600">
                    have
                  </span>
                </>
              )}
            </span>
            <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-brand-600 ring-1 ring-brand-100">
              {scaledAmount(ingredient.amount)} {ingredient.unit}
            </span>
          </li>
        );
      })}
    </ul>
  </section>
);
