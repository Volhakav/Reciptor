import React from 'react';
import { Button } from '../ui/Button';
import type { CategoryGroup } from './types';

interface CategoryCardProps {
  category: CategoryGroup;
  expanded: boolean;
  onToggle: () => void;
  onOpenRecipe: (recipeId: string) => void;
  onViewAll: () => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  expanded,
  onToggle,
  onOpenRecipe,
  onViewAll,
}) => (
  <article
    onClick={onToggle}
    className="group cursor-pointer rounded-3xl border border-line bg-surface p-4 shadow-soft transition-all hover:border-brand-200 hover:shadow-lift"
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-3xl">{category.icon}</span>
        <div>
          <h3 className="text-lg font-bold text-ink group-hover:text-brand-600">
            {category.label}
          </h3>
          <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
            {category.recipes.length} recipes
          </span>
        </div>
      </div>
      <span className="text-[10px] font-bold text-muted">{expanded ? 'Collapse' : 'Open'}</span>
    </div>

    {expanded && category.recipes.length > 0 && (
      <div className="mt-4 space-y-2">
        {category.recipes.slice(0, 6).map((recipe, index) => (
          <div
            key={recipe.id}
            onClick={(e) => {
              e.stopPropagation();
              onOpenRecipe(recipe.recipe.id);
            }}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-line-strong bg-white px-3 py-2 hover:bg-brand-50"
          >
            <span className="text-[10px] font-bold text-brand-600">#{index + 1}</span>
            <span className="truncate text-[12px] text-ink">{recipe.recipe.title}</span>
          </div>
        ))}
        {category.recipes.length > 6 && (
          <div className="mt-1 flex items-center justify-center">
            <Button
              size="sm"
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                onViewAll();
              }}
            >
              View all ({category.recipes.length})
            </Button>
          </div>
        )}
      </div>
    )}
  </article>
);
