import React from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { GENERATOR_SUGGESTIONS } from './types';

interface IngredientPickerProps {
  ingredients: string[];
  input: string;
  onInputChange: (value: string) => void;
  onAdd: (event: React.FormEvent) => void;
  onRemove: (item: string) => void;
  onUsePantry: () => void;
  onQuickAdd: (item: string) => void;
}

export const IngredientPicker: React.FC<IngredientPickerProps> = ({
  ingredients,
  input,
  onInputChange,
  onAdd,
  onRemove,
  onUsePantry,
  onQuickAdd,
}) => (
  <div className="space-y-3">
    <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Your ingredients</p>

    <form onSubmit={onAdd} className="flex gap-2">
      <input
        type="text"
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
        placeholder="e.g. ripe tomatoes, basil…"
        className="h-11 min-w-0 flex-1 rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/55 transition-all focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
      />
      <Button type="submit" size="md" className="!px-4" aria-label="Add ingredient">
        <Plus className="h-4.5 w-4.5" />
      </Button>
    </form>

    {ingredients.length > 0 ? (
      <div className="flex flex-wrap gap-1.5">
        {ingredients.map((item) => (
          <span
            key={item}
            className="group inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-3 pr-1.5 text-[12px] font-semibold text-brand-700 ring-1 ring-brand-100"
          >
            {item}
            <button
              type="button"
              onClick={() => onRemove(item)}
              className="grid h-4.5 w-4.5 place-items-center rounded-full text-brand-500 transition-colors hover:bg-brand-100 hover:text-brand-700"
              aria-label={`Remove ${item}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
    ) : (
      <p className="rounded-xl bg-canvas p-3 text-[12px] text-muted">
        No ingredients yet — add at least one to continue.
      </p>
    )}

    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={onUsePantry}
        className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 transition-colors hover:bg-brand-100"
      >
        🧺 Use my pantry
      </button>
      <span className="text-[11px] font-semibold text-muted">Quick add:</span>
      {GENERATOR_SUGGESTIONS.filter((suggestion) => !ingredients.includes(suggestion)).map(
        (suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onQuickAdd(suggestion)}
            className="rounded-full border border-dashed border-line-strong px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            + {suggestion}
          </button>
        ),
      )}
    </div>
  </div>
);
