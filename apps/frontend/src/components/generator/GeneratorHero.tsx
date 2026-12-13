import React from 'react';
import { Flame, Sparkles, Utensils, Zap } from 'lucide-react';

export const GeneratorHero: React.FC = () => (
  <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-500 via-brand-400 to-sun-500 px-6 py-8 text-white shadow-lift sm:px-10 sm:py-10">
    <span className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
    <span className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-berry-500/25 blur-3xl" />
    <span className="pointer-events-none absolute right-16 top-10 hidden h-24 w-24 rounded-full border border-white/30 sm:block" />

    <div className="pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 lg:block">
      <div className="relative h-52 w-52">
        <div className="absolute inset-0 rounded-full bg-white/10 ring-1 ring-white/20" />
        <div className="absolute inset-6 rounded-full border border-dashed border-white/25" />
        <span className="animate-float absolute left-3 top-6 grid h-14 w-14 place-items-center rounded-2xl bg-white/90 text-[26px] leading-none shadow-soft">
          🥑
        </span>
        <span
          className="animate-float absolute right-2 top-16 grid h-12 w-12 place-items-center rounded-2xl bg-white/90 text-2xl leading-none shadow-soft"
          style={{ animationDelay: '-1.8s' }}
        >
          🍅
        </span>
        <span
          className="animate-float absolute bottom-6 left-10 grid h-12 w-12 place-items-center rounded-2xl bg-white/90 text-2xl leading-none shadow-soft"
          style={{ animationDelay: '-3.4s' }}
        >
          🥚
        </span>
        <span className="absolute bottom-2 right-8 grid h-10 w-10 place-items-center rounded-xl bg-white/80 text-xl leading-none shadow-soft">
          🌿
        </span>
      </div>
    </div>

    <div className="relative max-w-2xl">
      <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] ring-1 ring-white/25">
        <Sparkles className="h-3.5 w-3.5" />
        AI culinary studio
      </span>

      <h1 className="mt-4 font-display text-3xl leading-tight sm:text-[2.6rem]">
        What are we cooking today?
      </h1>
      <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-[15px]">
        Drop in what is already in your fridge, pick a goal, and get a complete recipe with macros,
        steps and a photo.
      </p>

      <div className="mt-6 flex flex-wrap gap-2.5 text-[12px] font-semibold">
        {[
          { icon: Zap, text: 'Takes seconds' },
          { icon: Utensils, text: 'Full step-by-step' },
          { icon: Flame, text: 'Macros included' },
        ].map(({ icon: Icon, text }) => (
          <span
            key={text}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20"
          >
            <Icon className="h-3.5 w-3.5" />
            {text}
          </span>
        ))}
      </div>
    </div>
  </section>
);
