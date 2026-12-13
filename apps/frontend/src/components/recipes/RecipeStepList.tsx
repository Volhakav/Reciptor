import React from 'react';
import { cn } from '../../lib/cn';
import type { RecipeInstruction } from '../../lib/recipeTypes';

interface RecipeStepListProps {
  instructions: RecipeInstruction[];
  dense?: boolean;
}

/** Numbered instruction list used by the generator and the recipe detail page. */
export const RecipeStepList: React.FC<RecipeStepListProps> = ({ instructions, dense = false }) => (
  <ol className={dense ? 'space-y-2.5' : 'space-y-3'}>
    {instructions.map((step) => (
      <li
        key={step.step}
        className={cn(
          'flex gap-3 rounded-2xl border border-line bg-white',
          dense ? 'p-3' : 'p-3.5',
        )}
      >
        <span
          className={cn(
            'grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-400 font-bold text-white shadow-glow',
            dense ? 'h-7 w-7 text-[11.5px]' : 'h-8 w-8 text-[12px]',
          )}
        >
          {step.step}
        </span>
        <div className="min-w-0">
          <p className={cn('font-bold text-ink', dense ? 'text-[12.5px]' : 'text-[13px]')}>
            {step.title}
          </p>
          <p
            className={cn(
              'leading-relaxed text-muted',
              dense ? 'mt-0.5 text-[12.5px]' : 'mt-1 text-[13px]',
            )}
          >
            {step.text}
          </p>
        </div>
      </li>
    ))}
  </ol>
);
