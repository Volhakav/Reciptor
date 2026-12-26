import { describe, expect, it } from 'vitest';
import { collectPantryNames, computeMatch } from './matchScore';

// The frontend uses the same matching code as the backend (@reciptor/shared).
describe('pantry match score (shared with the backend)', () => {
  it('computes have/total/percent from pantry API data', () => {
    const pantry = collectPantryNames([
      { product: { name: 'Chicken', aliases: [] } },
      { product: { name: 'Spring onion', aliases: ['scallion'] } },
    ]);
    const recipe = [
      { name: 'chicken breast' },
      { name: 'scallions' },
      { name: 'rice' },
      { name: 'salt' },
    ];

    expect(computeMatch(recipe, pantry)).toEqual({ have: 3, total: 4, percent: 75 });
  });

  it('does not confuse egg with eggplant', () => {
    expect(computeMatch([{ name: 'egg' }], ['eggplant']).have).toBe(0);
  });
});
