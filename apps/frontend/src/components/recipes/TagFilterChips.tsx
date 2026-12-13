import React from 'react';
import { cn } from '../../lib/cn';

interface TagFilterChipsProps {
  tags: string[];
  selected: string[];
  onToggle: (tag: string) => void;
  className?: string;
}

export const TagFilterChips: React.FC<TagFilterChipsProps> = ({
  tags,
  selected,
  onToggle,
  className,
}) => (
  <div className={cn('flex flex-wrap gap-1.5', className)}>
    {tags.map((tag) => (
      <button
        key={tag}
        type="button"
        onClick={() => onToggle(tag)}
        className={cn(
          'rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors',
          selected.includes(tag)
            ? 'bg-brand-500 text-white'
            : 'bg-canvas text-muted ring-1 ring-line hover:bg-canvas-2',
        )}
      >
        #{tag}
      </button>
    ))}
  </div>
);
