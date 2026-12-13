import React from 'react';
import { ChefHat } from 'lucide-react';
import { Button } from '../ui/Button';

interface CategoryEmptyStateProps {
  onGenerate: () => void;
}

export const CategoryEmptyState: React.FC<CategoryEmptyStateProps> = ({ onGenerate }) => (
  <div className="mt-10 rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
    <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
      <ChefHat className="h-8 w-8" />
    </span>
    <h2 className="mt-4 font-display text-xl text-ink">No saved recipes</h2>
    <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
      Generate and save your first recipes to appear here in categories.
    </p>
    <Button className="mt-5" onClick={onGenerate}>
      <ChefHat className="mr-2 h-4 w-4" />
      Generate Recipe
    </Button>
  </div>
);
