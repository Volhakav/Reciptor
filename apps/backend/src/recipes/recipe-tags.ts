// Tags are stored either as a plain string[] or as an object of facets
// ({ diet: [...], time: 'quick', ... }). This flattens both into one list.
export const recipeTagList = (tags: unknown): string[] => {
  if (!tags || typeof tags !== 'object') return [];

  const values: unknown[] = Array.isArray(tags)
    ? tags
    : (() => {
        const t = tags as Record<string, unknown>;
        return [t.diet, t.time, t.difficulty, t.cuisine, t.occasion, t.season];
      })();

  return values
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter((value): value is string => typeof value === 'string' && value.length > 0)
    .filter((value) => value !== 'all');
};

export const difficultyRank = (difficulty?: string | null): number =>
  difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 3;
