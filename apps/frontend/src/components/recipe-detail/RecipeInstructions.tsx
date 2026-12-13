import React from 'react';
import type { RecipeInstruction } from '../../lib/recipeTypes';
import { RecipeStepList } from '../recipes/RecipeStepList';

interface RecipeInstructionsProps {
  instructions: RecipeInstruction[];
}

export const RecipeInstructions: React.FC<RecipeInstructionsProps> = ({ instructions }) => (
  <section>
    <h2 className="mb-3 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-muted">
      <span className="text-base">🍳</span> Instructions
    </h2>
    <RecipeStepList instructions={instructions} />
  </section>
);
