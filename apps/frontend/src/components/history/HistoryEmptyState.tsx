import React from 'react';
import { ChefHat, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

interface HistoryEmptyStateProps {
  filteredOut: boolean;
  onClearFilters: () => void;
  onGenerate: () => void;
}

export const HistoryEmptyState: React.FC<HistoryEmptyStateProps> = ({
  filteredOut,
  onClearFilters,
  onGenerate,
}) => {
  if (filteredOut) {
    return (
      <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
        <p className="text-[13px] text-muted">No recipes match your filters.</p>
        <Button className="mt-4" variant="secondary" onClick={onClearFilters}>
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
        <ChefHat className="h-8 w-8" />
      </span>
      <h2 className="mt-4 font-display text-xl text-ink">No recipes yet</h2>
      <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
        Generate your first recipe and it will appear here.
      </p>
      <Button className="mt-5" onClick={onGenerate}>
        <Sparkles className="h-4 w-4" />
        Generate recipe
      </Button>
    </div>
  );
};
