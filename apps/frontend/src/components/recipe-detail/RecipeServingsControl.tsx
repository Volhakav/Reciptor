import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button } from '../ui/Button';

interface RecipeServingsControlProps {
  servings: number;
  baseServings: number;
  onChange: (servings: number) => void;
}

export const RecipeServingsControl: React.FC<RecipeServingsControlProps> = ({
  servings,
  baseServings,
  onChange,
}) => (
  <div className="mt-6 flex items-center justify-between gap-3">
    <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Servings</span>
    <div className="flex items-center gap-1 rounded-xl border border-line-strong bg-white px-1">
      <Button
        size="sm"
        variant="secondary"
        onClick={() => onChange(Math.max(1, servings - 1))}
        disabled={servings <= 1}
      >
        <Minus className="h-3 w-3" />
      </Button>
      <span className="px-2 text-[12px] font-bold text-ink">{servings}</span>
      <Button size="sm" variant="secondary" onClick={() => onChange(servings + 1)}>
        <Plus className="h-3 w-3" />
      </Button>
    </div>
    {baseServings !== servings && (
      <span className="text-xs font-medium text-brand-600">Recalculated from {baseServings}</span>
    )}
  </div>
);
