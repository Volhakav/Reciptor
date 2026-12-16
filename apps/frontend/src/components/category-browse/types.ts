export interface CategoryRecipe {
  id: string;
  title: string;
  category?: string | null;
}

export interface SavedCategoryRecipe {
  id: string;
  recipe: CategoryRecipe;
}

export interface CategoryGroup {
  key: string;
  label: string;
  icon: string;
  total: number;
  recipes: SavedCategoryRecipe[];
}
