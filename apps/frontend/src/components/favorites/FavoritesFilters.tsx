import React from 'react';
import { CATEGORY_OPTIONS, FAVORITES_SORT_OPTIONS } from '../../lib/recipeOptions';
import { TagFilterChips } from '../recipes/TagFilterChips';
import type { FavoriteSortBy } from './types';

interface FavoritesFiltersProps {
  filterCategory: string;
  onCategoryChange: (value: string) => void;
  sortBy: FavoriteSortBy;
  onSortChange: (value: FavoriteSortBy) => void;
  allTags: string[];
  filterTags: string[];
  onToggleTag: (tag: string) => void;
}

export const FavoritesFilters: React.FC<FavoritesFiltersProps> = ({
  filterCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  allTags,
  filterTags,
  onToggleTag,
}) => (
  <>
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <select
        value={filterCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="h-9 rounded-xl border border-line-strong bg-white px-3 text-xs text-ink focus:border-brand-400 focus:outline-none"
      >
        <option value="">All categories</option>
        {CATEGORY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <select
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value as FavoriteSortBy)}
        className="h-9 rounded-xl border border-line-strong bg-white px-3 text-xs text-ink focus:border-brand-400 focus:outline-none"
      >
        {FAVORITES_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>

    {allTags.length > 0 && (
      <TagFilterChips
        tags={allTags}
        selected={filterTags}
        onToggle={onToggleTag}
        className="mt-3 gap-1.5"
      />
    )}
  </>
);
