import React from 'react';
import { ShoppingCart, X } from 'lucide-react';
import { Button } from '../ui/Button';
import type { GeneratedRecipe } from './types';

interface ShoppingListModalProps {
  recipe: GeneratedRecipe;
  checked: Set<number>;
  copied: boolean;
  onToggle: (index: number) => void;
  onClose: () => void;
  onCopy: () => void;
}

export const ShoppingListModal: React.FC<ShoppingListModalProps> = ({
  recipe,
  checked,
  copied,
  onToggle,
  onClose,
  onCopy,
}) => {
  const toBuyCount = recipe.ingredients.filter((_, index) => checked.has(index)).length;
  const pantryCount = recipe.ingredients.length - toBuyCount;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl border border-line bg-surface p-5 shadow-lift sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl text-ink">Shopping list</h3>
            <p className="text-[12px] text-muted">
              {toBuyCount} to buy · {pantryCount} in pantry
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-canvas-2 hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-600">
              To buy
            </p>
            {toBuyCount === 0 ? (
              <p className="rounded-xl bg-canvas p-3 text-[12px] text-muted">
                Nothing to buy — you have everything.
              </p>
            ) : (
              <ul className="divide-y divide-line rounded-2xl border border-line bg-canvas/60 px-4">
                {recipe.ingredients.map((ingredient, index) =>
                  checked.has(index) ? (
                    <li
                      key={index}
                      className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
                    >
                      <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
                        <input
                          type="checkbox"
                          checked
                          onChange={() => onToggle(index)}
                          className="h-4 w-4 accent-brand-500"
                        />
                        {ingredient.name}
                      </label>
                      <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11.5px] font-bold text-brand-700 ring-1 ring-brand-200">
                        {ingredient.amount} {ingredient.unit}
                      </span>
                    </li>
                  ) : null,
                )}
              </ul>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-leaf-600">
              In pantry
            </p>
            {pantryCount === 0 ? (
              <p className="rounded-xl bg-canvas p-3 text-[12px] text-muted">
                Nothing marked as owned.
              </p>
            ) : (
              <ul className="divide-y divide-line rounded-2xl border border-line bg-canvas/60 px-4">
                {recipe.ingredients.map((ingredient, index) =>
                  !checked.has(index) ? (
                    <li
                      key={index}
                      className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
                    >
                      <label className="flex cursor-pointer items-center gap-2 font-medium text-muted">
                        <input
                          type="checkbox"
                          checked={false}
                          onChange={() => onToggle(index)}
                          className="h-4 w-4 accent-brand-500"
                        />
                        {ingredient.name}
                      </label>
                      <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-muted ring-1 ring-line">
                        {ingredient.amount} {ingredient.unit}
                      </span>
                    </li>
                  ) : null,
                )}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={onCopy}
            disabled={checked.size === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3 py-1.5 text-[11.5px] font-semibold text-muted transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {copied ? 'Copied!' : 'Copy to buy list'}
          </button>
          <Button size="sm" variant="secondary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};
