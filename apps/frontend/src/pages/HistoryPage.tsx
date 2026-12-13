import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, History, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { RecipeCard } from '../components/recipes/RecipeCard';
import { RecipeGridSkeleton } from '../components/recipes/RecipeGridSkeleton';
import { RecipePagination } from '../components/recipes/RecipePagination';
import { HistoryEmptyState } from '../components/history/HistoryEmptyState';
import { HistoryFilters } from '../components/history/HistoryFilters';
import {
  historyDifficultyRank,
  type HistoryRecipe,
  type HistorySortBy,
} from '../components/history/types';
import { collectPantryNames, computeMatch, type MatchResult } from '../lib/matchScore';
import { recipeTagList } from '../lib/recipeTypes';

export const HistoryPage: React.FC = () => {
  const [recipes, setRecipes] = useState<HistoryRecipe[]>([]);
  const [pantryNames, setPantryNames] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // filters
  const [showFilters, setShowFilters] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [filterDifficulty, setFilterDifficulty] = useState<string[]>([]);
  const [filterMaxTime, setFilterMaxTime] = useState('');
  const [filterMinMatch, setFilterMinMatch] = useState(0);
  const [sortBy, setSortBy] = useState<HistorySortBy>('newest');

  const navigate = useNavigate();
  const limit = 9;

  useEffect(() => {
    let active = true;
    api
      .get('/recipes/history', { params: { page, limit } })
      .then((response) => {
        if (!active) return;
        if (response.data.data) {
          setRecipes(response.data.data);
          setTotalPages(response.data.totalPages || 1);
          setTotalItems(response.data.total || 0);
        } else {
          setRecipes(response.data);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch history:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, limit]);

  // fetch pantry for match scores
  useEffect(() => {
    api
      .get('/pantry')
      .then((res) => {
        setPantryNames(collectPantryNames(res.data));
      })
      .catch(() => {});
  }, []);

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
  };

  const toggleTag = (tag: string) => {
    setFilterTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  const allTags = Array.from(new Set(recipes.flatMap((recipe) => recipeTagList(recipe.tags))));

  // apply filters + sort
  const filtered = recipes.filter((recipe) => {
    if (filterCategory && recipe.category !== filterCategory) return false;
    if (filterTags.length > 0) {
      const tagList = recipeTagList(recipe.tags);
      if (!filterTags.some((tag) => tagList.includes(tag))) return false;
    }
    if (filterDifficulty.length > 0 && !filterDifficulty.includes(recipe.difficulty || '')) {
      return false;
    }
    if (filterMaxTime && recipe.prepTimeMinutes > Number(filterMaxTime)) return false;
    if (filterMinMatch > 0 && matchOf(recipe).percent < filterMinMatch) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'match':
        return matchOf(b).percent - matchOf(a).percent;
      case 'time':
        return a.prepTimeMinutes - b.prepTimeMinutes;
      case 'difficulty':
        return historyDifficultyRank(a.difficulty) - historyDifficultyRank(b.difficulty);
      case 'name':
        return a.title.localeCompare(b.title);
      default:
        return 0; // newest (already sorted by createdAt)
    }
  });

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
            onCategoryChange={setFilterCategory}
            filterDifficulty={filterDifficulty}
            onToggleDifficulty={toggleDifficulty}
            filterTags={filterTags}
            onToggleTag={toggleTag}
            allTags={allTags}
            filterMaxTime={filterMaxTime}
            onMaxTimeChange={setFilterMaxTime}
            sortBy={sortBy}
            onSortChange={setSortBy}
            minMatch={filterMinMatch}
            onMinMatchChange={setFilterMinMatch}
            hasActiveFilters={hasActiveFilters}
            onClear={clearFilters}
          />
        )}

        <div className="mt-7">
          {loading ? (
            <RecipeGridSkeleton />
          ) : recipes.length === 0 ? (
            <HistoryEmptyState
              filteredOut={false}
              onClearFilters={clearFilters}
              onGenerate={() => navigate('/')}
            />
          ) : sorted.length === 0 ? (
            <HistoryEmptyState
              filteredOut
              onClearFilters={clearFilters}
              onGenerate={() => navigate('/')}
            />
          ) : (
            <div className="space-y-8">
              <p className="text-[12px] text-muted">
                Showing {sorted.length} of {recipes.length} recipes
                {hasActiveFilters && ' (filtered)'}
              </p>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {sorted.map((recipe) => (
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
