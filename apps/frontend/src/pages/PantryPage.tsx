import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import { getErrorMessage } from '../lib/errors';
import { AlertCircle, ChefHat, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';

interface Product {
  id: string;
  name: string;
  category: string | null;
  defaultUnit: string | null;
  aliases: string[];
}

interface PantryItem {
  id: string;
  userId: string;
  productId: string;
  amount: number | null;
  unit: string | null;
  notes: string | null;
  product: Product;
}

const UNITS = ['g', 'kg', 'ml', 'l', 'pcs', 'cups', 'tbsp', 'tsp'];

export const PantryPage: React.FC = () => {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // search
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // add modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [addAmount, setAddAmount] = useState('');
  const [addUnit, setAddUnit] = useState('');
  const [addNotes, setAddNotes] = useState('');
  const [adding, setAdding] = useState(false);

  // edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const res = await api.get('/pantry');
      setItems(res.data || []);
      setError('');
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to load pantry.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/pantry')
      .then((res) => {
        if (!active) return;
        setItems(res.data || []);
        setError('');
      })
      .catch((err) => {
        console.error(err);
        if (active) setError(getErrorMessage(err, 'Failed to load pantry.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // debounced product search
  useEffect(() => {
    if (query.trim().length < 2) return;
    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get('/products', { params: { q: query.trim(), limit: 10 } });
        setSuggestions(res.data || []);
        setShowSuggestions(true);
      } catch (err) {
        console.error(err);
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [query]);

  const openAddModal = (product: Product) => {
    setSelectedProduct(product);
    setAddAmount('');
    setAddUnit(product.defaultUnit || '');
    setAddNotes('');
    setShowSuggestions(false);
    setQuery('');
  };

  const handleAdd = async () => {
    if (!selectedProduct) return;
    setAdding(true);
    try {
      const amount = addAmount.trim() === '' ? undefined : Number(addAmount);
      await api.post('/pantry', {
        productId: selectedProduct.id,
        amount: Number.isNaN(amount) ? undefined : amount,
        unit: addUnit.trim() || undefined,
        notes: addNotes.trim() || undefined,
      });
      await fetchItems();
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to add item.'));
    } finally {
      setSelectedProduct(null);
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/pantry/${id}`);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to delete item.'));
    }
  };

  const startEdit = (item: PantryItem) => {
    setEditingId(item.id);
    setEditAmount(item.amount == null ? '' : String(item.amount));
    setEditUnit(item.unit || '');
  };

  const saveEdit = async (id: string) => {
    setSavingEdit(true);
    try {
      const amount = editAmount.trim() === '' ? undefined : Number(editAmount);
      await api.patch(`/pantry/${id}`, {
        amount: Number.isNaN(amount) ? undefined : amount,
        unit: editUnit.trim() || undefined,
      });
      setEditingId(null);
      await fetchItems();
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to update item.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddCustom = async () => {
    const name = query.trim();
    if (name.length < 2) return;
    try {
      const res = await api.post('/products', { name });
      openAddModal(res.data);
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to create product.'));
    }
  };

  // group by category
  const grouped = items.reduce<Record<string, PantryItem[]>>((acc, item) => {
    const cat = item.product.category || 'other';
    (acc[cat] = acc[cat] || []).push(item);
    return acc;
  }, {});

  const categoryLabel = (cat: string) => {
    const map: Record<string, string> = {
      vegetables: 'Vegetables',
      fruits: 'Fruits',
      meat: 'Meat',
      fish: 'Fish',
      dairy: 'Dairy & eggs',
      grains: 'Grains & pasta',
      legumes: 'Legumes',
      pantry: 'Pantry staples',
      herbs: 'Herbs',
      spices: 'Spices',
      other: 'Other',
    };
    return map[cat] || cat;
  };

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-50/70 to-transparent" />

      <div className="relative mx-auto max-w-4xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-sun-500 text-white shadow-glow">
              <ChefHat className="h-5.5 w-5.5" />
            </span>
            <div>
              <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
                My pantry
              </h1>
              <p className="mt-0.5 text-[13px] text-muted">
                {items.length > 0
                  ? `${items.length} product${items.length === 1 ? '' : 's'} in your pantry`
                  : 'Your personal kitchen inventory'}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-berry-500/25 bg-berry-50 p-3 text-[12.5px] font-medium text-berry-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Add product */}
        <div className="mt-6 rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted">
            Add a product
          </p>
          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    const value = e.target.value;
                    setQuery(value);
                    if (value.trim().length < 2) {
                      setSuggestions([]);
                      setSearching(false);
                    }
                  }}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  placeholder="Search products (e.g. tomato, chicken)…"
                  className="h-11 w-full rounded-xl border border-line-strong bg-white pl-10 pr-3.5 text-sm text-ink placeholder:text-muted/55 transition-all focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                />
              </div>
              {searching && <Loader2 className="h-4 w-4 animate-spin text-muted" />}
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute z-10 mt-1.5 max-h-60 w-full overflow-y-auto rounded-2xl border border-line bg-surface shadow-lift">
                {suggestions.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => openAddModal(p)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-[13px] transition-colors hover:bg-canvas"
                    >
                      <span className="font-medium text-ink">{p.name}</span>
                      {p.category && (
                        <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted">
                          {p.category}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {showSuggestions &&
              suggestions.length === 0 &&
              query.trim().length >= 2 &&
              !searching && (
                <div className="absolute z-10 mt-1.5 w-full rounded-2xl border border-line bg-surface p-3 shadow-lift">
                  <p className="text-[12px] text-muted">
                    No products found.{' '}
                    <button
                      type="button"
                      onClick={handleAddCustom}
                      className="font-semibold text-brand-600 hover:text-brand-700"
                    >
                      Add "{query.trim()}" as a new product
                    </button>
                  </p>
                </div>
              )}
          </div>
        </div>

        {/* List */}
        <div className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-canvas-2" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
                <ChefHat className="h-8 w-8" />
              </span>
              <h2 className="mt-4 font-display text-xl text-ink">Pantry is empty</h2>
              <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
                Search for a product above to add it to your pantry.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(grouped).map(([cat, catItems]) => (
                <div key={cat}>
                  <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">
                    {categoryLabel(cat)}
                  </h3>
                  <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
                    {catItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-ink">{item.product.name}</p>
                          {editingId === item.id ? (
                            <div className="mt-2 flex items-center gap-2">
                              <input
                                type="number"
                                value={editAmount}
                                onChange={(e) => setEditAmount(e.target.value)}
                                placeholder="amount"
                                className="h-8 w-20 rounded-lg border border-line-strong bg-white px-2 text-xs text-ink focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                              />
                              <select
                                value={editUnit}
                                onChange={(e) => setEditUnit(e.target.value)}
                                className="h-8 rounded-lg border border-line-strong bg-white px-2 text-xs text-ink focus:border-brand-400 focus:outline-none"
                              >
                                <option value="">unit</option>
                                {UNITS.map((u) => (
                                  <option key={u} value={u}>
                                    {u}
                                  </option>
                                ))}
                              </select>
                              <Button
                                size="sm"
                                onClick={() => saveEdit(item.id)}
                                loading={savingEdit}
                              >
                                Save
                              </Button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="text-[11px] font-semibold text-muted hover:text-ink"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            item.amount != null && (
                              <p className="text-[11.5px] text-muted">
                                {item.amount} {item.unit || ''}
                              </p>
                            )
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {editingId !== item.id && (
                            <button
                              onClick={() => startEdit(item)}
                              className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-canvas-2 hover:text-brand-600"
                              aria-label="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-berry-50 hover:text-berry-600"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl border border-line bg-surface p-5 shadow-lift sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl text-ink">Add {selectedProduct.name}</h3>
              <button
                onClick={() => setSelectedProduct(null)}
                className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-canvas-2 hover:text-ink"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <Input
                label="Amount (optional)"
                type="number"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                placeholder="e.g. 500"
              />
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold tracking-wide text-muted">
                  Unit (optional)
                </span>
                <select
                  value={addUnit}
                  onChange={(e) => setAddUnit(e.target.value)}
                  className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                >
                  <option value="">—</option>
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="Notes (optional)"
                value={addNotes}
                onChange={(e) => setAddNotes(e.target.value)}
                placeholder="e.g. in the fridge"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelectedProduct(null)}>
                Cancel
              </Button>
              <Button onClick={handleAdd} loading={adding}>
                <Plus className="h-4 w-4" />
                Add to pantry
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
