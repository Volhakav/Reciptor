import { describe, expect, it } from 'vitest';
import { scaleAmount } from './servings';

describe('scaleAmount', () => {
  it('keeps the amount when servings are unchanged', () => {
    expect(scaleAmount(200, 2, 2)).toBe(200);
  });

  it('scales up and down proportionally', () => {
    expect(scaleAmount(200, 4, 2)).toBe(400);
    expect(scaleAmount(200, 1, 2)).toBe(100);
    expect(scaleAmount(150, 3, 2)).toBe(225);
  });

  it('rounds to one decimal place', () => {
    expect(scaleAmount(100, 1, 3)).toBe(33.3);
    expect(scaleAmount(1, 5, 3)).toBe(1.7);
  });

  it('never goes below 0.5', () => {
    expect(scaleAmount(1, 1, 8)).toBe(0.5);
    expect(scaleAmount(0, 2, 2)).toBe(0.5);
  });

  it('treats a missing/zero base as one serving instead of dividing by zero', () => {
    expect(scaleAmount(100, 2, 0)).toBe(200);
  });
});
