import React, { useEffect, useState } from 'react';
import { computeMatch } from '../lib/matchScore';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { ArrowRight, Bookmark, ChefHat, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface SavedRecipeItem {
  id: string;
  recipe: {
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
    ingredients: Array<{ name: string; amount: number; unit: string }>;
    instructions: Array<{ step: number; title: string; text: string }>;
  };
}

const dietLabel = (value: string) =>
  value.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const FavoritesPage: React.FC = () => {
  const [favorites, setFavorites] = useState<SavedRecipeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pantryNames, setPantryNames] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'newest' | 'time' | 'difficulty' | 'name'>('newest');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterTags, setFilterTags] = useState<string[]>([]);

  const allTags = Array.from(
    new Set(
      favorites.flatMap(({ recipe }) => {
        if (Array.isArray(recipe.tags)) return recipe.tags;
        if (recipe.tags && typeof recipe.tags === 'object') {
          const t = recipe.tags as any;
          return [...(t.diet || []), t.time, t.difficulty, t.cuisine, t.occasion, t.season]
            .filter(Boolean)
            .filter((x: string) => x !== 'all');
        }
        return [];
      }),
    ),
  );

  const toggleTag = (tag: string) => {
    setFilterTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  const navigate = useNavigate();
  const limit = 6;

  // apply filter + sort
  const filtered = favorites.filter(({ recipe }) => {
    if (filterCategory && recipe.category !== filterCategory) return false;
    if (filterTags.length > 0) {
      const tagList: string[] = [];
      if (Array.isArray(recipe.tags)) tagList.push(...recipe.tags);
      else if (recipe.tags && typeof recipe.tags === 'object') {
        const t = recipe.tags as any;
        if (Array.isArray(t.diet)) tagList.push(...t.diet);
        if (t.time) tagList.push(t.time);
        if (t.difficulty) tagList.push(t.difficulty);
        if (t.cuisine) tagList.push(t.cuisine);
        if (t.occasion) tagList.push(t.occasion);
        if (t.season && t.season !== 'all') tagList.push(t.season);
      }
      if (!filterTags.some((t) => tagList.includes(t))) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'time':
        return a.recipe.prepTimeMinutes - b.recipe.prepTimeMinutes;
      case 'difficulty': {
        const rank = (d?: string) => (d === 'easy' ? 0 : d === 'medium' ? 1 : d === 'hard' ? 2 : 3);
        return rank(a.recipe.difficulty) - rank(b.recipe.difficulty);
      }
      case 'name':
        return a.recipe.title.localeCompare(b.recipe.title);
      default:
        return 0;
    }
  });

  useEffect(() => {
    fetchFavorites(page);
  }, [page]);

  useEffect(() => {
    api
      .get('/pantry')
      .then((res) => {
        const names = (res.data || []).map((i: any) => i.product?.name).filter(Boolean);
        setPantryNames(names);
      })
      .catch(() => {});
  }, []);

  const fetchFavorites = async (currentPage: number) => {
    try {
      setLoading(true);
      const response = await api.get('/recipes/favorites', {
        params: { page: currentPage, limit },
      });

      if (response.data.data) {
        setFavorites(response.data.data);
        setTotalPages(response.data.totalPages || 1);
        setTotalItems(response.data.total || 0);
      } else {
        // Fallback for array response
        setFavorites(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-50/70 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-sun-500 text-white shadow-glow">
              <Bookmark className="h-5.5 w-5.5" />
            </span>
            <div>
              <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
                Saved recipes
              </h1>
              <p className="mt-0.5 text-[13px] text-muted">
                {totalItems > 0
                  ? `${totalItems} ${totalItems === 1 ? 'recipe' : 'recipes'} in your personal cookbook`
                  : 'Your personal cookbook, ready when you are'}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            onClick={() => navigate('/')}
            className="self-start sm:self-auto"
          >
            <Sparkles className="h-4 w-4 text-brand-500" />
            New recipe
          </Button>
        </div>

        {/* Filters */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="h-9 rounded-xl border border-line-strong bg-white px-3 text-xs text-ink focus:border-brand-400 focus:outline-none"
          >
            <option value="">All categories</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
            <option value="dessert">Dessert</option>
            <option value="soup">Soup</option>
            <option value="salad">Salad</option>
            <option value="side">Side</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="h-9 rounded-xl border border-line-strong bg-white px-3 text-xs text-ink focus:border-brand-400 focus:outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="time">Fastest first</option>
            <option value="difficulty">Easiest first</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>

        {allTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                  filterTags.includes(tag)
                    ? 'bg-brand-500 text-white'
                    : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Content */}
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
          ) : sorted.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
              <p className="text-[13px] text-muted">No recipes match your filters.</p>
            </div>
          ) : favorites.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
                <ChefHat className="h-8 w-8" />
              </span>
              <h2 className="mt-4 font-display text-xl text-ink">Nothing saved yet</h2>
              <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
                Generate a recipe you like and tap “Save recipe”. It will land here with all macros
                and steps.
              </p>
              <Button className="mt-5" onClick={() => navigate('/')}>
                <Sparkles className="h-4 w-4" />
                Generate my first recipe
              </Button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {sorted.map(({ id, recipe }) => (
                  <article
                    key={id}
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
                          {dietLabel(recipe.dietType)}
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
                      <div className="flex items-start gap-2">
                        <h3 className="font-display text-lg leading-snug text-ink transition-colors group-hover:text-brand-600">
                          {recipe.title}
                        </h3>
                      </div>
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

                      {pantryNames.length > 0 &&
                        recipe.ingredients &&
                        recipe.ingredients.length > 0 &&
                        (() => {
                          const m = computeMatch(recipe.ingredients, pantryNames);
                          return (
                            <div className="mt-3">
                              <div className="flex items-center justify-between text-[10.5px] font-semibold">
                                <span className="text-muted">Pantry match</span>
                                <span
                                  className={
                                    m.percent >= 80
                                      ? 'text-leaf-600'
                                      : m.percent >= 50
                                        ? 'text-brand-600'
                                        : 'text-berry-600'
                                  }
                                >
                                  {m.have}/{m.total} ({m.percent}%)
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-canvas">
                                <div
                                  className={`h-full rounded-full transition-all ${m.percent >= 80 ? 'bg-leaf-500' : m.percent >= 50 ? 'bg-brand-500' : 'bg-berry-500'}`}
                                  style={{ width: `${m.percent}%` }}
                                />
                              </div>
                            </div>
                          );
                        })()}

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
                            <span className={`text-[12.5px] font-extrabold ${color}`}>{value}</span>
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
                          View recipe
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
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
