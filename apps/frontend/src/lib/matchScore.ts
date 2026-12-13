/**
 * One shared ingredient-matching implementation for the whole app.
 * The pantry score, the "buy/have" badges and "add missing to shopping list"
 * must always agree, so they all go through the helpers below.
 */

const PANTRY_STAPLES = [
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

const FILLER_WORDS = new Set([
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

const INGREDIENT_ALIASES: Record<string, string> = {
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

const EXCLUSION_GROUPS: Record<string, string[]> = {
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

const singularize = (word: string): string => {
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

/** Normalises any ingredient/product name into comparable tokens. */
export const ingredientTokens = (value: string): string[] => {
  const cleaned = String(value ?? '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return [];

  const source = INGREDIENT_ALIASES[cleaned] ?? cleaned;
  return source
    .split(' ')
    .map((token) => singularize(token))
    .filter((token) => token.length > 0 && !FILLER_WORDS.has(token));
};

const isTokenSubset = (small: string[], big: string[]): boolean =>
  small.length > 0 && small.every((token) => big.includes(token));

/**
 * True when two names describe the same ingredient, e.g.
 * "tomatoes" / "Tomato", "chicken" / "chicken breast", "oil" / "olive oil".
 * It is token based, so "egg" will NOT match "eggplant".
 */
export const namesMatch = (a: string, b: string): boolean => {
  const tokensA = ingredientTokens(a);
  const tokensB = ingredientTokens(b);
  if (tokensA.length === 0 || tokensB.length === 0) return false;
  if (tokensA.join(' ') === tokensB.join(' ')) return true;

  const [small, big] = tokensA.length <= tokensB.length ? [tokensA, tokensB] : [tokensB, tokensA];
  return isTokenSubset(small, big);
};

/** Staples every kitchen is assumed to have (salt, oil, pepper...). */
export const isPantryStaple = (name: string): boolean => {
  const tokens = ingredientTokens(name);
  if (tokens.length === 0) return false;

  return PANTRY_STAPLES.some((staple) => {
    const stapleTokens = ingredientTokens(staple);
    if (stapleTokens.length === 0) return false;
    // Single-word staples must match exactly ("pepper" must not swallow "bell pepper").
    if (stapleTokens.length === 1) return tokens.length === 1 && tokens[0] === stapleTokens[0];
    return stapleTokens.every((token) => tokens.includes(token));
  });
};

/** True when the ingredient is available in the pantry (or was typed as owned). */
export const isInPantry = (
  name: string,
  pantryNames: string[] = [],
  ownedNames: string[] = [],
): boolean => {
  if (isPantryStaple(name)) return true;
  const pool = [...pantryNames, ...ownedNames];
  return pool.some((candidate) => namesMatch(name, candidate));
};

/** True when the ingredient is on the user's exclusion list. */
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

/**
 * Flattens the `/pantry` response into names + aliases so that matching also
 * works for alternative names stored in the products table.
 */
export interface PantryProduct {
  name?: string;
  aliases?: string[];
}

export interface PantryEntry {
  product?: PantryProduct;
  name?: string;
  aliases?: string[];
}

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
