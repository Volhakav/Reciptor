import React from 'react';
import { PantryItemRow } from './PantryItemRow';
import { groupPantryItems, pantryCategoryLabel } from './pantryUtils';
import type { PantryItem } from './types';

interface PantryListProps {
  items: PantryItem[];
  onSave: (id: string, amount: string, unit: string) => Promise<boolean>;
  onDelete: (id: string) => void;
}

export const PantryList: React.FC<PantryListProps> = ({ items, onSave, onDelete }) => {
  const grouped = groupPantryItems(items);

  return (
    <div className="space-y-5">
      {Object.entries(grouped).map(([category, categoryItems]) => (
        <div key={category}>
          <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">
            {pantryCategoryLabel(category)}
          </h3>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {categoryItems.map((item) => (
              <PantryItemRow key={item.id} item={item} onSave={onSave} onDelete={onDelete} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
