// Shared recipe shapes used by the AI generators, the offline fallback and the
// persistence layer. Keeping them here avoids `any` when reading loosely typed
// AI/third-party payloads.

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

export interface RecipeTags {
  diet: string[];
  time: string;
  difficulty: string;
  cuisine: string;
  occasion: string;
  season: string;
}

export interface GeneratedRecipe {
  title: string;
  description?: string;
  category?: string;
  cuisine?: string;
  dietType?: string;
  prepTimeMinutes: number;
  cookTimeMinutes?: number | null;
  totalTimeMinutes?: number | null;
  servings?: number;
  calories?: number;
  proteins?: number;
  fats?: number;
  carbs?: number;
  difficulty?: string;
  ingredients: RecipeIngredient[];
  unusedIngredients?: string[];
  instructions: RecipeInstruction[];
  tags?: RecipeTags;
  source?: string;
  imageData?: string;
}

/** The model may answer with `{ recipes: [...] }` or a single recipe object. */
export interface AiRecipeResponse {
  recipes?: GeneratedRecipe[];
  title?: string;
}

export type AiRecipePayload = AiRecipeResponse | GeneratedRecipe[];
