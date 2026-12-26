import { describe, expect, it } from 'vitest';
import { recipeTagList } from './recipeTypes';

describe('recipeTagList', () => {
  it('flattens the object form in a stable order', () => {
    expect(
      recipeTagList({
        diet: ['vegan', 'gluten_free'],
        time: 'under_30',
        difficulty: 'easy',
        cuisine: 'thai',
      }),
    ).toEqual(['vegan', 'gluten_free', 'under_30', 'easy', 'thai']);
  });

  it('passes a plain array through', () => {
    expect(recipeTagList(['spicy', 'quick'])).toEqual(['spicy', 'quick']);
  });

  it('removes "all" and empty values', () => {
    expect(recipeTagList({ season: 'all', occasion: '', diet: [] })).toEqual([]);
  });

  it('handles missing tags', () => {
    expect(recipeTagList(undefined)).toEqual([]);
    expect(recipeTagList(null)).toEqual([]);
  });
});
