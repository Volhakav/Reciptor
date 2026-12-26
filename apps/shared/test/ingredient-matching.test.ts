import { describe, expect, it } from 'vitest';
import {
  collectPantryNames,
  computeMatch,
  containsTokens,
  ingredientTokens,
  isExcluded,
  isInPantry,
  isPantryStaple,
  namesMatch,
  normalizeIngredientName,
  singularize,
  textMentionsAny,
} from '../src/index';

describe('normalizeIngredientName', () => {
  it('lowercases, trims and strips punctuation and parentheses', () => {
    expect(normalizeIngredientName('  Tomato (fresh), Diced!  ')).toBe('tomato diced');
  });

  it('replaces & with "and" and collapses whitespace', () => {
    expect(normalizeIngredientName('salt&pepper   mix')).toBe('salt and pepper mix');
  });

  it('returns an empty string for nullish input', () => {
    expect(normalizeIngredientName(undefined as unknown as string)).toBe('');
  });
});

describe('singularize', () => {
  it.each([
    ['tomatoes', 'tomato'],
    ['berries', 'berry'],
    ['dishes', 'dish'],
    ['eggs', 'egg'],
    ['grass', 'grass'],
    ['rye', 'rye'],
  ])('%s -> %s', (input, expected) => {
    expect(singularize(input)).toBe(expected);
  });
});

describe('ingredientTokens', () => {
  it('drops filler words and singularizes', () => {
    expect(ingredientTokens('Fresh chopped Tomatoes')).toEqual(['tomato']);
  });

  it('resolves regional aliases to one canonical name', () => {
    expect(ingredientTokens('scallions')).toEqual(ingredientTokens('spring onion'));
    expect(ingredientTokens('aubergine')).toEqual(['eggplant']);
  });
});

describe('namesMatch', () => {
  it('matches singular and plural forms', () => {
    expect(namesMatch('tomatoes', 'Tomato')).toBe(true);
  });

  it('matches when one name is a subset of the other', () => {
    expect(namesMatch('chicken breast', 'chicken')).toBe(true);
  });

  it('does not let "egg" match "eggplant"', () => {
    expect(namesMatch('egg', 'eggplant')).toBe(false);
  });

  it('matches regional synonyms', () => {
    expect(namesMatch('cilantro', 'coriander')).toBe(true);
  });

  it('is false for empty input', () => {
    expect(namesMatch('', 'milk')).toBe(false);
  });
});

describe('containsTokens / textMentionsAny', () => {
  it('finds all tokens of a term in a text', () => {
    expect(containsTokens('Add the chopped red onion', 'red onion')).toBe(true);
    expect(containsTokens('Add the onion', 'red onion')).toBe(false);
  });

  it('expands exclusion groups (dairy blocks cheese)', () => {
    expect(textMentionsAny('grated cheese', ['dairy'])).toBe(true);
    expect(textMentionsAny('olive oil', ['dairy'])).toBe(false);
  });

  it('is false without text', () => {
    expect(textMentionsAny(null, ['dairy'])).toBe(false);
  });
});

describe('isPantryStaple', () => {
  it('treats salt and olive oil as staples', () => {
    expect(isPantryStaple('Salt')).toBe(true);
    expect(isPantryStaple('olive oil')).toBe(true);
  });

  it('does not let "pepper" swallow "bell pepper"', () => {
    expect(isPantryStaple('bell pepper')).toBe(false);
  });
});

describe('isInPantry', () => {
  it('counts staples as available without a pantry', () => {
    expect(isInPantry('salt', [])).toBe(true);
  });

  it('matches pantry products and owned names', () => {
    expect(isInPantry('chicken breast', ['Chicken'])).toBe(true);
    expect(isInPantry('rice', [], ['Rice'])).toBe(true);
    expect(isInPantry('rice', ['pasta'])).toBe(false);
  });
});

describe('isExcluded', () => {
  it('expands allergen groups', () => {
    expect(isExcluded('mozzarella', ['dairy'])).toBe(true);
    expect(isExcluded('wheat flour', ['gluten'])).toBe(true);
    expect(isExcluded('tofu', ['soy'])).toBe(true);
  });

  it('matches custom terms by tokens', () => {
    expect(isExcluded('Cilantro', ['coriander'])).toBe(true);
    expect(isExcluded('tomato', ['coriander'])).toBe(false);
  });

  it('known limitation: aliases only apply to a whole name, not to longer phrases', () => {
    // "cilantro" is an alias of "coriander", but "cilantro leaves" is not resolved.
    expect(isExcluded('Cilantro leaves', ['coriander'])).toBe(false);
  });

  it('ignores blank terms', () => {
    expect(isExcluded('milk', ['', '  '])).toBe(false);
  });
});

describe('computeMatch', () => {
  const recipe = [{ name: 'chicken breast' }, { name: 'rice' }, { name: 'salt' }, { name: 'lime' }];

  it('counts have/total and rounds the percent', () => {
    expect(computeMatch(recipe, ['chicken', 'rice'])).toEqual({ have: 3, total: 4, percent: 75 });
  });

  it('returns 0% for an empty recipe', () => {
    expect(computeMatch([], ['rice'])).toEqual({ have: 0, total: 0, percent: 0 });
  });

  it('uses owned names as an extra pool', () => {
    expect(computeMatch([{ name: 'lime' }], [], ['lime']).percent).toBe(100);
  });
});

describe('collectPantryNames', () => {
  it('flattens products and aliases without duplicates', () => {
    const names = collectPantryNames([
      { product: { name: 'Spring onion', aliases: ['scallion', ' green onion ', 'scallion'] } },
      { product: { name: 'Milk' } },
      { name: 'Rice' },
      { product: {} },
    ]);
    expect(names.sort()).toEqual(
      ['Milk', 'Rice', 'Spring onion', 'green onion', 'scallion'].sort(),
    );
  });

  it('handles empty input', () => {
    expect(collectPantryNames(null)).toEqual([]);
    expect(collectPantryNames(undefined)).toEqual([]);
  });
});
