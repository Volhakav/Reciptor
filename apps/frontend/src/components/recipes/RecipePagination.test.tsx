import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RecipePagination } from './RecipePagination';

describe('RecipePagination', () => {
  const scrollTo = vi.fn();
  beforeEach(() => {
    window.scrollTo = scrollTo as never;
  });
  afterEach(() => scrollTo.mockClear());

  it('renders nothing when there is a single page', () => {
    const { container } = render(
      <RecipePagination page={1} totalPages={1} onPrevious={vi.fn()} onNext={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the current page and disables Previous on the first page', () => {
    render(<RecipePagination page={1} totalPages={3} onPrevious={vi.fn()} onNext={vi.fn()} />);
    expect(screen.getByText('Page', { exact: false })).toHaveTextContent('Page 1 of 3');
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
  });

  it('disables Next on the last page', () => {
    render(<RecipePagination page={3} totalPages={3} onPrevious={vi.fn()} onNext={vi.fn()} />);
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
  });

  it('scrolls to the top of the page when going to the next page', async () => {
    const onNext = vi.fn();
    render(<RecipePagination page={1} totalPages={3} onPrevious={vi.fn()} onNext={onNext} />);

    await userEvent.click(screen.getByRole('button', { name: /next/i }));

    expect(onNext).toHaveBeenCalledOnce();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('scrolls to the top when going back as well', async () => {
    const onPrevious = vi.fn();
    render(<RecipePagination page={2} totalPages={3} onPrevious={onPrevious} onNext={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /previous/i }));

    expect(onPrevious).toHaveBeenCalledOnce();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });
});
