import type { RecipeIngredient, RecipeInstruction, RecipeTags } from '../../lib/recipeTypes';

export interface GeneratedRecipe {
  id?: string;
  title: string;
  description: string;
  imageData?: string;
  source?: 'groq' | 'gemini' | 'fallback';
  prepTimeMinutes: number;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  category?: string;
  cuisine?: string;
  cookTimeMinutes?: number;
  totalTimeMinutes?: number;
  servings?: number;
  tags?: RecipeTags;
  difficulty?: 'easy' | 'medium' | 'hard';
  unusedIngredients?: string[];
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
}

export interface AddNotice {
  tone: 'success' | 'info' | 'error';
  text: string;
}

export const GENERATOR_SUGGESTIONS = [
  'tomato',
  'garlic',
  'eggs',
  'rice',
  'avocado',
  'mushrooms',
  'salmon',
];
