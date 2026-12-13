import React from 'react';
import { Utensils } from 'lucide-react';
import { difficultyLabel, difficultyStars } from '../../lib/recipeOptions';

interface RecipeResultTimeBarProps {
  totalMinutes: number;
  servings?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export const RecipeResultTimeBar: React.FC<RecipeResultTimeBarProps> = ({
  totalMinutes,
  servings,
  difficulty,
}) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-canvas px-3.5 py-2.5 text-[12px] font-semibold text-muted">
    <span className="inline-flex items-center gap-2">
      <Utensils className="h-4 w-4 text-brand-500" />
      Ready in about {totalMinutes} minutes
    </span>
    {servings ? <span>· {servings} servings</span> : null}
    {difficulty && (
      <span className="ml-auto rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-ink ring-1 ring-line">
        {difficultyStars(difficulty)} {difficultyLabel(difficulty)}
      </span>
    )}
  </div>
);
