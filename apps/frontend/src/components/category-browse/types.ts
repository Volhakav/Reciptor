export interface CategoryRecipe {
  id: string;
  title: string;
  description?: string;
  imageData?: string;
  category?: string;
  dietType?: string;
  prepTimeMinutes?: number;
  difficulty?: string;
}

export interface SavedCategoryRecipe {
  id: string;
  recipe: CategoryRecipe;
}

export interface CategoryGroup {
  key: string;
  label: string;
  icon: string;
  recipes: SavedCategoryRecipe[];
}
