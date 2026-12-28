import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RecipePantryIngredients } from './RecipePantryIngredients';

describe('RecipePantryIngredients', () => {
  it('marks "buy" only on ingredients the user neither typed in nor has in the pantry', () => {
    render(
      <RecipePantryIngredients
        ingredients={[
          { name: 'Chicken breast', amount: 200, unit: 'g', inPantry: true },
          { name: 'Rice', amount: 100, unit: 'g', inPantry: false },
          { name: 'Feta', amount: 50, unit: 'g', inPantry: false },
        ]}
        pantryNames={['rice']}
      />,
    );

    const rows = screen.getAllByRole('listitem').map((row) => row.textContent);
    expect(rows[0]).not.toContain('buy');
    expect(rows[1]).not.toContain('buy');
    expect(rows[2]).toContain('buy');
    expect(screen.getByText('1/3 (33%)')).toBeInTheDocument();
  });
});
