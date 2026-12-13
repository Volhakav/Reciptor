import React from 'react';

interface RecipeGridSkeletonProps {
  count?: number;
}

export const RecipeGridSkeleton: React.FC<RecipeGridSkeletonProps> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="overflow-hidden rounded-3xl border border-line bg-surface">
        <div className="relative h-40 bg-canvas-2">
          <span className="animate-shimmer absolute inset-0" />
        </div>
        <div className="space-y-3 p-5">
          <div className="h-5 w-2/3 animate-pulse rounded-lg bg-canvas-2" />
          <div className="h-3.5 w-full animate-pulse rounded-lg bg-canvas-2" />
          <div className="h-14 animate-pulse rounded-xl bg-canvas-2" />
        </div>
      </div>
    ))}
  </div>
);
