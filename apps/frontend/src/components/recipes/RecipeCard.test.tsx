import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { RecipeCardData } from '../../lib/recipeTypes';
import { RecipeCard } from './RecipeCard';

const recipe: RecipeCardData = {
  id: 'r1',
  title: 'Egg fried rice',
  description: 'Quick dinner',
  calories: 450,
  proteins: 30,
  fats: 12,
  carbs: 40,
  prepTimeMinutes: 20,
  difficulty: 'easy',
  dietType: 'balanced',
  category: 'dinner',
  tags: { diet: ['vegetarian'], time: 'under_30' },
};

describe('RecipeCard', () => {
  it('shows the recipe data and at most three tags', () => {
    render(<RecipeCard recipe={{ ...recipe, tags: ['a', 'b', 'c', 'd'] }} onOpen={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Egg fried rice' })).toBeInTheDocument();
    expect(screen.getByText('450')).toBeInTheDocument();
    expect(screen.getByText('20 min')).toBeInTheDocument();
    expect(screen.getByText('#c')).toBeInTheDocument();
    expect(screen.queryByText('#d')).not.toBeInTheDocument();
  });

  it('opens the recipe when the card is clicked', async () => {
    const onOpen = vi.fn();
    render(<RecipeCard recipe={recipe} onOpen={onOpen} />);
    await userEvent.click(screen.getByRole('heading', { name: 'Egg fried rice' }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('shows the pantry match only when there are ingredients to compare', () => {
    const { rerender } = render(
      <RecipeCard recipe={recipe} onOpen={vi.fn()} match={{ have: 3, total: 4, percent: 75 }} />,
    );
    expect(screen.getByText('3/4 (75%)')).toBeInTheDocument();

    rerender(
      <RecipeCard recipe={recipe} onOpen={vi.fn()} match={{ have: 0, total: 0, percent: 0 }} />,
    );
    expect(screen.queryByText(/Pantry match/)).not.toBeInTheDocument();
  });

  it('has no remove button unless onRemove is provided', () => {
    render(<RecipeCard recipe={recipe} onOpen={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument();
  });

  it('remove button calls onRemove WITHOUT opening the recipe', async () => {
    const onOpen = vi.fn();
    const onRemove = vi.fn();
    render(<RecipeCard recipe={recipe} onOpen={onOpen} onRemove={onRemove} />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove Egg fried rice from saved' }));

    expect(onRemove).toHaveBeenCalledOnce();
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('disables the remove button while removing', () => {
    render(<RecipeCard recipe={recipe} onOpen={vi.fn()} onRemove={vi.fn()} removing />);
    expect(screen.getByRole('button', { name: /remove/i })).toBeDisabled();
  });
});
