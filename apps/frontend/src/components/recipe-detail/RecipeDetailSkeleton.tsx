import React from 'react';

export const RecipeDetailSkeleton: React.FC = () => (
  <div className="mt-5 space-y-4">
    <div className="h-64 animate-pulse rounded-3xl bg-canvas-2" />
    <div className="rounded-3xl border border-line bg-surface p-6">
      <div className="h-8 w-2/3 animate-pulse rounded-lg bg-canvas-2" />
      <div className="mt-3 h-4 w-full animate-pulse rounded-lg bg-canvas-2" />
      <div className="mt-2 h-4 w-4/5 animate-pulse rounded-lg bg-canvas-2" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-20 animate-pulse rounded-2xl bg-canvas-2" />
        ))}
      </div>
    </div>
  </div>
);
