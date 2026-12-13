import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface ServingsStepperProps {
  value: number;
  onChange: (value: number) => void;
}

export const ServingsStepper: React.FC<ServingsStepperProps> = ({ value, onChange }) => (
  <div className="mt-5">
    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">Servings</p>
    <div className="flex items-center justify-between rounded-xl border border-line-strong bg-white p-1.5">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-canvas-2 hover:text-ink"
        aria-label="Fewer servings"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="text-sm font-bold tabular-nums text-ink">
        {value} {value === 1 ? 'person' : 'people'}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(10, value + 1))}
        className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-canvas-2 hover:text-ink"
        aria-label="More servings"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  </div>
);
