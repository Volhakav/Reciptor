import React from 'react';
import type { RecipeInstruction } from '../../lib/recipeTypes';
import { RecipeStepList } from '../recipes/RecipeStepList';

interface RecipeResultInstructionsProps {
  instructions: RecipeInstruction[];
}

export const RecipeResultInstructions: React.FC<RecipeResultInstructionsProps> = ({
  instructions,
}) => (
  <>
    <h3 className="mb-2.5 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-muted">
      <span className="text-base">🍳</span> Instructions
    </h3>
    <RecipeStepList instructions={instructions} dense />
  </>
);
