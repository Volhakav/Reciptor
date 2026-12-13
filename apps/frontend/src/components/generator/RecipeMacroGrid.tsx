import React from 'react';
import { cn } from '../../lib/cn';
import type { GeneratedRecipe } from './types';

interface RecipeMacroGridProps {
  recipe: GeneratedRecipe;
}

export const RecipeMacroGrid: React.FC<RecipeMacroGridProps> = ({ recipe }) => (
  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
    {[
      { label: 'Calories', value: recipe.calories, unit: 'kcal', tone: 'brand' },
      { label: 'Protein', value: recipe.proteins, unit: 'g', tone: 'leaf' },
      { label: 'Fats', value: recipe.fats, unit: 'g', tone: 'sun' },
      { label: 'Carbs', value: recipe.carbs, unit: 'g', tone: 'berry' },
    ].map((macro) => (
      <div
        key={macro.label}
        className={cn(
          'rounded-2xl border p-3 text-center',
          macro.tone === 'brand' && 'border-brand-100 bg-brand-50',
          macro.tone === 'leaf' && 'border-leaf-100 bg-leaf-50',
          macro.tone === 'sun' && 'border-sun-500/20 bg-sun-50',
          macro.tone === 'berry' && 'border-berry-500/15 bg-berry-50',
        )}
      >
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{macro.label}</p>
        <p className="mt-0.5 text-lg font-extrabold tabular-nums text-ink">
          {macro.value}
          <span className="ml-0.5 text-[11px] font-bold text-muted">{macro.unit}</span>
        </p>
      </div>
    ))}
  </div>
);
