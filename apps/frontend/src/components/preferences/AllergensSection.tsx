import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { ALLERGEN_OPTIONS } from '../../lib/recipeOptions';

interface AllergensSectionProps {
  selected: string[];
  onToggle: (allergen: string) => void;
  onAdd: (allergen: string) => void;
}

export const AllergensSection: React.FC<AllergensSectionProps> = ({
  selected,
  onToggle,
  onAdd,
}) => {
  const [draft, setDraft] = useState('');
  const customAllergens = selected.filter((allergen) => !ALLERGEN_OPTIONS.includes(allergen));

  const addDraft = () => {
    const value = draft.trim();
    if (!value || selected.includes(value)) return;
    onAdd(value);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Allergens</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {ALLERGEN_OPTIONS.map((allergen) => (
          <button
            key={allergen}
            type="button"
            onClick={() => onToggle(allergen)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              selected.includes(allergen)
                ? 'bg-brand-500 text-white'
                : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2'
            }`}
          >
            #{allergen}
          </button>
        ))}
      </div>

      {customAllergens.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {customAllergens.map((allergen) => (
            <button
              key={allergen}
              type="button"
              onClick={() => onToggle(allergen)}
              title={`Remove ${allergen}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-berry-50 hover:text-berry-600 hover:ring-berry-500/25"
            >
              #{allergen}
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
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
          placeholder="Add custom allergen…"
          className="h-10 flex-1 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none"
        />
        <Button type="button" size="sm" onClick={addDraft}>
          <Plus className="h-3 w-3" />
        </Button>
      </div>

      <p className="text-[11px] text-muted">
        {selected.length > 0
          ? `Active (${selected.length}): ${selected.join(', ')}`
          : 'No allergens selected.'}
      </p>
    </div>
  );
};
