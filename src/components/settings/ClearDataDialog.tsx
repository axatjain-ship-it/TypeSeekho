import { AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { clearAllUserData } from '../../db/dataManagement';
import { Modal } from '../ui/Modal';

export const DATA_RESET_EVENT = 'typeseekho:data-reset';

type ToastState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function ClearDataDialog() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [confirmationText, setConfirmationText] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  function handleOpenChange(open: boolean) {
    if (isResetting) return;

    setIsOpen(open);

    if (!open) {
      setConfirmationText('');
    }
  }

  async function handleReset() {
    if (confirmationText !== 'DELETE' || isResetting) {
      return;
    }

    setIsResetting(true);
    setToast(null);

    try {
      await clearAllUserData();

      // Notify mounted pages so they can reload their database-backed state.
      window.dispatchEvent(new Event(DATA_RESET_EVENT));

      setIsOpen(false);
      setConfirmationText('');

      // Return the user to the dashboard after the reset.
      navigate('/', { replace: true });

      setToast({
        type: 'success',
        message:
          'All progress has been reset. Your learning journey starts at Lesson 1.',
      });
    } catch {
      setToast({
        type: 'error',
        message:
          'Unable to reset your progress. Your data may not have been changed. Please try again.',
      });
    } finally {
      setIsResetting(false);
    }
  }

  return (
    <>
      <Modal
        open={isOpen}
        onOpenChange={handleOpenChange}
        trigger={
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-error/40 px-4 py-2 text-sm font-semibold text-error transition-colors hover:bg-error/5 focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
          >
            <Trash2 size={17} aria-hidden="true" />
            Reset All Progress
          </button>
        }
        title="Reset all progress?"
        description="This action permanently deletes your TypeSeekho learning history from this browser."
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-lg border border-error/30 bg-error/5 p-4">
            <AlertTriangle
              size={21}
              className="mt-0.5 shrink-0 text-error"
              aria-hidden="true"
            />

            <div className="text-sm leading-6 text-ink-soft">
              <p className="font-semibold text-ink">
                This action cannot be undone.
              </p>
              <p className="mt-1">
                Your completed lessons, typing tests, practice sessions, game
                records, key statistics, and achievements will be deleted. Your
                application settings will return to their defaults.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="reset-confirmation"
              className="text-sm font-semibold text-ink"
            >
              Type <span className="font-mono text-error">DELETE</span> to
              confirm.
            </label>

            <input
              id="reset-confirmation"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={confirmationText}
              onChange={(event) => setConfirmationText(event.target.value)}
              placeholder="Type DELETE"
              disabled={isResetting}
              className="min-h-11 w-full rounded-control border border-border bg-background px-3 py-2 font-mono text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-60"
            />

            <p className="text-xs text-ink-soft">
              Enter the word exactly as shown, using uppercase letters.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              disabled={isResetting}
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-border px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-tint focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={confirmationText !== 'DELETE' || isResetting}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-error px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-error/90 focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={16} aria-hidden="true" />
              {isResetting ? 'Resetting progress...' : 'Permanently Reset'}
            </button>
          </div>
        </div>
      </Modal>

      {toast && (
        <div
          role={toast.type === 'success' ? 'status' : 'alert'}
          aria-live="polite"
          className={`fixed bottom-6 right-6 z-[100] flex max-w-md items-start gap-3 rounded-xl border p-4 shadow-xl ${
            toast.type === 'success'
              ? 'border-success/30 bg-surface text-success'
              : 'border-error/30 bg-surface text-error'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2
              size={20}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
          ) : (
            <AlertTriangle
              size={20}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
          )}

          <p className="flex-1 text-sm leading-6 text-ink">{toast.message}</p>

          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="shrink-0 rounded-control px-2 py-1 text-sm font-semibold text-ink-soft hover:bg-surface-tint focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
