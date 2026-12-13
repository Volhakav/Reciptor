import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { RecipeCard } from '../components/recipes/RecipeCard';
import { RecipeGridSkeleton } from '../components/recipes/RecipeGridSkeleton';
import { RecipePagination } from '../components/recipes/RecipePagination';
import { FavoritesEmptyState } from '../components/favorites/FavoritesEmptyState';
import { FavoritesFilters } from '../components/favorites/FavoritesFilters';
import {
  favoriteDifficultyRank,
  type FavoriteSortBy,
  type SavedRecipeItem,
} from '../components/favorites/types';
import { collectPantryNames, computeMatch, type MatchResult } from '../lib/matchScore';
import { recipeTagList } from '../lib/recipeTypes';

export const FavoritesPage: React.FC = () => {
  const [favorites, setFavorites] = useState<SavedRecipeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pantryNames, setPantryNames] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<FavoriteSortBy>('newest');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterTags, setFilterTags] = useState<string[]>([]);

  const navigate = useNavigate();
  const limit = 6;

  const allTags = Array.from(
    new Set(favorites.flatMap(({ recipe }) => recipeTagList(recipe.tags))),
  );

  useEffect(() => {
    let active = true;
    api
      .get('/recipes/favorites', { params: { page, limit } })
      .then((response) => {
        if (!active) return;
        if (response.data.data) {
          setFavorites(response.data.data);
          setTotalPages(response.data.totalPages || 1);
          setTotalItems(response.data.total || 0);
        } else {
          // Fallback for array response
          setFavorites(response.data);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch favorites:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, limit]);

  useEffect(() => {
    api
      .get('/pantry')
      .then((res) => {
        setPantryNames(collectPantryNames(res.data));
      })
      .catch(() => {});
  }, []);

  const matchOf = (recipe: SavedRecipeItem['recipe']): MatchResult => {
    if (!recipe.ingredients || recipe.ingredients.length === 0) {
      return { have: 0, total: 0, percent: 0 };
    }
    return computeMatch(recipe.ingredients, pantryNames);
  };

  const toggleTag = (tag: string) => {
    setFilterTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  // apply filter + sort
  const filtered = favorites.filter(({ recipe }) => {
    if (filterCategory && recipe.category !== filterCategory) return false;
    if (filterTags.length > 0) {
      const tagList = recipeTagList(recipe.tags);
      if (!filterTags.some((tag) => tagList.includes(tag))) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'time':
        return a.recipe.prepTimeMinutes - b.recipe.prepTimeMinutes;
      case 'difficulty':
        return (
          favoriteDifficultyRank(a.recipe.difficulty) - favoriteDifficultyRank(b.recipe.difficulty)
        );
      case 'name':
        return a.recipe.title.localeCompare(b.recipe.title);
      default:
        return 0;
    }
  });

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
          onCategoryChange={setFilterCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          allTags={allTags}
          filterTags={filterTags}
          onToggleTag={toggleTag}
        />

        <div className="mt-7">
          {loading ? (
            <RecipeGridSkeleton />
          ) : favorites.length === 0 ? (
            <FavoritesEmptyState filteredOut={false} onGenerate={() => navigate('/')} />
          ) : sorted.length === 0 ? (
            <FavoritesEmptyState filteredOut onGenerate={() => navigate('/')} />
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {sorted.map(({ id, recipe }) => (
                  <RecipeCard
                    key={id}
                    recipe={recipe}
                    onOpen={() => navigate(`/recipes/${recipe.id}`)}
                    match={pantryNames.length > 0 ? matchOf(recipe) : null}
                  />
                ))}
              </div>

              <RecipePagination
                page={page}
                totalPages={totalPages}
                onPrevious={() => {
                  setLoading(true);
                  setPage((current) => Math.max(current - 1, 1));
                }}
                onNext={() => {
                  setLoading(true);
                  setPage((current) => Math.min(current + 1, totalPages));
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
