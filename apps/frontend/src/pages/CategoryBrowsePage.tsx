import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChefHat, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { getErrorMessage } from '../lib/errors';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { CategoryCard } from '../components/category-browse/CategoryCard';
import { CategoryEmptyState } from '../components/category-browse/CategoryEmptyState';
import type { CategoryGroup, SavedCategoryRecipe } from '../components/category-browse/types';
import { CATEGORY_OPTIONS, categoryLabel } from '../lib/recipeOptions';

export const CategoryBrowsePage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get('/recipes/favorites', { params: { page: 1, limit: 100 } })
      .then((res) => {
        if (!active) return;
        const favorites: SavedCategoryRecipe[] = res.data.data || [];

        const grouped = favorites.reduce<Record<string, SavedCategoryRecipe[]>>((acc, item) => {
          const key = item.recipe.category || 'snack';
          (acc[key] = acc[key] || []).push(item);
          return acc;
        }, {});

        const categoryList: CategoryGroup[] = CATEGORY_OPTIONS.map((option) => ({
          key: option.value,
          label: categoryLabel(option.value),
          icon: option.icon,
          recipes: grouped[option.value] || [],
        }));

        setCategories(categoryList);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load recipes.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleCategory = (key: string) => {
    setExpandedCategory((prev) => (prev === key ? null : key));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const totalRecipes = categories.reduce((sum, category) => sum + category.recipes.length, 0);

  return (
    <div className="relative min-h-screen bg-canvas pb-14 text-ink">
      <div className="relative mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8">
        <PageHeader
          compact
          icon={<ChefHat className="h-5 w-5" />}
          title="Recipes by Category"
          subtitle={`${totalRecipes} saved recipes in ${categories.length} categories`}
        />

        {error && <ErrorBanner message={error} />}

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.key}
              category={category}
              expanded={expandedCategory === category.key}
              onToggle={() => toggleCategory(category.key)}
              onOpenRecipe={(recipeId) => navigate(`/recipes/${recipeId}`)}
              onViewAll={() => navigate('/favorites')}
            />
          ))}
        </div>

        {totalRecipes === 0 && <CategoryEmptyState onGenerate={() => navigate('/')} />}
      </div>
    </div>
  );
};
