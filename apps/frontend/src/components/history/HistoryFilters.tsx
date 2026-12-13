import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';
import {
  CATEGORY_OPTIONS,
  DIFFICULTY_OPTIONS,
  HISTORY_SORT_OPTIONS,
  MAX_TIME_OPTIONS,
} from '../../lib/recipeOptions';
import { TagFilterChips } from '../recipes/TagFilterChips';
import type { HistorySortBy } from './types';

interface HistoryFiltersProps {
  filterCategory: string;
  onCategoryChange: (value: string) => void;
  filterDifficulty: string[];
  onToggleDifficulty: (value: string) => void;
  filterTags: string[];
  onToggleTag: (tag: string) => void;
  allTags: string[];
  filterMaxTime: string;
  onMaxTimeChange: (value: string) => void;
  sortBy: HistorySortBy;
  onSortChange: (value: HistorySortBy) => void;
  minMatch: number;
  onMinMatchChange: (value: number) => void;
  hasActiveFilters: boolean;
  onClear: () => void;
}

export const HistoryFilters: React.FC<HistoryFiltersProps> = ({
  filterCategory,
  onCategoryChange,
  filterDifficulty,
  onToggleDifficulty,
  filterTags,
  onToggleTag,
  allTags,
  filterMaxTime,
  onMaxTimeChange,
  sortBy,
  onSortChange,
  minMatch,
  onMinMatchChange,
  hasActiveFilters,
  onClear,
}) => (
  <div className="mt-5 rounded-3xl border border-line bg-surface p-5 shadow-soft">
    <div className="flex items-center justify-between">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
        Filters &amp; sorting
      </p>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1 text-[11px] font-semibold text-berry-600 hover:text-berry-700"
        >
          <X className="h-3 w-3" />
          Clear all
        </button>
      )}
    </div>

    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
          Category
        </span>
        <select
          value={filterCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="h-10 w-full rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
        >
          <option value="">All</option>
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div>
        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
          Difficulty
        </span>
        <div className="flex flex-wrap gap-1.5">
          {DIFFICULTY_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onToggleDifficulty(option.value)}
              className={cn(
                'rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors',
                filterDifficulty.includes(option.value)
                  ? 'bg-brand-500 text-white'
                  : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="sm:col-span-2 lg:col-span-4">
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">Tags</span>
          <TagFilterChips tags={allTags} selected={filterTags} onToggle={onToggleTag} />
        </div>
      )}

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
          Max time (min)
        </span>
        <select
          value={filterMaxTime}
          onChange={(e) => onMaxTimeChange(e.target.value)}
          className="h-10 w-full rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
        >
          <option value="">Any</option>
          {MAX_TIME_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">Sort by</span>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as HistorySortBy)}
          className="h-10 w-full rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
        >
          <option value="newest">Newest first</option>
          {HISTORY_SORT_OPTIONS.filter((option) => option.value !== 'newest').map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>

    <div className="mt-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-muted">
          Min. match: {minMatch}%
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={10}
        value={minMatch}
        onChange={(e) => onMinMatchChange(Number(e.target.value))}
        className="mt-1 w-full accent-brand-500"
      />
    </div>
  </div>
);
