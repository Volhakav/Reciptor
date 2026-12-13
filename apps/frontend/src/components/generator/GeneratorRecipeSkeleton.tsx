import React from 'react';
import { Sparkles } from 'lucide-react';

export const GeneratorRecipeSkeleton: React.FC = () => (
  <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
    <div className="relative h-52 overflow-hidden bg-canvas-2 sm:h-64">
      <span className="animate-shimmer absolute inset-0" />
    </div>
    <div className="space-y-4 p-6">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-brand-600">
        <Sparkles className="h-4 w-4 animate-spin" />
        Plating your dish…
      </div>
      <div className="h-7 w-2/3 animate-pulse rounded-lg bg-canvas-2" />
      <div className="h-4 w-full animate-pulse rounded-lg bg-canvas-2" />
      <div className="h-4 w-4/5 animate-pulse rounded-lg bg-canvas-2" />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-20 animate-pulse rounded-2xl bg-canvas-2" />
        ))}
      </div>
    </div>
  </div>
);
