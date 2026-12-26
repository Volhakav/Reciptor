import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';

const setup = (props: Partial<React.ComponentProps<typeof ConfirmDialog>> = {}) => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ConfirmDialog
      title="Remove from saved?"
      message="It stays in history."
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...props}
    />,
  );
  return { onConfirm, onCancel };
};

describe('ConfirmDialog', () => {
  it('shows the title and message in an accessible dialog', () => {
    setup();
    expect(screen.getByRole('dialog', { name: 'Remove from saved?' })).toBeInTheDocument();
    expect(screen.getByText('It stays in history.')).toBeInTheDocument();
  });

  it('confirms and cancels with the buttons', async () => {
    const { onConfirm, onCancel } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('closes on Escape and on a backdrop click', async () => {
    const { onCancel } = setup();
    await userEvent.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('dialog'));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it('does not close when clicking inside the dialog', async () => {
    const { onCancel } = setup();
    await userEvent.click(screen.getByText('It stays in history.'));
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('cannot be dismissed while the action is running', async () => {
    const { onCancel } = setup({ loading: true });
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('dialog'));
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('supports a custom confirm label', () => {
    setup({ confirmLabel: 'Delete forever' });
    expect(screen.getByRole('button', { name: 'Delete forever' })).toBeInTheDocument();
  });
});
