import React from 'react';
import { cn } from '../../lib/cn';

interface RecipeSelectorProps {
  count: number;
  active: number;
  onSelect: (index: number) => void;
}

export const RecipeSelector: React.FC<RecipeSelectorProps> = ({ count, active, onSelect }) => {
  if (count <= 1) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onSelect(index)}
          className={cn(
            'rounded-full px-4 py-2 text-[13px] font-semibold transition-all',
            active === index
              ? 'bg-brand-500 text-white shadow-glow'
              : 'bg-surface text-muted ring-1 ring-line hover:bg-canvas-2 hover:text-ink',
          )}
        >
          Recipe {index + 1}
        </button>
      ))}
    </div>
  );
};
