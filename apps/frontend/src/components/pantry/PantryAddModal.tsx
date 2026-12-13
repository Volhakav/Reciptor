import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Field';
import { UNIT_OPTIONS } from '../../lib/units';
import type { PantryItemValues, Product } from './types';

interface PantryAddModalProps {
  product: Product;
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: PantryItemValues) => void;
}

export const PantryAddModal: React.FC<PantryAddModalProps> = ({
  product,
  saving,
  onClose,
  onSubmit,
}) => {
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState(product.defaultUnit || '');
  const [notes, setNotes] = useState('');

  const handleSubmit = () => {
    const parsedAmount = amount.trim() === '' ? undefined : Number(amount);
    onSubmit({
      amount: Number.isNaN(parsedAmount) ? undefined : parsedAmount,
      unit: unit.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-line bg-surface p-5 shadow-lift sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl text-ink">Add {product.name}</h3>
          <button
            type="button"
            onClick={onClose}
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
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 500"
          />
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold tracking-wide text-muted">
              Unit (optional)
            </span>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            >
              <option value="">—</option>
              {UNIT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. in the fridge"
          />
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={saving}>
            <Plus className="h-4 w-4" />
            Add to pantry
          </Button>
        </div>
      </div>
    </div>
  );
};
