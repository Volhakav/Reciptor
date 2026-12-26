import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const del = vi.fn();
vi.mock('../api/client', () => ({
  api: { get: (...a: unknown[]) => get(...a), delete: (...a: unknown[]) => del(...a) },
}));

import { FavoritesPage } from './FavoritesPage';

const saved = (id: string, title: string) => ({
  id: `saved-${id}`,
  recipe: {
    id,
    title,
    description: `${title} description`,
    calories: 400,
    proteins: 20,
    fats: 10,
    carbs: 30,
    prepTimeMinutes: 15,
    difficulty: 'easy',
    dietType: 'balanced',
    category: 'dinner',
    tags: ['quick'],
    ingredients: [{ name: 'egg', amount: 1, unit: 'pcs' }],
    instructions: [],
  },
});

const listResponse = (items: unknown[], extra: Record<string, unknown> = {}) => ({
  data: { data: items, total: items.length, totalPages: 1, availableTags: ['quick'], ...extra },
});

const renderPage = () =>
  render(
    <MemoryRouter>
      <FavoritesPage />
    </MemoryRouter>,
  );

describe('FavoritesPage: removing a saved recipe', () => {
  beforeEach(() => {
    get.mockReset();
    del.mockReset();
    window.scrollTo = vi.fn() as never;
    get.mockImplementation(async (url: string) =>
      url === '/pantry' ? { data: [] } : listResponse([]),
    );
  });

  const mockList = (...responses: unknown[]) => {
    const queue = [...responses];
    get.mockImplementation(async (url: string) => {
      if (url === '/pantry') return { data: [] };
      return queue.length > 1 ? queue.shift() : queue[0];
    });
  };

  it('lists saved recipes with a remove button on each', async () => {
    mockList(listResponse([saved('r1', 'Egg rice'), saved('r2', 'Tomato soup')]));
    renderPage();

    expect(await screen.findByText('Egg rice')).toBeInTheDocument();
    expect(screen.getByText('Tomato soup')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /remove .* from saved/i })).toHaveLength(2);
    expect(screen.getByText('2 recipes in your personal cookbook')).toBeInTheDocument();
  });

  it('asks for confirmation and does nothing when cancelled', async () => {
    mockList(listResponse([saved('r1', 'Egg rice')]));
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Remove Egg rice from saved' }),
    );

    const dialog = screen.getByRole('dialog', { name: 'Remove from saved?' });
    expect(dialog).toHaveTextContent('"Egg rice" will be removed');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(del).not.toHaveBeenCalled();
    expect(screen.getByText('Egg rice')).toBeInTheDocument();
  });

  it('deletes through the API and refreshes the list', async () => {
    mockList(
      listResponse([saved('r1', 'Egg rice'), saved('r2', 'Tomato soup')]),
      listResponse([saved('r2', 'Tomato soup')]),
    );
    del.mockResolvedValue({ data: { removed: true } });
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Remove Egg rice from saved' }),
    );
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove' }),
    );

    expect(del).toHaveBeenCalledWith('/recipes/r1/save');
    await waitFor(() => expect(screen.queryByText('Egg rice')).not.toBeInTheDocument());
    expect(screen.getByText('Tomato soup')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows an inline error (no browser alert) when deleting fails and keeps the recipe', async () => {
    mockList(listResponse([saved('r1', 'Egg rice')]));
    del.mockRejectedValue(new Error('Server is down'));
    const alert = vi.spyOn(window, 'alert').mockImplementation(() => {});
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Remove Egg rice from saved' }),
    );
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove' }),
    );

    expect(await screen.findByText('Server is down')).toBeInTheDocument();
    expect(screen.getByText('Egg rice')).toBeInTheDocument();
    expect(alert).not.toHaveBeenCalled();
  });

  it('steps back to the previous page after removing the last recipe of the last page', async () => {
    const pagesBeforeRemoval: Record<number, unknown> = {
      1: listResponse([saved('r1', 'First page recipe')], { total: 7, totalPages: 2 }),
      2: listResponse([saved('r7', 'Lonely recipe')], { total: 7, totalPages: 2 }),
    };
    let removed = false;
    get.mockImplementation(async (url: string, config?: { params?: { page?: number } }) => {
      if (url === '/pantry') return { data: [] };
      const page = config?.params?.page ?? 1;
      if (removed)
        return listResponse(page === 1 ? [saved('r1', 'First page recipe')] : [], {
          total: 6,
          totalPages: 1,
        });
      return pagesBeforeRemoval[page];
    });
    del.mockImplementation(async () => {
      removed = true;
      return { data: { removed: true } };
    });
    renderPage();

    await screen.findByText('First page recipe');
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    await screen.findByText('Lonely recipe');

    await userEvent.click(screen.getByRole('button', { name: 'Remove Lonely recipe from saved' }));
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove' }),
    );

    expect(await screen.findByText('First page recipe')).toBeInTheDocument();
    expect(screen.queryByText('Lonely recipe')).not.toBeInTheDocument();
    expect(get).toHaveBeenLastCalledWith(
      '/recipes/favorites',
      expect.objectContaining({ params: expect.objectContaining({ page: 1 }) }),
    );
  });
});
