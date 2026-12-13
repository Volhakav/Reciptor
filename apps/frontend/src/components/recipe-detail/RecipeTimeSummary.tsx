import React from 'react';
import { Clock } from 'lucide-react';

interface RecipeTimeSummaryProps {
  totalTime: number;
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
}

export const RecipeTimeSummary: React.FC<RecipeTimeSummaryProps> = ({
  totalTime,
  prepTimeMinutes,
  cookTimeMinutes,
}) => {
  if (totalTime <= 0) return null;

  return (
    <div className="mt-4 flex items-center gap-2 rounded-xl border border-line-strong bg-brand-50 px-3 py-2 text-[11.5px] font-semibold text-brand-700">
      <Clock className="h-4 w-4" />
      <span>Total time: {totalTime} min</span>
      {prepTimeMinutes ? (
        <>
          <span className="mx-1 text-muted">•</span>
          <span>{prepTimeMinutes} min prep</span>
        </>
      ) : null}
      {cookTimeMinutes ? (
        <>
          <span className="mx-1 text-muted">•</span>
          <span>{cookTimeMinutes} min cook</span>
        </>
      ) : null}
    </div>
  );
};
