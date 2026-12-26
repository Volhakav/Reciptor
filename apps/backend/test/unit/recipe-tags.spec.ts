import { describe, expect, it } from 'vitest';
import { difficultyRank, recipeTagList } from '../../src/recipes/recipe-tags';

describe('recipeTagList', () => {
  it('flattens the object form into one list', () => {
    expect(
      recipeTagList({
        diet: ['vegan', 'gluten_free'],
        time: 'under_30',
        difficulty: 'easy',
        cuisine: 'italian',
        occasion: 'weekend',
        season: 'summer',
      }),
    ).toEqual(['vegan', 'gluten_free', 'under_30', 'easy', 'italian', 'weekend', 'summer']);
  });

  it('accepts the plain array form', () => {
    expect(recipeTagList(['spicy', 'quick'])).toEqual(['spicy', 'quick']);
  });

  it('drops "all", empty and non-string values', () => {
    expect(recipeTagList({ season: 'all', time: '', diet: [] })).toEqual([]);
    expect(recipeTagList(['a', 1, null, 'all', 'b'])).toEqual(['a', 'b']);
  });

  it.each([null, undefined, 'text', 42])('returns [] for %s', (value) => {
    expect(recipeTagList(value)).toEqual([]);
  });
});

describe('difficultyRank', () => {
  it('orders easy < medium < hard < unknown', () => {
    const ranks = ['easy', 'medium', 'hard', null, 'weird'].map(difficultyRank);
    expect(ranks).toEqual([0, 1, 2, 3, 3]);
  });
});
