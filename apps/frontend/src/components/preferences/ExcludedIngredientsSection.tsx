import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface ExcludedIngredientsSectionProps {
  selected: string[];
  onToggle: (ingredient: string) => void;
  onAdd: (ingredient: string) => void;
}

export const ExcludedIngredientsSection: React.FC<ExcludedIngredientsSectionProps> = ({
  selected,
  onToggle,
  onAdd,
}) => {
  const [draft, setDraft] = useState('');

  const addDraft = () => {
    const value = draft.trim();
    if (!value || selected.includes(value)) return;
    onAdd(value);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
        Excluded Ingredients
      </p>
      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selected.map((ingredient) => (
            <button
              key={ingredient}
              type="button"
              onClick={() => onToggle(ingredient)}
              title={`Remove ${ingredient}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-berry-50 hover:text-berry-600 hover:ring-berry-500/25"
            >
              #{ingredient}
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      ) : (
        <p className="text-[11px] text-muted">No excluded ingredients yet.</p>
      )}

      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addDraft();
            }
          }}
          placeholder="e.g. nuts, dill, onion…"
          className="h-10 flex-1 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none"
        />
        <Button type="button" size="sm" onClick={addDraft}>
          <Plus className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};
