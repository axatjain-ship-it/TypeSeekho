import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ConfirmationDialog, Modal } from './Modal';

function getActiveElement(): HTMLElement | SVGElement | null {
  const activeElement = document.activeElement;

  if (
    activeElement instanceof HTMLElement ||
    activeElement instanceof SVGElement
  ) {
    return activeElement;
  }

  return null;
}

describe('Modal', () => {
  it('opens with an accessible title and description', async () => {
    const user = userEvent.setup();

    render(
      <Modal
        trigger={<button type="button">Open settings</button>}
        title="Settings"
        description="Update your preferences."
      >
        <button type="button">Save settings</button>
      </Modal>,
    );

    await user.click(screen.getByRole('button', { name: 'Open settings' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Settings' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Update your preferences.')).toBeInTheDocument();
  });

  it('keeps keyboard focus inside the dialog while tabbing', async () => {
    const user = userEvent.setup();

    render(
      <Modal
        trigger={<button type="button">Open dialog</button>}
        title="Keyboard test"
        description="Test focus trapping."
      >
        <input aria-label="First field" />
        <button type="button">Last action</button>
      </Modal>,
    );

    await user.click(screen.getByRole('button', { name: 'Open dialog' }));

    const dialog = screen.getByRole('dialog');
    const closeButton = screen.getByRole('button', {
      name: 'Close dialog',
    });
    const firstField = screen.getByRole('textbox', { name: 'First field' });
    const lastAction = screen.getByRole('button', { name: 'Last action' });

    await waitFor(() => {
      expect(dialog).toContainElement(getActiveElement());
    });

    // Tab through the close button, input, and final action.
    await user.tab();
    await user.tab();
    await user.tab();

    // Focus should wrap to the first focusable element.
    expect(closeButton).toHaveFocus();

    // Shift+Tab from the first element should wrap to the last.
    await user.tab({ shift: true });

    expect(lastAction).toHaveFocus();
    expect(dialog).toContainElement(firstField);
    expect(dialog).toContainElement(getActiveElement());
  });

  it('closes on Escape and restores focus to the trigger', async () => {
    const user = userEvent.setup();

    render(
      <Modal
        trigger={<button type="button">Open dialog</button>}
        title="Escape test"
        description="Close this dialog with Escape."
      >
        <button type="button">Continue</button>
      </Modal>,
    );

    const trigger = screen.getByRole('button', { name: 'Open dialog' });

    await user.click(trigger);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
  });

  it('renders the confirmation dialog and runs its action', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <ConfirmationDialog
        trigger={<button type="button">Reset progress</button>}
        title="Reset progress?"
        description="Your lesson progress will be reset."
        confirmLabel="Confirm reset"
        cancelLabel="Keep progress"
        onConfirm={onConfirm}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Reset progress' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText('Your lesson progress will be reset.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Confirm reset' }));

    expect(onConfirm).toHaveBeenCalledOnce();

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
