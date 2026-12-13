import React from 'react';
import { DIET_OPTIONS } from '../../lib/recipeOptions';

interface DietPreferenceProps {
  value: string;
  onChange: (value: string) => void;
}

export const DietPreference: React.FC<DietPreferenceProps> = ({ value, onChange }) => (
  <div className="space-y-2">
    <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Default Diet</p>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
    >
      <option value="">Not selected</option>
      {DIET_OPTIONS.map((diet) => (
        <option key={diet.value} value={diet.value}>
          {diet.label}
        </option>
      ))}
    </select>
  </div>
);
