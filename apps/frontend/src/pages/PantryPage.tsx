import React, { useCallback, useEffect, useState } from 'react';
import { ChefHat } from 'lucide-react';
import { api } from '../api/client';
import { getErrorMessage } from '../lib/errors';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { PantryAddModal } from '../components/pantry/PantryAddModal';
import { PantryEmptyState } from '../components/pantry/PantryEmptyState';
import { PantryList } from '../components/pantry/PantryList';
import { PantrySearch } from '../components/pantry/PantrySearch';
import type { PantryItem, PantryItemValues, Product } from '../components/pantry/types';

export const PantryPage: React.FC = () => {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);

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

  const handleAdd = async (values: PantryItemValues) => {
    if (!selectedProduct) return;
    setAdding(true);
    try {
      await api.post('/pantry', {
        productId: selectedProduct.id,
        amount: values.amount,
        unit: values.unit,
        notes: values.notes,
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
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to delete item.'));
    }
  };

  const handleSaveEdit = async (id: string, amountValue: string, unitValue: string) => {
    try {
      const amount = amountValue.trim() === '' ? undefined : Number(amountValue);
      await api.patch(`/pantry/${id}`, {
        amount: Number.isNaN(amount) ? undefined : amount,
        unit: unitValue.trim() || undefined,
      });
      await fetchItems();
      return true;
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to update item.'));
      return false;
    }
  };

  const handleCreateProduct = async (name: string) => {
    if (name.length < 2) return;
    try {
      const res = await api.post('/products', { name });
      setSelectedProduct(res.data);
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to create product.'));
    }
  };

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-50/70 to-transparent" />

      <div className="relative mx-auto max-w-4xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        <PageHeader
          icon={<ChefHat className="h-5.5 w-5.5" />}
          title="My pantry"
          subtitle={
            items.length > 0
              ? `${items.length} product${items.length === 1 ? '' : 's'} in your pantry`
              : 'Your personal kitchen inventory'
          }
        />

        {error && <ErrorBanner message={error} />}

        <div className="mt-6 rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted">
            Add a product
          </p>
          <PantrySearch
            onSelectProduct={setSelectedProduct}
            onCreateProduct={handleCreateProduct}
          />
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((index) => (
                <div key={index} className="h-16 animate-pulse rounded-2xl bg-canvas-2" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <PantryEmptyState />
          ) : (
            <PantryList items={items} onSave={handleSaveEdit} onDelete={handleDelete} />
          )}
        </div>
      </div>

      {selectedProduct && (
        <PantryAddModal
          product={selectedProduct}
          saving={adding}
          onClose={() => setSelectedProduct(null)}
          onSubmit={handleAdd}
        />
      )}
    </div>
  );
};
