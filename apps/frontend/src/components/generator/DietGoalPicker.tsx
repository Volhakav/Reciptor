import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/cn';
import { DIET_OPTIONS } from '../../lib/recipeOptions';

interface DietGoalPickerProps {
  value: string;
  onChange: (value: string) => void;
}

export const DietGoalPicker: React.FC<DietGoalPickerProps> = ({ value, onChange }) => (
  <div className="mt-5 space-y-2.5">
    <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Diet goal</p>
    <div className="grid grid-cols-2 gap-2">
      {DIET_OPTIONS.map((diet) => {
        const active = value === diet.value;
        return (
          <button
            key={diet.value}
            type="button"
            onClick={() => onChange(diet.value)}
            aria-pressed={active}
            className={cn(
              'rounded-2xl border p-3 text-left transition-all duration-200',
              active
                ? 'border-brand-300 bg-brand-50 shadow-xs'
                : 'border-line bg-white hover:border-brand-200 hover:bg-brand-50/40',
            )}
          >
            <span className="flex items-center justify-between">
              <span className="text-lg leading-none">{diet.emoji}</span>
              <span
                className={cn(
                  'grid h-4 w-4 place-items-center rounded-full border transition-colors',
                  active ? 'border-brand-500 bg-brand-500 text-white' : 'border-line-strong',
                )}
              >
                {active && <Check className="h-2.5 w-2.5" />}
              </span>
            </span>
            <span className="mt-2 block text-[12.5px] font-bold text-ink">{diet.label}</span>
            <span className="block text-[10.5px] text-muted">{diet.hint}</span>
          </button>
        );
      })}
    </div>
  </div>
);
