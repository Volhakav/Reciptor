import React from 'react';
import { ChefHat } from 'lucide-react';

export const GeneratorEmptyState: React.FC = () => (
  <div className="rounded-3xl border border-dashed border-line-strong bg-white/60 p-8 text-center sm:p-12">
    <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sun-50 text-brand-500 ring-1 ring-brand-100">
      <ChefHat className="h-8 w-8" />
    </span>
    <h3 className="mt-4 font-display text-xl text-ink">Your recipe will appear here</h3>
    <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
      Add a few ingredients on the left and hit “Generate recipe”. We will do the thinking.
    </p>

    <div className="mx-auto mt-6 grid max-w-md gap-2 text-left">
      {[
        ['1', 'Add your ingredients', 'Anything you already have at home.'],
        ['2', 'Choose a diet goal', 'We balance macros around it.'],
        ['3', 'Cook with confidence', 'Clear steps, times and a photo.'],
      ].map(([step, title, text]) => (
        <div
          key={step}
          className="flex items-start gap-3 rounded-2xl bg-white p-3 ring-1 ring-line"
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-600">
            {step}
          </span>
          <div>
            <p className="text-[12.5px] font-bold text-ink">{title}</p>
            <p className="text-[11.5px] text-muted">{text}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);
