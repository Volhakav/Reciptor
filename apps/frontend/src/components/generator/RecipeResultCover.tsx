import React from 'react';
import { Sparkles } from 'lucide-react';
import { categoryLabel, dietLabel } from '../../lib/recipeOptions';
import type { GeneratedRecipe } from './types';

interface RecipeResultCoverProps {
  recipe: GeneratedRecipe;
  dietType: string;
}

export const RecipeResultCover: React.FC<RecipeResultCoverProps> = ({ recipe, dietType }) => {
  if (!recipe.imageData) return null;

  return (
    <div className="relative">
      <img
        src={recipe.imageData}
        alt={recipe.title}
        loading="lazy"
        onError={(e) => {
          const wrapper = e.currentTarget.parentElement;
          if (wrapper) wrapper.style.display = 'none';
        }}
        className="h-56 w-full object-cover sm:h-72"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
      <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-brand-700 shadow-xs">
          {dietLabel(dietType)}
        </span>
        {recipe.category && (
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-ink shadow-xs">
            {categoryLabel(recipe.category)}
          </span>
        )}
        <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-ink shadow-xs">
          <Sparkles className="h-3 w-3 text-brand-500" />
          AI recipe
        </span>
      </div>
    </div>
  );
};
