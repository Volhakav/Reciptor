import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { UNIT_OPTIONS } from '../../lib/units';
import type { PantryItem } from './types';

interface PantryItemRowProps {
  item: PantryItem;
  onSave: (id: string, amount: string, unit: string) => Promise<boolean>;
  onDelete: (id: string) => void;
}

export const PantryItemRow: React.FC<PantryItemRowProps> = ({ item, onSave, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState(item.amount == null ? '' : String(item.amount));
  const [unit, setUnit] = useState(item.unit || '');
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setAmount(item.amount == null ? '' : String(item.amount));
    setUnit(item.unit || '');
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const saved = await onSave(item.id, amount, unit);
    setSaving(false);
    if (saved) setEditing(false);
  };

  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-ink">{item.product.name}</p>
        {editing ? (
          <div className="mt-2 flex items-center gap-2">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="amount"
              className="h-8 w-20 rounded-lg border border-line-strong bg-white px-2 text-xs text-ink focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="h-8 rounded-lg border border-line-strong bg-white px-2 text-xs text-ink focus:border-brand-400 focus:outline-none"
            >
              <option value="">unit</option>
              {UNIT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <Button size="sm" onClick={handleSave} loading={saving}>
              Save
            </Button>
            <button
              type="button"
              onClick={() => setEditing(false)}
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
        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-canvas-2 hover:text-brand-600"
            aria-label="Edit"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-berry-50 hover:text-berry-600"
          aria-label="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
};
