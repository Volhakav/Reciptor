/**
 * Shared ingredient-matching logic used by both backend (AI generation, exclusions)
 * and frontend (pantry matching, shopping-list hints). Keeping it in one package
 * guarantees that "egg" never matches "eggplant" on one side but does on the other.
 */

export const PANTRY_STAPLES = [
  'salt',
  'pepper',
  'black pepper',
  'white pepper',
  'water',
  'oil',
  'olive oil',
  'vegetable oil',
  'sunflower oil',
  'vinegar',
  'butter',
  'sugar',
  'flour',
];

/**
 * Words that carry no ingredient meaning (preparations, measures, articles) and
 * should be stripped before comparing two product names.
 */
export const FILLER_WORDS = new Set([
  'fresh',
  'dried',
  'ground',
  'chopped',
  'minced',
  'sliced',
  'diced',
  'grated',
  'shredded',
  'boneless',
  'skinless',
  'raw',
  'cooked',
  'large',
  'small',
  'medium',
  'whole',
  'extra',
  'virgin',
  'of',
  'the',
  'a',
  'an',
  'some',
  'optional',
  'to',
  'taste',
  'clove',
  'cloves',
  'can',
  'canned',
  'packet',
  'pack',
  'pcs',
  'piece',
  'pieces',
  'cup',
  'cups',
  'tbsp',
  'tsp',
]);

/**
 * Regional synonyms normalized to a single canonical name before matching.
 */
export const INGREDIENT_ALIASES: Record<string, string> = {
  scallion: 'green onion',
  scallions: 'green onion',
  'spring onion': 'green onion',
  cilantro: 'coriander',
  aubergine: 'eggplant',
  courgette: 'zucchini',
  prawn: 'shrimp',
  prawns: 'shrimp',
  yoghurt: 'yogurt',
};

/**
 * Ingredient groups covered by a single allergen / diet exclusion term.
 * Example: excluding "dairy" also blocks milk, cheese, butter, etc.
 */
export const EXCLUSION_GROUPS: Record<string, string[]> = {
  dairy: [
    'milk',
    'cheese',
    'butter',
    'cream',
    'yogurt',
    'mozzarella',
    'parmesan',
    'feta',
    'ricotta',
  ],
  gluten: [
    'flour',
    'bread',
    'pasta',
    'noodles',
    'wheat',
    'breadcrumbs',
    'couscous',
    'barley',
    'rye',
  ],
  nut: ['almond', 'walnut', 'peanut', 'cashew', 'hazelnut', 'pistachio', 'pecan', 'nut'],
  egg: ['egg', 'eggs'],
  fish: ['fish', 'salmon', 'tuna', 'cod', 'trout', 'herring', 'sardine'],
  shellfish: ['shrimp', 'prawn', 'crab', 'lobster', 'mussel', 'clam', 'oyster'],
  soy: ['soy', 'soya', 'tofu', 'tempeh', 'edamame'],
  sesame: ['sesame', 'tahini'],
};

/**
 * Crude singularization: removes trailing "s" for simple plurals and handles
 * common English irregular endings ("ies", "oes", "ses", "xes", "ches", "shes").
 */
export const singularize = (word: string): string => {
  if (word.length <= 3) return word;
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.endsWith('oes')) return word.slice(0, -2);
  if (
    word.endsWith('ses') ||
    word.endsWith('xes') ||
    word.endsWith('ches') ||
    word.endsWith('shes')
  ) {
    return word.slice(0, -2);
  }
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
};

/**
 * Lowercases, trims, strips parenthetical notes, replaces "&" with "and",
 * removes punctuation, collapses whitespace, and resolves aliases.
 */
