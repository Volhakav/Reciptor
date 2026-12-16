import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { RecipeCard } from '../components/recipes/RecipeCard';
import { RecipeGridSkeleton } from '../components/recipes/RecipeGridSkeleton';
import { RecipePagination } from '../components/recipes/RecipePagination';
import { FavoritesEmptyState } from '../components/favorites/FavoritesEmptyState';
import { FavoritesFilters } from '../components/favorites/FavoritesFilters';
import type { FavoriteSortBy, SavedRecipeItem } from '../components/favorites/types';
import { computeMatch, type MatchResult } from '../lib/matchScore';
import { getErrorMessage } from '../lib/errors';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { usePantryNames } from '../hooks/usePantryNames';
import { useRecipeList } from '../hooks/useRecipeList';

export const FavoritesPage: React.FC = () => {
  const pantryNames = usePantryNames();
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<FavoriteSortBy>('newest');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [pendingRemoval, setPendingRemoval] = useState<{ id: string; title: string } | null>(null);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');

  const navigate = useNavigate();
  const limit = 6;

  const filters = useDebouncedValue({ category: filterCategory, tags: filterTags, sortBy });

  const {
    items: favorites,
    total: totalItems,
    totalPages,
    availableTags: allTags,
    loading,
    error,
    reload,
  } = useRecipeList<SavedRecipeItem>('/recipes/favorites', page, limit, filters);

  const matchOf = (recipe: SavedRecipeItem['recipe']): MatchResult => {
    if (!recipe.ingredients || recipe.ingredients.length === 0) {
      return { have: 0, total: 0, percent: 0 };
    }
    return computeMatch(recipe.ingredients, pantryNames);
  };

  const toggleTag = (tag: string) => {
    setFilterTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
    setPage(1);
  };

  const confirmRemoval = async () => {
    if (!pendingRemoval) return;
    setRemoving(true);
    setRemoveError('');
    try {
      await api.delete(`/recipes/${pendingRemoval.id}/save`);
      setPendingRemoval(null);
      // If the last item of the page was removed, step back to the previous page.
      if (favorites.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (err) {
      setPendingRemoval(null);
      setRemoveError(getErrorMessage(err, 'Could not remove the recipe. Please try again.'));
    } finally {
      setRemoving(false);
    }
  };

  const hasActiveFilters = Boolean(filterCategory) || filterTags.length > 0;

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-50/70 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        <PageHeader
          icon={<Bookmark className="h-5.5 w-5.5" />}
          title="Saved recipes"
          subtitle={
            totalItems > 0
              ? `${totalItems} ${totalItems === 1 ? 'recipe' : 'recipes'} in your personal cookbook`
              : 'Your personal cookbook, ready when you are'
          }
          actions={
            <Button variant="secondary" onClick={() => navigate('/')}>
              <Sparkles className="h-4 w-4 text-brand-500" />
              New recipe
            </Button>
          }
        />

        <FavoritesFilters
          filterCategory={filterCategory}
          onCategoryChange={(value) => {
            setFilterCategory(value);
            setPage(1);
          }}
          sortBy={sortBy}
          onSortChange={(value) => {
            setSortBy(value);
            setPage(1);
          }}
          allTags={allTags}
          filterTags={filterTags}
          onToggleTag={toggleTag}
        />

        <div className="mt-7">
          {(error || removeError) && (
            <ErrorBanner message={error || removeError} className="mb-5" />
          )}
          {loading ? (
            <RecipeGridSkeleton />
          ) : favorites.length === 0 ? (
            <FavoritesEmptyState filteredOut={hasActiveFilters} onGenerate={() => navigate('/')} />
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {favorites.map(({ id, recipe }) => (
                  <RecipeCard
                    key={id}
                    recipe={recipe}
                    onOpen={() => navigate(`/recipes/${recipe.id}`)}
                    match={pantryNames.length > 0 ? matchOf(recipe) : null}
                    onRemove={() => setPendingRemoval({ id: recipe.id, title: recipe.title })}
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

      {pendingRemoval && (
        <ConfirmDialog
          title="Remove from saved?"
          message={`"${pendingRemoval.title}" will be removed from your saved recipes. It stays in your history.`}
          loading={removing}
          onConfirm={confirmRemoval}
          onCancel={() => setPendingRemoval(null)}
        />
      )}
    </div>
  );
};
