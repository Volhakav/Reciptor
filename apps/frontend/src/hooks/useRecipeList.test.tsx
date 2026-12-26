import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
vi.mock('../api/client', () => ({ api: { get: (...args: unknown[]) => get(...args) } }));

import { useRecipeList } from './useRecipeList';

const response = (data: unknown[], extra: Record<string, unknown> = {}) => ({
  data: { data, total: data.length, totalPages: 1, availableTags: ['vegan'], ...extra },
});

describe('useRecipeList', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('starts in the loading state and then exposes the server data', async () => {
    get.mockResolvedValue(response([{ id: 'a' }, { id: 'b' }], { total: 14, totalPages: 2 }));
    const { result } = renderHook(() =>
      useRecipeList<{ id: string }>('/recipes/history', 1, 9, {}),
    );

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.items).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(result.current.total).toBe(14);
    expect(result.current.totalPages).toBe(2);
    expect(result.current.availableTags).toEqual(['vegan']);
    expect(result.current.error).toBe('');
  });

  it('sends page, limit and filters; arrays are comma-separated; empty values are dropped', async () => {
    get.mockResolvedValue(response([]));
    const filters = {
      category: 'soup',
      tags: ['vegan', 'quick'],
      difficulty: [],
      maxTime: '',
      minMatch: 0,
      sortBy: 'name',
    };
    renderHook(() => useRecipeList('/recipes/history', 2, 9, filters));

    await waitFor(() => expect(get).toHaveBeenCalled());
    expect(get).toHaveBeenCalledWith('/recipes/history', {
      params: { page: 2, limit: 9, category: 'soup', tags: 'vegan,quick', sortBy: 'name' },
    });
  });

  it('shows the loading state again and refetches when the page changes', async () => {
    get.mockResolvedValue(response([{ id: 'a' }]));
    const { result, rerender } = renderHook(
      ({ page }) => useRecipeList('/recipes/history', page, 9, {}),
      {
        initialProps: { page: 1 },
      },
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    rerender({ page: 2 });
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(get).toHaveBeenCalledTimes(2);
    expect(get.mock.calls[1][1].params.page).toBe(2);
  });

  it('ignores a slow response that arrives after the request changed', async () => {
    let resolveFirst!: (value: unknown) => void;
    get.mockImplementationOnce(() => new Promise((resolve) => (resolveFirst = resolve)));
    get.mockResolvedValueOnce(response([{ id: 'page-2' }]));

    const { result, rerender } = renderHook(
      ({ page }) => useRecipeList<{ id: string }>('/recipes/history', page, 9, {}),
      {
        initialProps: { page: 1 },
      },
    );
    rerender({ page: 2 });
    await waitFor(() => expect(result.current.items).toEqual([{ id: 'page-2' }]));

    await act(async () => resolveFirst(response([{ id: 'page-1-late' }])));
    expect(result.current.items).toEqual([{ id: 'page-2' }]);
  });

  it('reports a readable error and empty data when the request fails', async () => {
    get.mockRejectedValue(new Error('Network down'));
    const { result } = renderHook(() => useRecipeList('/recipes/history', 1, 9, {}));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Network down');
    expect(result.current.items).toEqual([]);
  });

  it('reload() fetches the same request again', async () => {
    get.mockResolvedValueOnce(response([{ id: 'a' }])).mockResolvedValueOnce(response([]));
    const { result } = renderHook(() =>
      useRecipeList<{ id: string }>('/recipes/favorites', 1, 6, {}),
    );
    await waitFor(() => expect(result.current.items).toHaveLength(1));

    act(() => result.current.reload());

    await waitFor(() => expect(result.current.items).toHaveLength(0));
    expect(get).toHaveBeenCalledTimes(2);
  });
});
