import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';

interface RecipePaginationProps {
  page: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
}

export const RecipePagination: React.FC<RecipePaginationProps> = ({
  page,
  totalPages,
  onPrevious,
  onNext,
}) => {
  if (totalPages <= 1) return null;

  // Every page change starts from the top of the page, not from the pagination bar.
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const handlePrevious = () => {
    onPrevious();
    scrollToTop();
  };
  const handleNext = () => {
    onNext();
    scrollToTop();
  };

  return (
    <div className="flex items-center justify-center gap-3 border-t border-line pt-5">
      <Button variant="secondary" size="sm" onClick={handlePrevious} disabled={page <= 1}>
        <ChevronLeft className="h-4 w-4" />
        Previous
      </Button>

      <span className="rounded-full bg-white px-4 py-2 text-[12px] font-semibold text-muted ring-1 ring-line">
        Page <strong className="text-ink">{page}</strong> of{' '}
        <strong className="text-ink">{totalPages}</strong>
      </span>

      <Button variant="secondary" size="sm" onClick={handleNext} disabled={page >= totalPages}>
        Next
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
};
