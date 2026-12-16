import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, History, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { RecipeCard } from '../components/recipes/RecipeCard';
import { RecipeGridSkeleton } from '../components/recipes/RecipeGridSkeleton';
import { RecipePagination } from '../components/recipes/RecipePagination';
import { HistoryEmptyState } from '../components/history/HistoryEmptyState';
import { HistoryFilters } from '../components/history/HistoryFilters';
import type { HistoryRecipe, HistorySortBy } from '../components/history/types';
import { computeMatch, type MatchResult } from '../lib/matchScore';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { usePantryNames } from '../hooks/usePantryNames';
import { useRecipeList } from '../hooks/useRecipeList';

export const HistoryPage: React.FC = () => {
  const pantryNames = usePantryNames();
  const [page, setPage] = useState(1);

  // filters (applied on the server, across all pages)
  const [showFilters, setShowFilters] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [filterDifficulty, setFilterDifficulty] = useState<string[]>([]);
  const [filterMaxTime, setFilterMaxTime] = useState('');
  const [filterMinMatch, setFilterMinMatch] = useState(0);
  const [sortBy, setSortBy] = useState<HistorySortBy>('newest');

  const navigate = useNavigate();
  const limit = 9;

  const filters = useDebouncedValue({
    category: filterCategory,
    tags: filterTags,
    difficulty: filterDifficulty,
    maxTime: filterMaxTime,
    minMatch: filterMinMatch,
    sortBy,
  });

  const {
    items: recipes,
    total: totalItems,
    totalPages,
    availableTags: allTags,
    loading,
    error,
  } = useRecipeList<HistoryRecipe>('/recipes/history', page, limit, filters);

  // Any filter change goes back to the first page.
  const changeFilter =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  const matchOf = (recipe: HistoryRecipe): MatchResult => {
    if (!recipe.ingredients || recipe.ingredients.length === 0) {
      return { have: 0, total: 0, percent: 0 };
    }
    return computeMatch(recipe.ingredients, pantryNames);
  };

  const toggleDifficulty = (difficulty: string) => {
    setFilterDifficulty((prev) =>
      prev.includes(difficulty)
        ? prev.filter((value) => value !== difficulty)
        : [...prev, difficulty],
    );
    setPage(1);
  };

  const toggleTag = (tag: string) => {
    setFilterTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(filterCategory) ||
    filterTags.length > 0 ||
    filterDifficulty.length > 0 ||
    Boolean(filterMaxTime) ||
    filterMinMatch > 0;

  const clearFilters = () => {
    setFilterCategory('');
    setFilterTags([]);
    setFilterDifficulty([]);
    setFilterMaxTime('');
    setFilterMinMatch(0);
    setSortBy('newest');
    setPage(1);
  };

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-50/70 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        <PageHeader
          icon={<History className="h-5.5 w-5.5" />}
          title="Recipe history"
          subtitle={
            totalItems > 0
              ? `${totalItems} recipe${totalItems === 1 ? '' : 's'} generated`
              : 'Your generated recipes will appear here'
          }
          actions={
            <>
              <Button
                variant={showFilters ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setShowFilters((value) => !value)}
              >
                <Filter className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 grid h-4 w-4 place-items-center rounded-full bg-white/30 text-[9px] font-bold">
                    !
                  </span>
                )}
              </Button>
              <Button variant="secondary" onClick={() => navigate('/')} size="sm">
                <Sparkles className="h-4 w-4 text-brand-500" />
                New
              </Button>
            </>
          }
        />

        {showFilters && (
          <HistoryFilters
            filterCategory={filterCategory}
            onCategoryChange={changeFilter(setFilterCategory)}
            filterDifficulty={filterDifficulty}
            onToggleDifficulty={toggleDifficulty}
            filterTags={filterTags}
            onToggleTag={toggleTag}
            allTags={allTags}
            filterMaxTime={filterMaxTime}
            onMaxTimeChange={changeFilter(setFilterMaxTime)}
            sortBy={sortBy}
            onSortChange={changeFilter(setSortBy)}
            minMatch={filterMinMatch}
            onMinMatchChange={changeFilter(setFilterMinMatch)}
            hasActiveFilters={hasActiveFilters}
            onClear={clearFilters}
          />
        )}

        <div className="mt-7">
          {error && <ErrorBanner message={error} className="mb-5" />}
          {loading ? (
            <RecipeGridSkeleton />
          ) : recipes.length === 0 ? (
            <HistoryEmptyState
              filteredOut={hasActiveFilters}
              onClearFilters={clearFilters}
              onGenerate={() => navigate('/')}
            />
          ) : (
            <div className="space-y-8">
              <p className="text-[12px] text-muted">
                Showing {recipes.length} of {totalItems} recipes
                {hasActiveFilters && ' (filtered)'}
              </p>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {recipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onOpen={() => navigate(`/recipes/${recipe.id}`)}
                    match={pantryNames.length > 0 ? matchOf(recipe) : null}
                    matchLabel="Match"
                    viewLabel="View"
                  />
                ))}
              </div>

              <RecipePagination
                page={page}
                totalPages={totalPages}
                onPrevious={() => setPage((current) => Math.max(current - 1, 1))}
                onNext={() => setPage((current) => Math.min(current + 1, totalPages))}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
