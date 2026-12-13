import React from 'react';
import type { RecipeDetailData } from '../../lib/recipeTypes';
import { RecipeMetaBadges } from './RecipeMetaBadges';

interface RecipeDetailHeaderProps {
  recipe: RecipeDetailData;
  children: React.ReactNode;
}

export const RecipeDetailHeader: React.FC<RecipeDetailHeaderProps> = ({ recipe, children }) => (
  <>
    {recipe.imageData && (
      <div className="relative">
        <img
          src={recipe.imageData}
          alt={recipe.title}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="h-60 w-full object-cover sm:h-80"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <RecipeMetaBadges recipe={recipe} tone="overlay" />
          <h1 className="mt-3 max-w-2xl font-display text-2xl leading-tight text-white drop-shadow-sm sm:text-4xl">
            {recipe.title}
          </h1>
        </div>
      </div>
    )}

    <div className="p-5 sm:p-7">
      {!recipe.imageData && (
        <>
          <RecipeMetaBadges recipe={recipe} tone="inline" />
          <h1 className="mt-3 font-display text-2xl leading-tight text-ink sm:text-4xl">
            {recipe.title}
          </h1>
        </>
      )}

      <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-muted">
        {recipe.description}
      </p>

      {children}
    </div>
  </>
);
