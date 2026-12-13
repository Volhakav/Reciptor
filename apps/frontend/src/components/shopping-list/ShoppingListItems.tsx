import React from 'react';
import { ShoppingListItemRow } from './ShoppingListItemRow';
import type { ShoppingListItem } from './types';

interface ShoppingListItemsProps {
  items: ShoppingListItem[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onMoveToPantry: (id: string) => void;
}

export const ShoppingListItems: React.FC<ShoppingListItemsProps> = ({
  items,
  onToggle,
  onRemove,
  onMoveToPantry,
}) => (
  <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
    {items.map((item) => (
      <ShoppingListItemRow
        key={item.id}
        item={item}
        onToggle={onToggle}
        onRemove={onRemove}
        onMoveToPantry={onMoveToPantry}
      />
    ))}
  </ul>
);
