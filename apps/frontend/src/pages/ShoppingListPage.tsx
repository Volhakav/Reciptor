import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { getErrorMessage } from '../lib/errors';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { ShoppingListEmptyState } from '../components/shopping-list/ShoppingListEmptyState';
import { ShoppingListForm } from '../components/shopping-list/ShoppingListForm';
import { ShoppingListHeader } from '../components/shopping-list/ShoppingListHeader';
import { ShoppingListItems } from '../components/shopping-list/ShoppingListItems';
import type {
  NewShoppingListItem,
  ShoppingListItem,
  ShoppingListResponse,
} from '../components/shopping-list/types';

export const ShoppingListPage: React.FC = () => {
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  const fetchList = useCallback(async () => {
    try {
      const res = await api.get<ShoppingListResponse>('/shopping-list');
      setItems(res.data.items ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load shopping list.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<ShoppingListResponse>('/shopping-list')
      .then((res) => {
        if (active) setItems(res.data.items ?? []);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load shopping list.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const addItem = async (item: NewShoppingListItem) => {
    setAdding(true);
    try {
      await api.post('/shopping-list/items', item);
      await fetchList();
      return true;
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to add item.'));
      return false;
    } finally {
      setAdding(false);
    }
  };

  const toggleItem = async (id: string) => {
    try {
      await api.patch(`/shopping-list/items/${id}/toggle`);
      await fetchList();
    } catch {
      // ignore
    }
  };

  const removeItem = async (id: string) => {
    try {
      await api.delete(`/shopping-list/items/${id}`);
      await fetchList();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to remove item.'));
    }
  };

  const moveToPantry = async (id: string) => {
    try {
      await api.post(`/shopping-list/items/${id}/move-to-pantry`);
      await fetchList();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to move item to pantry.'));
    }
  };

  const clearList = async () => {
    if (!window.confirm('Clear the whole shopping list?')) return;
    try {
      await api.delete('/shopping-list');
      await fetchList();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to clear list.'));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const uncheckedCount = items.filter((item) => !item.checked).length;

  return (
    <div className="relative min-h-screen bg-canvas pb-14 text-ink">
      <div className="relative mx-auto max-w-2xl px-4 pt-8 sm:px-6 lg:px-8">
        <ShoppingListHeader
          totalItems={items.length}
          uncheckedCount={uncheckedCount}
          onClear={clearList}
        />

        {error && <ErrorBanner message={error} />}

        <ShoppingListForm adding={adding} onAdd={addItem} />

        <div className="mt-6">
          {items.length === 0 ? (
            <ShoppingListEmptyState />
          ) : (
            <ShoppingListItems
              items={items}
              onToggle={toggleItem}
              onRemove={removeItem}
              onMoveToPantry={moveToPantry}
            />
          )}
        </div>

        <p className="mt-4 text-[12px] text-muted">
          Uncheck items after shopping, remove unnecessary ones or clear the whole list.
        </p>
      </div>
    </div>
  );
};
