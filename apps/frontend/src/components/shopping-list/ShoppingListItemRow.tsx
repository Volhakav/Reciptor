import React from 'react';
import { Move, Trash2 } from 'lucide-react';
import type { ShoppingListItem } from './types';

interface ShoppingListItemRowProps {
  item: ShoppingListItem;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onMoveToPantry: (id: string) => void;
}

export const ShoppingListItemRow: React.FC<ShoppingListItemRowProps> = ({
  item,
  onToggle,
  onRemove,
  onMoveToPantry,
}) => (
  <li className="flex items-center justify-between gap-3 px-4 py-3">
    <div className="flex flex-1 items-center gap-3">
      <input
        type="checkbox"
        checked={item.checked}
        onChange={() => onToggle(item.id)}
        className="h-5 w-5 rounded accent-brand-500"
      />
      <div className="flex flex-col">
        <span
          className={`text-[13px] font-medium ${
            item.checked ? 'text-muted line-through' : 'text-ink'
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
        type="button"
        onClick={() => onMoveToPantry(item.id)}
        className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-brand-50 hover:text-brand-600"
        aria-label="Move to pantry"
        title="Add to my pantry"
      >
        <Move className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-berry-50 hover:text-berry-600"
        aria-label="Delete"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  </li>
);
