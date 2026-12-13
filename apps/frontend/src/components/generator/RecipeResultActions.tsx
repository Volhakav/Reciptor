import React from 'react';
import { AlertCircle, Check, Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';
import type { AddNotice } from './types';

interface RecipeResultActionsProps {
  hasIngredients: boolean;
  notice: AddNotice | null;
  onAddMissingToShoppingList: () => void;
}

export const RecipeResultActions: React.FC<RecipeResultActionsProps> = ({
  hasIngredients,
  notice,
  onAddMissingToShoppingList,
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <Button
      size="md"
      variant="soft"
      onClick={onAddMissingToShoppingList}
      disabled={!hasIngredients}
    >
      <Plus className="h-4 w-4" />
      Add missing to shopping list
    </Button>

    {notice && (
      <div
        className={cn(
          'flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-medium ring-1',
          notice.tone === 'success' && 'bg-leaf-50 text-leaf-700 ring-leaf-200',
          notice.tone === 'info' && 'bg-canvas text-muted ring-line',
          notice.tone === 'error' && 'bg-berry-50 text-berry-600 ring-berry-500/25',
        )}
      >
        {notice.tone === 'error' ? (
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <Check className="h-3.5 w-3.5 shrink-0" />
        )}
        {notice.text}
      </div>
    )}
  </div>
);
