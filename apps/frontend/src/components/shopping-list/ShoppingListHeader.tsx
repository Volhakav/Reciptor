import React from 'react';
import { Button } from '../ui/Button';
import { PageHeader } from '../ui/PageHeader';
import { ShoppingCartIcon } from './ShoppingCartIcon';

interface ShoppingListHeaderProps {
  totalItems: number;
  uncheckedCount: number;
  onClear: () => void;
}

export const ShoppingListHeader: React.FC<ShoppingListHeaderProps> = ({
  totalItems,
  uncheckedCount,
  onClear,
}) => (
  <PageHeader
    compact
    icon={<ShoppingCartIcon className="h-5 w-5" />}
    title="Shopping List"
    subtitle={`${uncheckedCount} to buy · ${totalItems} total`}
    actions={
      totalItems > 0 ? (
        <Button variant="secondary" size="sm" onClick={onClear} className="px-3 text-[11px]">
          Clear List
        </Button>
      ) : undefined
    }
  />
);
