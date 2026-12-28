import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { UNIT_OPTIONS } from '../../lib/units';
import type { NewShoppingListItem } from './types';

interface ShoppingListFormProps {
  adding: boolean;
  onAdd: (item: NewShoppingListItem) => Promise<boolean>;
}

export const ShoppingListForm: React.FC<ShoppingListFormProps> = ({ adding, onAdd }) => {
  const [newItem, setNewItem] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newUnit, setNewUnit] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;

    const added = await onAdd({
      productName: newItem.trim(),
      amount: newAmount.trim() ? Number(newAmount) : undefined,
      unit: newUnit.trim() || undefined,
    });

    if (added) {
      setNewItem('');
      setNewAmount('');
      setNewUnit('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-wrap gap-2 sm:flex-nowrap">
      <input
        type="text"
        value={newItem}
        onChange={(e) => setNewItem(e.target.value)}
        placeholder="Product name…"
        className="h-11 min-w-0 basis-full rounded-xl sm:flex-1 sm:basis-0 border border-line-strong bg-white pl-3.5 pr-8 text-sm text-ink placeholder:text-muted/55 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
      />
      <input
        type="number"
        value={newAmount}
        onChange={(e) => setNewAmount(e.target.value)}
        placeholder="Quantity"
        className="h-11 w-20 min-w-0 flex-1 rounded-xl sm:flex-none border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
      />
      <select
        value={newUnit}
        onChange={(e) => setNewUnit(e.target.value)}
        className="h-11 w-28 rounded-xl border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
      >
        <option value="">unit</option>
        {UNIT_OPTIONS.map((unit) => (
          <option key={unit} value={unit}>
            {unit}
          </option>
        ))}
      </select>
      <Button type="submit" loading={adding} size="sm">
        <Plus className="h-3 w-3" />
      </Button>
    </form>
  );
};