export const normalizeIngredientName = (name: string): string => {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Splits a product name into comparable tokens: normalizes, resolves aliases,
 * singularizes each word and drops filler words.
 */
export const ingredientTokens = (value: string): string[] => {
  const cleaned = normalizeIngredientName(String(value ?? ''));
  if (!cleaned) return [];

  const source = INGREDIENT_ALIASES[cleaned] ?? cleaned;
  return source
    .split(' ')
    .map((token) => singularize(token))
    .filter((token) => token.length > 0 && !FILLER_WORDS.has(token));
};

/**
 * True when two names describe the same ingredient (token-based subset match).
 * Example: "tomatoes" matches "Tomato"; "chicken breast" matches "chicken";
 * "egg" does NOT match "eggplant".
 */
export const namesMatch = (a: string, b: string): boolean => {
  const tokensA = ingredientTokens(a);
  const tokensB = ingredientTokens(b);
  if (tokensA.length === 0 || tokensB.length === 0) return false;
  if (tokensA.join(' ') === tokensB.join(' ')) return true;

  const [small, big] = tokensA.length <= tokensB.length ? [tokensA, tokensB] : [tokensB, tokensA];
  return small.every((token) => big.includes(token));
};

/**
 * True when every token of `term` appears inside `text` after tokenization.
 */
export const containsTokens = (text?: string | null, term?: string | null): boolean => {
  const termTokens = ingredientTokens(String(term ?? ''));
  if (termTokens.length === 0) return false;
  const textTokens = ingredientTokens(String(text ?? ''));
  return termTokens.every((token) => textTokens.includes(token));
};

/**
 * True when `text` mentions any of the `terms`, checking exclusion groups
 * first (so "dairy" blocks "milk", "cheese", etc.) and falling back to direct
 * token matching otherwise.
 */
export const textMentionsAny = (text?: string | null, terms: string[] = []): boolean => {
  if (!text) return false;

  return terms.some((term) => {
    const key = ingredientTokens(term).join(' ');
    const group = EXCLUSION_GROUPS[key];
    if (group && group.some((grouped) => containsTokens(text, grouped))) return true;
    return containsTokens(text, term);
  });
};

/**
 * True when `name` is a staple every kitchen is assumed to have
 * (salt, oil, pepper, flour, sugar, etc.). Single-word staples must match
 * exactly so "pepper" does not swallow "bell pepper".
 */
export const isPantryStaple = (name: string): boolean => {
  const tokens = ingredientTokens(name);
  if (tokens.length === 0) return false;

  return PANTRY_STAPLES.some((staple) => {
    const stapleTokens = ingredientTokens(staple);
    if (stapleTokens.length === 0) return false;
    if (stapleTokens.length === 1) return tokens.length === 1 && tokens[0] === stapleTokens[0];
    return stapleTokens.every((token) => tokens.includes(token));
  });
};

/**
 * True when the ingredient is available in the user's pantry (or was typed
 * as already owned). Staples always count as available.
 */
export const isInPantry = (
  name: string,
  pantryNames: string[] = [],
  ownedNames: string[] = [],
): boolean => {
  if (isPantryStaple(name)) return true;
  const pool = [...pantryNames, ...ownedNames];
  return pool.some((candidate) => namesMatch(name, candidate));
};

/**
 * True when the ingredient is on the user's exclusion list (allergens or
 * manually excluded ingredients).
 */
export const isExcluded = (name: string, excludedTerms: string[] = []): boolean => {
  const terms = (excludedTerms || []).map((term) => String(term ?? '').trim()).filter(Boolean);

  return terms.some((term) => {
    const key = ingredientTokens(term).join(' ');
    const group = EXCLUSION_GROUPS[key];
    if (group) return group.some((grouped) => namesMatch(name, grouped));
    return namesMatch(name, term);
  });
};

export interface MatchResult {
  have: number;
  total: number;
  percent: number;
}

/**
 * Calculates how many of a recipe's ingredients are already in the pantry.
 */
export const computeMatch = (
  recipeIngredients: { name: string }[],
  pantryNames: string[],
  ownedNames: string[] = [],
): MatchResult => {
  const total = recipeIngredients?.length ?? 0;
  const have = (recipeIngredients || []).filter((ingredient) =>
    isInPantry(ingredient?.name ?? '', pantryNames, ownedNames),
  ).length;

  return { have, total, percent: total > 0 ? Math.round((have / total) * 100) : 0 };
};

export interface PantryProduct {
  name?: string;
  aliases?: string[];
}

export interface PantryEntry {
  product?: PantryProduct;
  name?: string;
  aliases?: string[];
}

/**
 * Flattens a `/pantry` API response into a list of product names plus their
 * aliases, so matching also works for alternative names stored in products.
 */
export const collectPantryNames = (pantryItems: PantryEntry[] | undefined | null): string[] => {
  const names = new Set<string>();

  for (const item of pantryItems || []) {
    const product = item?.product ?? item;
    if (!product?.name) continue;
    names.add(String(product.name));
    if (Array.isArray(product.aliases)) {
      for (const alias of product.aliases) {
        if (typeof alias === 'string' && alias.trim()) names.add(alias.trim());
      }
    }
  }

  return Array.from(names);
};

/**
 * Preparation plus cooking time. Takes the larger of that sum and the stored
 * total, so a recipe is never shown as quicker than any of its numbers say.
 */
export const totalMinutes = (recipe: {
  prepTimeMinutes?: number | null;
  cookTimeMinutes?: number | null;
  totalTimeMinutes?: number | null;
}): number =>
  Math.max(
    recipe.totalTimeMinutes ?? 0,
    (recipe.prepTimeMinutes ?? 0) + (recipe.cookTimeMinutes ?? 0),
  );
