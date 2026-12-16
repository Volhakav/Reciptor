import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { getErrorMessage } from '../lib/errors';

export type RecipeListFilters = Record<string, string | number | string[] | undefined>;

interface Result<T> {
  key: string;
  items: T[];
  total: number;
  totalPages: number;
  availableTags: string[];
  error: string;
}

/** Turns filter values into query params; arrays are sent comma-separated. */
const toParams = (filters: RecipeListFilters) =>
  Object.fromEntries(
    Object.entries(filters)
      .map(([key, value]) => [key, Array.isArray(value) ? value.join(',') : value] as const)
      .filter(([, value]) => value !== undefined && value !== '' && value !== 0),
  );

/**
 * Server-side paginated + filtered recipe list. `loading` is derived from the
 * request key, so a page / filter change shows the skeleton immediately without
 * setting state inside the effect, and stale responses are ignored.
 */
export function useRecipeList<T>(
  endpoint: string,
  page: number,
  limit: number,
  filters: RecipeListFilters,
) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  const filterKey = JSON.stringify(filters);
  const requestKey = `${endpoint}|${page}|${limit}|${filterKey}|${reloadKey}`;

  useEffect(() => {
    let active = true;
    api
      .get(endpoint, { params: { page, limit, ...toParams(JSON.parse(filterKey)) } })
      .then((res) => {
        if (!active) return;
        setResult({
          key: requestKey,
          items: res.data.data ?? [],
          total: res.data.total ?? 0,
          totalPages: res.data.totalPages ?? 1,
          availableTags: res.data.availableTags ?? [],
          error: '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setResult({
          key: requestKey,
          items: [],
          total: 0,
          totalPages: 1,
          availableTags: [],
          error: getErrorMessage(err, 'Failed to load recipes.'),
        });
      });
    return () => {
      active = false;
    };
  }, [endpoint, page, limit, filterKey, requestKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const loading = result?.key !== requestKey;

  return {
    items: result?.items ?? [],
    total: result?.total ?? 0,
    totalPages: result?.totalPages ?? 1,
    availableTags: result?.availableTags ?? [],
    error: result?.error ?? '',
    loading,
    reload,
  };
}
