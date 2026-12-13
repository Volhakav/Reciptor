import React from 'react';
import { ChefHat } from 'lucide-react';

export const PantryEmptyState: React.FC = () => (
  <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
    <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
      <ChefHat className="h-8 w-8" />
    </span>
    <h2 className="mt-4 font-display text-xl text-ink">Pantry is empty</h2>
    <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
      Search for a product above to add it to your pantry.
    </p>
  </div>
);
