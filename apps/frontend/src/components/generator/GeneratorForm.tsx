import React from 'react';
import { ChefHat, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { ErrorBanner } from '../ui/ErrorBanner';
import { AdvancedOptions } from './AdvancedOptions';
import { DietGoalPicker } from './DietGoalPicker';
import { IngredientPicker } from './IngredientPicker';
import { ServingsStepper } from './ServingsStepper';

interface GeneratorFormProps {
  ingredients: string[];
  ingredientInput: string;
  dietType: string;
  servings: number;
  category: string;
  cuisine: string;
  maxTime: string;
  excludeIngredients: string;
  error: string;
  loading: boolean;
  onIngredientInputChange: (value: string) => void;
  onAddIngredient: (event: React.FormEvent) => void;
  onRemoveIngredient: (item: string) => void;
  onUsePantry: () => void;
  onQuickAdd: (item: string) => void;
  onDietChange: (value: string) => void;
  onServingsChange: (value: number) => void;
  onCategoryChange: (value: string) => void;
  onCuisineChange: (value: string) => void;
  onMaxTimeChange: (value: string) => void;
  onExcludeIngredientsChange: (value: string) => void;
  onGenerate: () => void;
}

export const GeneratorForm: React.FC<GeneratorFormProps> = ({
  ingredients,
  ingredientInput,
  dietType,
  servings,
  category,
  cuisine,
  maxTime,
  excludeIngredients,
  error,
  loading,
  onIngredientInputChange,
  onAddIngredient,
  onRemoveIngredient,
  onUsePantry,
  onQuickAdd,
  onDietChange,
  onServingsChange,
  onCategoryChange,
  onCuisineChange,
  onMaxTimeChange,
  onExcludeIngredientsChange,
  onGenerate,
}) => (
  <section className="min-w-0 rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6 lg:sticky lg:top-[9rem] xl:top-[5.5rem]">
    <div className="mb-5 flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
        <ChefHat className="h-4.5 w-4.5" />
      </span>
      <div>
        <h2 className="text-[15px] font-bold text-ink">Build your recipe</h2>
        <p className="text-[11.5px] text-muted">Everything below is optional except ingredients.</p>
      </div>
    </div>

    <IngredientPicker
      ingredients={ingredients}
      input={ingredientInput}
      onInputChange={onIngredientInputChange}
      onAdd={onAddIngredient}
      onRemove={onRemoveIngredient}
      onUsePantry={onUsePantry}
      onQuickAdd={onQuickAdd}
    />

    <DietGoalPicker value={dietType} onChange={onDietChange} />

    <ServingsStepper value={servings} onChange={onServingsChange} />

    <AdvancedOptions
      category={category}
      onCategoryChange={onCategoryChange}
      cuisine={cuisine}
      onCuisineChange={onCuisineChange}
      maxTime={maxTime}
      onMaxTimeChange={onMaxTimeChange}
      excludeIngredients={excludeIngredients}
      onExcludeIngredientsChange={onExcludeIngredientsChange}
    />

    {error && <ErrorBanner message={error} className="mt-4" />}

    <Button size="lg" fullWidth loading={loading} onClick={onGenerate} className="mt-5">
      {loading ? (
        'Cooking up your recipe…'
      ) : (
        <>
          <Sparkles className="h-4.5 w-4.5" />
          Generate recipe
        </>
      )}
    </Button>
  </section>
);
