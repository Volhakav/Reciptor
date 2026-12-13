import React from 'react';
import { RecipeMacroGrid } from './RecipeMacroGrid';
import { RecipePantryIngredients } from './RecipePantryIngredients';
import { RecipeResultActions } from './RecipeResultActions';
import { RecipeResultCover } from './RecipeResultCover';
import { RecipeResultInstructions } from './RecipeResultInstructions';
import { RecipeResultNotes } from './RecipeResultNotes';
import { RecipeResultTimeBar } from './RecipeResultTimeBar';
import { RecipeResultToolbar } from './RecipeResultToolbar';
import type { AddNotice, GeneratedRecipe } from './types';

interface RecipeResultCardProps {
  recipe: GeneratedRecipe;
  dietType: string;
  totalMinutes: number;
  pantryNames: string[];
  saved: boolean;
  notice: AddNotice | null;
  onGenerate: () => void;
  onSave: () => void;
  onOpenShopping: () => void;
  onAddMissingToShoppingList: () => void;
}

export const RecipeResultCard: React.FC<RecipeResultCardProps> = ({
  recipe,
  dietType,
  totalMinutes,
  pantryNames,
  saved,
  notice,
  onGenerate,
  onSave,
  onOpenShopping,
  onAddMissingToShoppingList,
}) => (
  <article className="animate-rise overflow-hidden rounded-3xl border border-line bg-surface shadow-lift">
    <RecipeResultCover recipe={recipe} dietType={dietType} />

    <div className="space-y-6 p-5 sm:p-7">
      <RecipeResultToolbar
        recipe={recipe}
        saved={saved}
        onGenerate={onGenerate}
        onSave={onSave}
        onOpenShopping={onOpenShopping}
      />

      <RecipeResultActions
        hasIngredients={recipe.ingredients.length > 0}
        notice={notice}
        onAddMissingToShoppingList={onAddMissingToShoppingList}
      />

      <RecipeMacroGrid recipe={recipe} />

      <RecipeResultTimeBar
        totalMinutes={totalMinutes}
        servings={recipe.servings}
        difficulty={recipe.difficulty}
      />

      <div className="grid gap-6 md:grid-cols-[minmax(0,0.85fr)_1.15fr]">
        <RecipePantryIngredients ingredients={recipe.ingredients} pantryNames={pantryNames} />

        <div>
          <RecipeResultNotes unusedIngredients={recipe.unusedIngredients} tags={recipe.tags} />
          <RecipeResultInstructions instructions={recipe.instructions} />
        </div>
      </div>
    </div>
  </article>
);
