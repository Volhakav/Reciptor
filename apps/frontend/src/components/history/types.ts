import type { RecipeCardData } from '../../lib/recipeTypes';

export interface HistoryRecipe extends RecipeCardData {
  createdAt?: string;
}

export type HistorySortBy = 'newest' | 'match' | 'time' | 'difficulty' | 'name';

export const historyDifficultyRank = (difficulty?: string): number =>
  difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 3;
