import React, { useState } from 'react';
import { CATEGORY_OPTIONS, CUISINE_OPTIONS } from '../../lib/recipeOptions';

interface AdvancedOptionsProps {
  category: string;
  onCategoryChange: (value: string) => void;
  cuisine: string;
  onCuisineChange: (value: string) => void;
  maxTime: string;
  onMaxTimeChange: (value: string) => void;
  excludeIngredients: string;
  onExcludeIngredientsChange: (value: string) => void;
}

export const AdvancedOptions: React.FC<AdvancedOptionsProps> = ({
  category,
  onCategoryChange,
  cuisine,
  onCuisineChange,
  maxTime,
  onMaxTimeChange,
  excludeIngredients,
  onExcludeIngredientsChange,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted transition-colors hover:text-ink"
      >
        <span>Advanced options</span>
        <span className="text-[10px]">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold tracking-wide text-muted">
              Category
            </span>
            <select
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            >
              <option value="">Any</option>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold tracking-wide text-muted">
              Cuisine (optional)
            </span>
            <input
              type="text"
              list="generator-cuisine-options"
              value={cuisine}
              onChange={(e) => onCuisineChange(e.target.value)}
              placeholder="e.g. Italian, Asian, Mexican"
              className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/55 transition-all focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
            <datalist id="generator-cuisine-options">
              {CUISINE_OPTIONS.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          </label>

          <label className="block">
            <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold tracking-wide text-muted">
              Max time (minutes)
            </span>
            <input
              type="number"
              value={maxTime}
              onChange={(e) => onMaxTimeChange(e.target.value)}
              placeholder="e.g. 30"
              min={5}
              max={240}
              className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/55 transition-all focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold tracking-wide text-muted">
              Exclude ingredients (comma-separated)
            </span>
            <input
              type="text"
              value={excludeIngredients}
              onChange={(e) => onExcludeIngredientsChange(e.target.value)}
              placeholder="e.g. nuts, dairy, gluten"
              className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/55 transition-all focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
          </label>
        </div>
      )}
    </div>
  );
};
