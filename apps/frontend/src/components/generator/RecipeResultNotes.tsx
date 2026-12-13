import React from 'react';
import { recipeTagList, type RecipeTags } from '../../lib/recipeTypes';

interface RecipeResultNotesProps {
  unusedIngredients?: string[];
  tags?: RecipeTags;
}

export const RecipeResultNotes: React.FC<RecipeResultNotesProps> = ({
  unusedIngredients,
  tags,
}) => {
  const tagList = recipeTagList(tags).slice(0, 8);

  return (
    <>
      {unusedIngredients && unusedIngredients.length > 0 && (
        <p className="mt-3 text-[11.5px] text-muted">
          <span className="font-semibold text-ink">Not used in this recipe:</span>{' '}
          {unusedIngredients.join(', ')}
        </p>
      )}

      {tagList.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tagList.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-canvas px-2.5 py-0.5 text-[10.5px] font-semibold text-muted ring-1 ring-line"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </>
  );
};
