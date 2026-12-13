import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  className?: string;
}

/** Inline, non-blocking error message used by pages and forms. */
export const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, className = 'mt-5' }) => (
  <div
    className={`flex items-start gap-2.5 rounded-xl border border-berry-500/25 bg-berry-50 p-3 text-[12.5px] font-medium text-berry-600 ${className}`}
  >
    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
    <span>{message}</span>
  </div>
);
