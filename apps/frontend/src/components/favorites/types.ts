import type { RecipeDetailData } from '../../lib/recipeTypes';

export interface SavedRecipeItem {
  id: string;
  recipe: RecipeDetailData;
}

export type FavoriteSortBy = 'newest' | 'time' | 'difficulty' | 'name';

export const favoriteDifficultyRank = (difficulty?: string): number =>
  difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 3;
