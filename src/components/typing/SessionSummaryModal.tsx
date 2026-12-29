
import * as Dialog from '@radix-ui/react-dialog';

import type { KeyOutcomesMap } from '../../engine/typingStateMachine';

interface SessionSummaryModalProps {
  netWpm: number;
  grossWpm: number;
  accuracy: number;
  stars?: number;
  keyOutcomes?: KeyOutcomesMap;
  onTryAgain: () => void;
  onContinue: () => void;
  onDismiss?: () => void;
  continueLabel?: string;
}

function formatMetric(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }

  return String(Math.max(0, Math.round(value)));
}

function formatAccuracy(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }

  return `${Math.min(100, Math.max(0, value)).toFixed(1)}%`;
}

const actionFocusClasses =
  'focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]';

export function SessionSummaryModal({
  netWpm,
  grossWpm,
  accuracy,
  stars,
  keyOutcomes = {},
  onTryAgain,
  onContinue,
  onDismiss,
  continueLabel = 'Next Lesson / Continue',
}: SessionSummaryModalProps) {
  const attentionKeys = Object.entries(keyOutcomes)
    .filter(([, outcome]) => outcome.incorrect > 0)
    .sort((a, b) => b[1].incorrect - a[1].incorrect);

  const showStars = stars !== undefined;
  const safeStars = showStars
    ? Math.min(3, Math.max(0, Math.floor(stars)))
    : 0;

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) {
          onDismiss?.();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          data-testid="session-summary-overlay"
          className="fixed inset-0 z-50 bg-slate-950/50"
        />

        <Dialog.Content
          aria-describedby="session-summary-description"
          onEscapeKeyDown={(event) => {
            // Never dismiss a completed exercise without a safe
            // destination supplied by its parent.
            if (!onDismiss) {
              event.preventDefault();
            }
          }}
          onPointerDownOutside={(event) => {
            // Prevent accidental dismissal by clicking the backdrop.
            event.preventDefault();
          }}
          className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
        >
          <div className="text-center">
            <div
              aria-hidden="true"
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl"
            >
              ✓
            </div>

            <Dialog.Title
              id="session-summary-title"
              className="mt-4 text-2xl font-bold text-slate-900"
            >
              Exercise Completed!
            </Dialog.Title>

            <Dialog.Description
              id="session-summary-description"
              className="mt-2 text-sm text-slate-600"
            >
              Here's how you performed in this typing session.
            </Dialog.Description>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Net WPM
              </p>
              <p
                data-testid="summary-net-wpm"
                className="mt-1 text-3xl font-bold tabular-nums text-slate-900"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {formatMetric(netWpm)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Gross WPM
              </p>
              <p
                data-testid="summary-gross-wpm"
                className="mt-1 text-3xl font-bold tabular-nums text-slate-900"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {formatMetric(grossWpm)}
              </p>
            </div>

            <div className="col-span-2 rounded-xl bg-slate-50 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Accuracy
              </p>
              <p
                data-testid="summary-accuracy"
                className="mt-1 text-3xl font-bold tabular-nums text-emerald-600"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {formatAccuracy(accuracy)}
              </p>
            </div>
          </div>

          {showStars && (
            <div
              className="mt-5 text-center"
              aria-label={`Lesson rating: ${safeStars} out of 3 stars`}
            >
              <p className="text-sm font-semibold text-slate-700">
                Lesson Rating
              </p>

              <div
                data-testid="summary-stars"
                className="mt-2 flex justify-center gap-2 text-3xl"
              >
                {[1, 2, 3].map((star) => (
                  <span
                    key={star}
                    aria-hidden="true"
                    className={
                      star <= safeStars ? 'text-amber-400' : 'text-slate-300'
                    }
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6">
            <h3 className="text-sm font-bold text-slate-900">
              Keys Requiring Attention
            </h3>

            {attentionKeys.length > 0 ? (
              <ul
                data-testid="attention-keys"
                className="mt-3 flex flex-wrap gap-2"
              >
                {attentionKeys.map(([key, outcome]) => (
                  <li
                    key={key}
                    className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm"
                  >
                    <kbd className="min-w-7 rounded border border-red-200 bg-white px-2 py-1 text-center font-mono font-bold text-red-700">
                      {key === ' ' ? 'Space' : key}
                    </kbd>
                    <span className="text-red-700">
                      {outcome.incorrect}{' '}
                      {outcome.incorrect === 1 ? 'error' : 'errors'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p
                data-testid="no-attention-keys"
                className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
              >
                Great work! No incorrect keys recorded.
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onTryAgain}
              className={`min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 ${actionFocusClasses}`}
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={onContinue}
              className={`min-h-11 flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 ${actionFocusClasses}`}
            >
              {continueLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default SessionSummaryModal;
