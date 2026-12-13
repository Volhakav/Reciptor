import React from 'react';
import { Check, Heart, RefreshCw, ShoppingCart } from 'lucide-react';
import { Button } from '../ui/Button';
import type { GeneratedRecipe } from './types';

interface RecipeResultToolbarProps {
  recipe: GeneratedRecipe;
  saved: boolean;
  onGenerate: () => void;
  onSave: () => void;
  onOpenShopping: () => void;
}

export const RecipeResultToolbar: React.FC<RecipeResultToolbarProps> = ({
  recipe,
  saved,
  onGenerate,
  onSave,
  onOpenShopping,
}) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="min-w-0 flex-1">
      <h2 className="font-display text-2xl leading-tight text-ink sm:text-[1.75rem]">
        {recipe.title}
      </h2>
      {recipe.source === 'fallback' && (
        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-700 ring-1 ring-amber-200">
          ⚡ Simplified recipe (AI unavailable)
        </span>
      )}
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{recipe.description}</p>
    </div>

    <div className="flex flex-wrap items-center gap-2 sm:max-w-xs sm:justify-end">
      <button
        type="button"
        onClick={onGenerate}
        className="grid h-10 w-10 place-items-center rounded-xl border border-line-strong bg-white text-muted transition-colors hover:border-brand-300 hover:text-brand-600"
        title="Generate another"
      >
        <RefreshCw className="h-4 w-4" />
        <span className="sr-only">Generate another</span>
      </button>

      {recipe.id && (
        <Button size="md" variant={saved ? 'soft' : 'primary'} onClick={onSave} disabled={saved}>
          {saved ? (
            <>
              <Check className="h-4 w-4" />
              Saved
            </>
          ) : (
            <>
              <Heart className="h-4 w-4" />
              Save recipe
            </>
          )}
        </Button>
      )}

      <Button size="md" variant="secondary" onClick={onOpenShopping}>
        <ShoppingCart className="h-4 w-4" />
        Shopping list
      </Button>
    </div>
  </div>
);
