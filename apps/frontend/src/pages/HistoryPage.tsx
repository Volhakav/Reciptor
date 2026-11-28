import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import {
  ArrowRight,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Filter,
  History,
  Sparkles,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { computeMatch } from '../lib/matchScore';
import { cn } from '../lib/cn';

interface HistoryRecipe {
  id: string;
  title: string;
  description: string;
  imageData?: string;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  prepTimeMinutes: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  dietType: string;
  category?: string;
  tags?:
    | {
        diet?: string[];
        time?: string;
        difficulty?: string;
        cuisine?: string;
        occasion?: string;
        season?: string;
      }
    | string[];
  createdAt: string;
  ingredients?: Array<{ name: string; amount: number; unit: string }>;
}

interface PantryItem {
  product: { name: string };
}

type SortBy = 'newest' | 'match' | 'time' | 'difficulty' | 'name';

const difficultyRank = (d?: string) =>
  d === 'easy' ? 0 : d === 'medium' ? 1 : d === 'hard' ? 2 : 3;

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
  const [sortBy, setSortBy] = useState<SortBy>('newest');

  const navigate = useNavigate();
  const limit = 9;

  const fetchHistory = useCallback(async (currentPage: number) => {
    try {
      setLoading(true);
      const response = await api.get('/recipes/history', {
        params: { page: currentPage, limit },
      });

      if (response.data.data) {
        setRecipes(response.data.data);
        setTotalPages(response.data.totalPages || 1);
        setTotalItems(response.data.total || 0);
      } else {
        setRecipes(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory(page);
  }, [page, fetchHistory]);

  // fetch pantry for match scores
  useEffect(() => {
    api
      .get('/pantry')
      .then((res) => {
        const names = (res.data || []).map((i: PantryItem) => i.product?.name).filter(Boolean);
        setPantryNames(names);
      })
      .catch(() => {});
  }, []);

  const matchOf = (r: HistoryRecipe) => {
    if (!r.ingredients || r.ingredients.length === 0) return { have: 0, total: 0, percent: 0 };
    return computeMatch(r.ingredients, pantryNames);
  };

  const toggleDifficulty = (d: string) => {
    setFilterDifficulty((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const toggleTag = (tag: string) => {
    setFilterTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  const allTags = Array.from(
    new Set(
      recipes.flatMap((r) => {
        if (Array.isArray(r.tags)) return r.tags;
        if (r.tags && typeof r.tags === 'object') {
          const t = r.tags as any;
          return [...(t.diet || []), t.time, t.difficulty, t.cuisine, t.occasion, t.season]
            .filter(Boolean)
            .filter((x: string) => x !== 'all');
        }
        return [];
      }),
    ),
  );

  // apply filters + sort
  const filtered = recipes.filter((r) => {
    if (filterCategory && r.category !== filterCategory) return false;
    if (filterTags.length > 0) {
      const tagList: string[] = [];
      if (Array.isArray(r.tags)) tagList.push(...r.tags);
      else if (r.tags && typeof r.tags === 'object') {
        const t = r.tags as any;
        if (Array.isArray(t.diet)) tagList.push(...t.diet);
        if (t.time) tagList.push(t.time);
        if (t.difficulty) tagList.push(t.difficulty);
        if (t.cuisine) tagList.push(t.cuisine);
        if (t.occasion) tagList.push(t.occasion);
        if (t.season && t.season !== 'all') tagList.push(t.season);
      }
      if (!filterTags.some((t) => tagList.includes(t))) return false;
    }
    if (filterDifficulty.length > 0 && !filterDifficulty.includes(r.difficulty || '')) return false;
    if (filterMaxTime && r.prepTimeMinutes > Number(filterMaxTime)) return false;
    if (filterMinMatch > 0 && matchOf(r).percent < filterMinMatch) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'match':
        return matchOf(b).percent - matchOf(a).percent;
      case 'time':
        return a.prepTimeMinutes - b.prepTimeMinutes;
      case 'difficulty':
        return difficultyRank(a.difficulty) - difficultyRank(b.difficulty);
      case 'name':
        return a.title.localeCompare(b.title);
      default:
        return 0; // newest (already sorted by createdAt)
    }
  });

  const matchColor = (percent: number) =>
    percent >= 80 ? 'text-leaf-600' : percent >= 50 ? 'text-brand-600' : 'text-berry-600';

  const hasActiveFilters =
    filterCategory ||
    filterTags.length > 0 ||
    filterDifficulty.length > 0 ||
    filterMaxTime ||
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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-sun-500 text-white shadow-glow">
              <History className="h-5.5 w-5.5" />
            </span>
            <div>
              <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
                Recipe history
              </h1>
              <p className="mt-0.5 text-[13px] text-muted">
                {totalItems > 0
                  ? `${totalItems} recipe${totalItems === 1 ? '' : 's'} generated`
                  : 'Your generated recipes will appear here'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button
              variant={showFilters ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setShowFilters((v) => !v)}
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
          </div>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <div className="mt-5 rounded-3xl border border-line bg-surface p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Filters & sorting
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-[11px] font-semibold text-berry-600 hover:text-berry-700"
                >
                  <X className="h-3 w-3" />
                  Clear all
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Category */}
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                  Category
                </span>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="h-10 w-full rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                >
                  <option value="">All</option>
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                  <option value="dessert">Dessert</option>
                  <option value="soup">Soup</option>
                  <option value="salad">Salad</option>
                  <option value="side">Side</option>
                </select>
              </label>

              {/* Difficulty */}
              <div>
                <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                  Difficulty
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['easy', 'medium', 'hard'].map((d) => (
                    <button
                      key={d}
                      onClick={() => toggleDifficulty(d)}
                      className={cn(
                        'rounded-full px-3 py-1.5 text-[11px] font-semibold capitalize transition-colors',
                        filterDifficulty.includes(d)
                          ? 'bg-brand-500 text-white'
                          : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2',
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              {allTags.length > 0 && (
                <div className="sm:col-span-2 lg:col-span-4">
                  <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {allTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={cn(
                          'rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors',
                          filterTags.includes(tag)
                            ? 'bg-brand-500 text-white'
                            : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2',
                        )}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                  Max time (min)
                </span>
                <select
                  value={filterMaxTime}
                  onChange={(e) => setFilterMaxTime(e.target.value)}
                  className="h-10 w-full rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                >
                  <option value="">Any</option>
                  <option value="15">≤ 15 min</option>
                  <option value="30">≤ 30 min</option>
                  <option value="45">≤ 45 min</option>
                  <option value="60">≤ 60 min</option>
                </select>
              </label>

              {/* Sort */}
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                  Sort by
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortBy)}
                  className="h-10 w-full rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                >
                  <option value="newest">Newest first</option>
                  <option value="match">Best match</option>
                  <option value="time">Fastest first</option>
                  <option value="difficulty">Easiest first</option>
                  <option value="name">Name A-Z</option>
                </select>
              </label>
            </div>

            {/* Min match slider */}
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-muted">
                  Min. match: {filterMinMatch}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={filterMinMatch}
                onChange={(e) => setFilterMinMatch(Number(e.target.value))}
                className="mt-1 w-full accent-brand-500"
              />
            </div>
          </div>
        )}

        <div className="mt-7">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="overflow-hidden rounded-3xl border border-line bg-surface">
                  <div className="relative h-40 bg-canvas-2">
                    <span className="animate-shimmer absolute inset-0" />
                  </div>
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 animate-pulse rounded-lg bg-canvas-2" />
                    <div className="h-3.5 w-full animate-pulse rounded-lg bg-canvas-2" />
                    <div className="h-14 animate-pulse rounded-xl bg-canvas-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : recipes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
                <ChefHat className="h-8 w-8" />
              </span>
              <h2 className="mt-4 font-display text-xl text-ink">No recipes yet</h2>
              <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
                Generate your first recipe and it will appear here.
              </p>
              <Button className="mt-5" onClick={() => navigate('/')}>
                <Sparkles className="h-4 w-4" />
                Generate recipe
              </Button>
            </div>
          ) : sorted.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
              <p className="text-[13px] text-muted">No recipes match your filters.</p>
              <Button className="mt-4" variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="space-y-8">
              <p className="text-[12px] text-muted">
                Showing {sorted.length} of {recipes.length} recipes
                {hasActiveFilters && ' (filtered)'}
              </p>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {sorted.map((recipe) => {
                  const match = matchOf(recipe);
                  return (
                    <article
                      key={recipe.id}
                      onClick={() => navigate(`/recipes/${recipe.id}`)}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                    >
                      {recipe.imageData ? (
                        <div className="relative h-40 overflow-hidden">
                          <img
                            src={recipe.imageData}
                            alt={recipe.title}
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-700 shadow-xs">
                            {recipe.dietType.replace('_', ' ')}
                          </span>
                          {recipe.category && (
                            <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink shadow-xs">
                              {recipe.category}
                            </span>
                          )}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
                        </div>
                      ) : (
                        <div className="grid h-40 place-items-center bg-gradient-to-br from-brand-50 to-sun-50">
                          <ChefHat className="h-8 w-8 text-brand-300" />
                        </div>
                      )}

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-lg leading-snug text-ink transition-colors group-hover:text-brand-600">
                          {recipe.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
                          {recipe.description}
                        </p>

                        {recipe.tags &&
                          (() => {
                            const tagList: string[] = [];
                            if (Array.isArray(recipe.tags)) {
                              tagList.push(...recipe.tags);
                            } else {
                              const t = recipe.tags as any;
                              if (Array.isArray(t.diet)) tagList.push(...t.diet);
                              if (t.time) tagList.push(t.time);
                              if (t.difficulty) tagList.push(t.difficulty);
                              if (t.cuisine) tagList.push(t.cuisine);
                              if (t.occasion) tagList.push(t.occasion);
                              if (t.season && t.season !== 'all') tagList.push(t.season);
                            }
                            if (tagList.length === 0) return null;
                            return (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {tagList.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-full bg-canvas px-2 py-0.5 text-[9.5px] font-semibold text-muted ring-1 ring-line"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            );
                          })()}

                        {/* Match score */}
                        {pantryNames.length > 0 && match.total > 0 && (
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-[10.5px] font-semibold">
                              <span className="text-muted">Match</span>
                              <span className={matchColor(match.percent)}>
                                {match.have}/{match.total} ({match.percent}%)
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-canvas">
                              <div
                                className={cn(
                                  'h-full rounded-full transition-all',
                                  match.percent >= 80
                                    ? 'bg-leaf-500'
                                    : match.percent >= 50
                                      ? 'bg-brand-500'
                                      : 'bg-berry-500',
                                )}
                                style={{ width: `${match.percent}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <div className="mt-4 grid grid-cols-4 gap-1.5 text-center">
                          {[
                            ['kcal', recipe.calories, 'text-brand-600'],
                            ['prot', `${recipe.proteins}g`, 'text-leaf-600'],
                            ['fat', `${recipe.fats}g`, 'text-muted'],
                            ['carb', `${recipe.carbs}g`, 'text-ink'],
                          ].map(([label, value, color]) => (
                            <div key={label} className="rounded-xl bg-canvas px-1 py-1.5">
                              <span className="block text-[9px] font-bold uppercase tracking-wide text-muted">
                                {label}
                              </span>
                              <span className={`text-[12.5px] font-extrabold ${color}`}>
                                {value}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-auto flex items-center justify-between pt-4 text-[12px]">
                          <span className="flex items-center gap-2">
                            <span className="font-semibold text-muted">
                              {recipe.prepTimeMinutes} min
                            </span>
                            {recipe.difficulty && (
                              <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-bold text-ink ring-1 ring-line">
                                {recipe.difficulty === 'easy'
                                  ? '⭐ Easy'
                                  : recipe.difficulty === 'medium'
                                    ? '⭐⭐ Medium'
                                    : '⭐⭐⭐ Hard'}
                              </span>
                            )}
                          </span>
                          <span className="flex items-center gap-1 font-bold text-brand-600 transition-transform group-hover:translate-x-0.5">
                            View
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 border-t border-line pt-5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <span className="rounded-full bg-white px-4 py-2 text-[12px] font-semibold text-muted ring-1 ring-line">
                    Page <strong className="text-ink">{page}</strong> of{' '}
                    <strong className="text-ink">{totalPages}</strong>
                  </span>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page >= totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
