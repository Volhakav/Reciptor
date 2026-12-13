// Shapes shared by the recipe-related API responses. Keeping them in one place
// means the history, favorites, generator and detail pages all describe the
// same data and never need `any` to read tags.

export interface RecipeTagsObject {
  diet?: string[];
  time?: string;
  difficulty?: string;
  cuisine?: string;
  occasion?: string;
  season?: string;
}

export type RecipeTags = RecipeTagsObject | string[];

export interface RecipeIngredient {
  name: string;
  amount: number;
  unit: string;
  inPantry?: boolean;
}

export interface RecipeInstruction {
  step: number;
  title: string;
  text: string;
}

export interface Recipe {
  id?: string;
  title: string;
  description?: string;
  imageData?: string;
  calories?: number;
  proteins?: number;
  fats?: number;
  carbs?: number;
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
  totalTimeMinutes?: number;
  servings?: number;
  dietType?: string;
  category?: string;
  cuisine?: string;
  difficulty?: string;
  tags?: RecipeTags;
  ingredients?: RecipeIngredient[];
  instructions?: RecipeInstruction[];
  unusedIngredients?: string[];
  source?: string;
  createdAt?: string;
}

/** Everything a recipe card needs. Kept strict so cards never format `undefined`. */
export interface RecipeCardData {
  id: string;
  title: string;
  description?: string;
  imageData?: string;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  prepTimeMinutes: number;
  difficulty?: string;
  dietType: string;
  category?: string;
  tags?: RecipeTags;
  ingredients?: RecipeIngredient[];
}

/** Full recipe shape returned by the detail endpoint. */
export interface RecipeDetailData extends RecipeCardData {
  description: string;
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  cookTimeMinutes?: number;
  totalTimeMinutes?: number;
  servings?: number;
}

/**
 * Flattens either tag representation (array or object) into a plain list.
 * Used by every page that shows or filters by tags.
 */
export const recipeTagList = (tags?: RecipeTags | null): string[] => {
  if (!tags) return [];

  const values: Array<string | string[] | undefined> = Array.isArray(tags)
    ? tags
    : [tags.diet, tags.time, tags.difficulty, tags.cuisine, tags.occasion, tags.season];

  return values
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter((value): value is string => typeof value === 'string' && value.length > 0)
    .filter((value) => value !== 'all');
};
