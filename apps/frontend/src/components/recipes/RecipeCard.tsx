import React from 'react';
import { ArrowRight, ChefHat, Trash2 } from 'lucide-react';
import { cn } from '../../lib/cn';
import { totalMinutes, type MatchResult } from '../../lib/matchScore';
import { recipeTagList, type RecipeCardData } from '../../lib/recipeTypes';
import {
  categoryLabel,
  dietLabel,
  difficultyLabel,
  difficultyStars,
} from '../../lib/recipeOptions';

interface RecipeCardProps {
  recipe: RecipeCardData;
  onOpen: () => void;
  match?: MatchResult | null;
  matchLabel?: string;
  viewLabel?: string;
  onRemove?: () => void;
  removing?: boolean;
}

const matchColor = (percent: number) =>
  percent >= 80 ? 'text-leaf-600' : percent >= 50 ? 'text-brand-600' : 'text-berry-600';

/** Cookbook card shared by history, favorites and any future recipe grid. */
export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  onOpen,
  match,
  matchLabel = 'Pantry match',
  viewLabel = 'View recipe',
  onRemove,
  removing = false,
}) => {
  const tagList = recipeTagList(recipe.tags).slice(0, 3);

  return (
    <article
      onClick={onOpen}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
    >
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${recipe.title} from saved`}
          title="Remove from saved"
          disabled={removing}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute right-3 top-[7.25rem] z-10 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-berry-600 shadow-xs ring-1 ring-line transition hover:bg-berry-50 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
      {recipe.imageData ? (
        <div className="relative h-40 overflow-hidden">
          <img
            src={recipe.imageData}
            alt={recipe.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-700 shadow-xs">
            {dietLabel(recipe.dietType)}
          </span>
          {recipe.category && (
            <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink shadow-xs">
              {categoryLabel(recipe.category)}
            </span>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
        </div>
      ) : (
        <div className="grid h-40 place-items-center bg-gradient-to-br from-brand-50 to-sun-50">
          <ChefHat className="h-8 w-8 text-brand-300" />
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg leading-snug text-ink transition-colors group-hover:text-brand-600">
          {recipe.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
          {recipe.description}
        </p>

        {tagList.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {tagList.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-canvas px-2 py-0.5 text-[9.5px] font-semibold text-muted ring-1 ring-line"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {match && match.total > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-[10.5px] font-semibold">
              <span className="text-muted">{matchLabel}</span>
              <span className={matchColor(match.percent)}>
                {match.have}/{match.total} ({match.percent}%)
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-canvas">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  match.percent >= 80
                    ? 'bg-leaf-500'
                    : match.percent >= 50
                      ? 'bg-brand-500'
                      : 'bg-berry-500',
                )}
                style={{ width: `${match.percent}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-4 gap-1.5 text-center">
          {[
            ['kcal', recipe.calories, 'text-brand-600'],
            ['prot', `${recipe.proteins}g`, 'text-leaf-600'],
            ['fat', `${recipe.fats}g`, 'text-muted'],
            ['carb', `${recipe.carbs}g`, 'text-ink'],
          ].map(([label, value, color]) => (
            <div key={label} className="rounded-xl bg-canvas px-1 py-1.5">
              <span className="block text-[9px] font-bold uppercase tracking-wide text-muted">
                {label}
              </span>
              <span className={`text-[12.5px] font-extrabold ${color}`}>{value}</span>
            </div>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between pt-4 text-[12px]">
          <span className="flex items-center gap-2">
            <span className="font-semibold text-muted">{totalMinutes(recipe)} min</span>
            {recipe.difficulty && (
              <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-bold text-ink ring-1 ring-line">
                {difficultyStars(recipe.difficulty)} {difficultyLabel(recipe.difficulty)}
              </span>
            )}
          </span>
          <span className="flex items-center gap-1 font-bold text-brand-600 transition-transform group-hover:translate-x-0.5">
            {viewLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};
