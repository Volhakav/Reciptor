// Re-export unified ingredient-matching logic from @reciptor/shared so that
// frontend and backend always use the same normalization, aliases and matching rules.
export * from '@reciptor/shared';

/** Ingredients the user typed into the generator, as marked by the backend. */
export const typedNames = (ingredients: { name: string; inPantry?: boolean }[]): string[] =>
  ingredients.filter((ingredient) => ingredient.inPantry).map((ingredient) => ingredient.name);
