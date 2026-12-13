import React from 'react';
import { Clock, Flame } from 'lucide-react';
import type { RecipeDetailData } from '../../lib/recipeTypes';
import { dietLabel } from '../../lib/recipeOptions';

interface RecipeMetaBadgesProps {
  recipe: RecipeDetailData;
  tone: 'overlay' | 'inline';
}

export const RecipeMetaBadges: React.FC<RecipeMetaBadgesProps> = ({ recipe, tone }) => {
  const dietChip =
    tone === 'overlay'
      ? 'rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-brand-700'
      : 'rounded-full bg-brand-50 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-brand-700 ring-1 ring-brand-100';
  const timeChip =
    tone === 'overlay'
      ? 'inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold text-ink'
      : 'inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-[10.5px] font-bold text-ink';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={dietChip}>{dietLabel(recipe.dietType)}</span>
      <span className={timeChip}>
        <Clock className="h-3 w-3 text-brand-500" />
        {recipe.prepTimeMinutes} min prep
      </span>
      {recipe.cookTimeMinutes && (
        <span className={timeChip}>
          <Flame className="h-3 w-3 text-brand-500" />
          {recipe.cookTimeMinutes} min cook
        </span>
      )}
      {recipe.totalTimeMinutes && (
        <span className={timeChip}>
          <Clock className="h-3 w-3 text-brand-500" />
          {recipe.totalTimeMinutes} min total
        </span>
      )}
    </div>
  );
};
