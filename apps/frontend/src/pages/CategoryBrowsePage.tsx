import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { AlertCircle, ChefHat, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface SavedRecipeItem {
  id: string;
  recipe: {
    id: string;
    title: string;
    description?: string;
    imageData?: string;
    category?: string;
    dietType?: string;
    prepTimeMinutes?: number;
    difficulty?: string;
  };
}

interface CategoryGroup {
  key: string;
  label: string;
  icon: string;
  recipes: SavedRecipeItem[];
}

const CATEGORY_MAP: Record<string, { label: string; icon: string }> = {
  breakfast: { label: 'Śniadania', icon: '🍳' },
  appetizer: { label: 'Przystawki i przekąski', icon: '🥪' },
  soup: { label: 'Zupy', icon: '🍲' },
  salad: { label: 'Sałatki', icon: '🥗' },
  main_meat: { label: 'Dania główne mięsne', icon: '🥩' },
  main_fish: { label: 'Dania główne rybne', icon: '🐟' },
  main_vegan: { label: 'Dania główne wegetariańskie i wegańskie', icon: '🌱' },
  pasta: { label: 'Makarony, kasze i ryż', icon: '🍝' },
  side: { label: 'Dodatki', icon: '🥔' },
  sauce: { label: 'Sosy i dipy', icon: '🧂' },
  bread: { label: 'Pieczywo', icon: '🍞' },
  dessert: { label: 'Desery i wypieki', icon: '🍰' },
  drink: { label: 'Napoje i koktajle', icon: '🍹' },
  kids: { label: 'Dla dzieci', icon: '👶' },
  preserves: { label: 'Przetwory', icon: '🫙' },
  snack: { label: 'Przekąski', icon: '🥜' },
};

export const CategoryBrowsePage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/recipes/favorites', { params: { page: 1, limit: 100 } });
      const favorites: SavedRecipeItem[] = res.data.data || [];

      const grouped = favorites.reduce<Record<string, SavedRecipeItem[]>>((acc, item) => {
        const key = item.recipe.category || 'snack';
        (acc[key] = acc[key] || []).push(item);
        return acc;
      }, {});

      const categoryList: CategoryGroup[] = Object.entries(CATEGORY_MAP).map(([key, info]) => ({
        key,
        label: info.label,
        icon: info.icon,
        recipes: grouped[key] || [],
      }));

      setCategories(categoryList);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load recipes.');
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (key: string) => {
    setExpandedCategory((prev) => (prev === key ? null : key));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const totalRecipes = categories.reduce((sum, c) => sum + c.recipes.length, 0);

  return (
    <div className="relative min-h-screen bg-canvas text-ink pb-14">
      <div className="relative mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-sun-500 text-white shadow-glow">
            <ChefHat className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
              Przepisy po kategoriach
            </h1>
            <p className="mt-0.5 text-[13px] text-muted">
              {totalRecipes} zapisanych przepisów w {categories.length} kategoriach
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-berry-500/25 bg-berry-50 p-3 text-[12.5px] font-medium text-berry-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((cat) => {
            const isExpanded = expandedCategory === cat.key;
            return (
              <article
                key={cat.key}
                onClick={() => toggleCategory(cat.key)}
                className={`group cursor-pointer rounded-3xl border border-line bg-surface p-4 shadow-soft transition-all hover:border-brand-200 hover:shadow-lift`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{cat.icon}</span>
                    <div>
                      <h3 className="font-bold text-lg text-ink group-hover:text-brand-600">
                        {cat.label}
                      </h3>
                      <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
                        {cat.recipes.length} przepis{'ów'}
                        {cat.recipes.length === 1 ? '' : ''}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-muted">
                    {isExpanded ? 'Zwiń' : 'Otwórz'}
                  </span>
                </div>

                {isExpanded && cat.recipes.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {cat.recipes.slice(0, 6).map((recipe) => (
                      <div
                        key={recipe.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/recipes/${recipe.recipe.id}`);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-line-strong bg-white px-3 py-2 cursor-pointer hover:bg-brand-50"
                      >
                        <span className="text-[10px] font-bold text-brand-600">
                          #{cat.recipes.indexOf(recipe) + 1}
                        </span>
                        <span className="text-[12px] text-ink truncate">{recipe.recipe.title}</span>
                      </div>
                    ))}
                    {cat.recipes.length > 6 && (
                      <div className="mt-1 flex items-center justify-center">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/favorites`);
                          }}
                        >
                          Zobacz wszystkie ({cat.recipes.length})
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {totalRecipes === 0 && (
          <div className="mt-10 rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
              <ChefHat className="h-8 w-8" />
            </span>
            <h2 className="mt-4 font-display text-xl text-ink">Brak zapisanych przepisów</h2>
            <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
              Wygeneruj i zapisz pierwsze przepisy, aby pojawiły się tutaj w kategoriach.
            </p>
            <Button className="mt-5" onClick={() => navigate('/')}>
              <ChefHat className="h-4 w-4 mr-2" />
              Wygeneruj przepis
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
