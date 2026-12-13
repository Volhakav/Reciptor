import React from 'react';
import { cn } from '../../lib/cn';

interface PageHeaderProps {
  icon: React.ReactNode;
  title: string;
  subtitle: React.ReactNode;
  actions?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

/**
 * Shared page heading: gradient icon tile, title, subtitle and optional actions.
 * Keeps every top-level page visually consistent.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  icon,
  title,
  subtitle,
  actions,
  compact = false,
  className,
}) => (
  <div
    className={cn('flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between', className)}
  >
    <div className="flex items-center gap-3.5">
      <span
        className={cn(
          'grid place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-sun-500 text-white shadow-glow',
          compact ? 'h-10 w-10' : 'h-12 w-12',
        )}
      >
        {icon}
      </span>
      <div>
        <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl">{title}</h1>
        <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>
      </div>
    </div>

    {actions ? (
      <div className="flex items-center gap-2 self-start sm:self-auto">{actions}</div>
    ) : null}
  </div>
);
