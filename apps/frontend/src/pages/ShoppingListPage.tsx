import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { AlertCircle, Loader2, Move, Plus, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';

interface ShoppingListItem {
  id: string;
  productName: string;
  amount?: number | null;
  unit?: string | null;
  checked: boolean;
  addedAt: string;
}

export const ShoppingListPage: React.FC = () => {
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newUnit, setNewUnit] = useState('');

  const UNITS = ['g', 'kg', 'ml', 'l', 'pcs', 'cups', 'tbsp', 'tsp'];

  useEffect(() => {
    fetchList();
  }, []);

  const fetchList = async () => {
    try {
      setLoading(true);
      const res = await api.get('/shopping-list');
      setItems(
        (res.data.items || []).map((item: any) => ({
          id: item.id,
          productName: item.productName,
          amount: item.amount,
          unit: item.unit,
          checked: item.checked,
          addedAt: item.addedAt,
        })),
      );
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load shopping list.');
    } finally {
      setLoading(false);
    }
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    setAdding(true);
    try {
      await api.post('/shopping-list/items', {
        productName: newItem.trim(),
        amount: newAmount.trim() ? Number(newAmount) : undefined,
        unit: newUnit.trim() || undefined,
      });
      setNewItem('');
      setNewAmount('');
      setNewUnit('');
      await fetchList();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add item.');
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

  const updateItem = async (id: string, field: keyof ShoppingListItem, value: any) => {
    try {
      await api.patch(`/shopping-list/items/${id}`, { [field]: value });
      await fetchList();
    } catch {
      // ignore
    }
  };

  const removeItem = async (id: string) => {
    try {
      await api.delete(`/shopping-list/items/${id}`);
      await fetchList();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove item.');
    }
  };

  const moveToPantry = async (id: string) => {
    try {
      await api.post(`/shopping-list/items/${id}/move-to-pantry`);
      await fetchList();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to move item to pantry.');
    }
  };

  const clearList = async () => {
    if (!window.confirm('Czy na pewno wyczyścić całą listę zakupów?')) return;
    try {
      await api.delete('/shopping-list');
      await fetchList();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to clear list.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const uncheckedCount = items.filter((i) => !i.checked).length;

  return (
    <div className="relative min-h-screen bg-canvas text-ink pb-14">
      <div className="relative mx-auto max-w-2xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-sun-500 text-white shadow-glow">
              <ShoppingCartIcon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
                Shopping List
              </h1>
              <p className="mt-0.5 text-[13px] text-muted">
                {uncheckedCount} to buy · {items.length} total
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <Button variant="secondary" size="sm" onClick={clearList} className="text-[11px] px-3">
              Clear List
            </Button>
          )}
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-berry-500/25 bg-berry-50 p-3 text-[12.5px] font-medium text-berry-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Add item form */}
        <form onSubmit={addItem} className="mt-6 flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Product name…"
            className="flex-1 h-11 rounded-xl border border-line-strong bg-white pl-3.5 pr-8 text-sm text-ink placeholder:text-muted/55 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          />
          <input
            type="number"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder="Quantity"
            className="h-11 w-20 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          />
          <select
            value={newUnit}
            onChange={(e) => setNewUnit(e.target.value)}
            className="h-11 w-28 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          >
            <option value="">unit</option>
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <Button type="submit" loading={adding} size="sm">
            <Plus className="h-3 w-3" />
          </Button>
        </form>

        {/* List */}
        <div className="mt-6">
          {items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
                <ShoppingCartIcon className="h-8 w-8" />
              </span>
              <h2 className="mt-4 font-display text-xl text-ink">List is empty</h2>
              <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
                Add missing ingredients from a recipe or type them manually.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleItem(item.id)}
                      className="h-5 w-5 accent-brand-500 rounded"
                    />
                    <div className="flex flex-col">
                      <span
                        className={`text-[13px] font-medium ${
                          item.checked ? 'line-through text-muted' : 'text-ink'
                        }`}
                      >
                        {item.productName}
                      </span>
                      {item.amount != null && (
                        <span className="text-[11px] text-muted">
                          {item.amount} {item.unit || ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moveToPantry(item.id)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-brand-50 hover:text-brand-600"
                      aria-label="Move to pantry"
                      title="Add to my pantry"
                    >
                      <Move className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-berry-50 hover:text-berry-600"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-4 text-[12px] text-muted">
          Uncheck items after shopping, remove unnecessary ones or clear the whole list.
        </p>
      </div>
    </div>
  );
};

const ShoppingCartIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="8" cy="21" r="1" />
    <circle cx="19" cy="21" r="1" />
    <path d="M2.05 2.05h2l1.66 17.46c.12 1.16.99 2.02 2.16 1.12h15.82c1.16-.92 1.64-2.36 1.17-3.42l-3.7-8.48c-.47-1.07-1.6-1.73-2.73-1.73H5.2l-.7-3.78c-.14-.78-.77-1.33-1.6-1.33H2.05z" />
  </svg>
);
