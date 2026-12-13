import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { CUISINE_OPTIONS } from '../../lib/recipeOptions';

interface CuisinePreferencesSectionProps {
  selected: string[];
  onToggle: (cuisine: string) => void;
  onAdd: (cuisine: string) => void;
}

export const CuisinePreferencesSection: React.FC<CuisinePreferencesSectionProps> = ({
  selected,
  onToggle,
  onAdd,
}) => {
  const [draft, setDraft] = useState('');
  const customCuisines = selected.filter((cuisine) => !CUISINE_OPTIONS.includes(cuisine));

  const addDraft = () => {
    const value = draft.trim();
    if (!value || selected.includes(value)) return;
    onAdd(value);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
        Preferred Cuisines
      </p>
      <div className="flex flex-wrap gap-2">
        {CUISINE_OPTIONS.map((cuisine) => (
          <button
            key={cuisine}
            type="button"
            onClick={() => onToggle(cuisine)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              selected.includes(cuisine)
                ? 'bg-brand-500 text-white'
                : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2'
            }`}
          >
            #{cuisine}
          </button>
        ))}
      </div>

      {customCuisines.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {customCuisines.map((cuisine) => (
            <button
              key={cuisine}
              type="button"
              onClick={() => onToggle(cuisine)}
              title={`Remove ${cuisine}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-berry-50 hover:text-berry-600 hover:ring-berry-500/25"
            >
              #{cuisine}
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
          placeholder="Add cuisine…"
          className="h-10 flex-1 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none"
        />
        <Button type="button" size="sm" onClick={addDraft}>
          <Plus className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};
