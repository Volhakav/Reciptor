import React from 'react';
import { Droplet, Dumbbell, Flame, Wheat } from 'lucide-react';
import type { RecipeDetailData } from '../../lib/recipeTypes';

interface RecipeMacrosProps {
  recipe: RecipeDetailData;
}

const MACROS = [
  { key: 'calories', label: 'Calories', unit: 'kcal', tone: 'brand', icon: Flame },
  { key: 'proteins', label: 'Protein', unit: 'g', tone: 'leaf', icon: Dumbbell },
  { key: 'fats', label: 'Fats', unit: 'g', tone: 'sun', icon: Droplet },
  { key: 'carbs', label: 'Carbs', unit: 'g', tone: 'berry', icon: Wheat },
] as const;

const TONE_CLASSES: Record<string, string> = {
  brand: 'border-brand-100 bg-brand-50',
  leaf: 'border-leaf-100 bg-leaf-50',
  sun: 'border-sun-500/20 bg-sun-50',
  berry: 'border-berry-500/15 bg-berry-50',
};

export const RecipeMacros: React.FC<RecipeMacrosProps> = ({ recipe }) => (
  <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
    {MACROS.map(({ key, label, unit, tone, icon: Icon }) => (
      <div key={key} className={`rounded-2xl border p-3.5 ${TONE_CLASSES[tone]}`}>
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
          <Icon className="h-3 w-3" />
          {label}
        </span>
        <p className="mt-1 text-xl font-extrabold tabular-nums text-ink">
          {recipe[key]}
          <span className="ml-0.5 text-[11px] font-bold text-muted">{unit}</span>
        </p>
      </div>
    ))}
  </div>
);
