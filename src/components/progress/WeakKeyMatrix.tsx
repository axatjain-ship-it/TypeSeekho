import { useMemo, useState } from 'react';

import type { WeakKeySummary } from '../../services/progressService';
import {
  type AccuracyLevel,
  getAccuracyLevel,
  getWeakKeyColorClass,
} from './weakKeyUtils';

interface WeakKeyMatrixProps {
  data: WeakKeySummary[];
  title?: string;
}

interface KeyboardKey {
  label: string;
  value: string;
}

const KEYBOARD_ROWS: KeyboardKey[][] = [
  '1234567890'.split('').map((key) => ({ label: key, value: key })),
  'QWERTYUIOP'.split('').map((key) => ({ label: key, value: key })),
  'ASDFGHJKL'.split('').map((key) => ({ label: key, value: key })),
  'ZXCVBNM'.split('').map((key) => ({ label: key, value: key })),
];

const LEVEL_STYLES: Record<AccuracyLevel, React.CSSProperties> = {
  high: {
    backgroundColor:
      'color-mix(in srgb, var(--color-success, #26734d) 12%, transparent)',
    borderColor: 'var(--color-success, #26734d)',
    color: 'var(--color-success, #26734d)',
  },
  medium: {
    backgroundColor:
      'color-mix(in srgb, var(--color-warning, #a65b12) 12%, transparent)',
    borderColor: 'var(--color-warning, #a65b12)',
    color: 'var(--color-warning, #a65b12)',
  },
  weak: {
    backgroundColor:
      'color-mix(in srgb, var(--color-error, #b33a32) 12%, transparent)',
    borderColor: 'var(--color-error, #b33a32)',
    color: 'var(--color-error, #b33a32)',
  },
  neutral: {
    backgroundColor: 'var(--color-surface-tint, #f0f1e9)',
    borderColor: 'var(--color-border, #dcddd4)',
    color: 'var(--color-ink-soft, #53584f)',
  },
};

export function WeakKeyMatrix({
  data,
  title = 'Keyboard accuracy',
}: WeakKeyMatrixProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const keyStats = useMemo(() => {
    const stats = new Map<string, WeakKeySummary>();

    data.forEach((item) => {
      stats.set(item.key.trim().toUpperCase(), item);
    });

    return stats;
  }, [data]);

  const selectedStats = selectedKey ? keyStats.get(selectedKey) : undefined;

  const selectKey = (key: string) => {
    setSelectedKey((current) => (current === key ? null : key));
  };

  return (
    <section
      className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      aria-labelledby="weak-key-matrix-title"
    >
      <div className="mb-5">
        <h2
          id="weak-key-matrix-title"
          className="text-lg font-semibold text-ink"
        >
          {title}
        </h2>

        <p className="mt-1 text-sm text-ink-soft">
          Select a key to inspect its typing accuracy and sample count.
        </p>
      </div>

      {/* Accuracy legend */}
      <div
        className="mb-5 flex flex-wrap gap-x-5 gap-y-2"
        aria-label="Accuracy color legend"
      >
        <LegendItem level="high" label="High" description="Above 90%" />
        <LegendItem level="medium" label="Medium" description="80–90%" />
        <LegendItem level="weak" label="Weak" description="Below 80%" />
        <LegendItem level="neutral" label="No data" description="No attempts" />
      </div>

      {/* Interactive keyboard */}
      <div
        className="w-full overflow-x-auto pb-2"
        role="group"
        aria-label="Interactive keyboard accuracy matrix"
      >
        <div className="mx-auto flex min-w-[440px] max-w-2xl flex-col gap-2">
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div
              key={`row-${rowIndex}`}
              className="flex justify-center gap-1.5 sm:gap-2"
            >
              {row.map((key) => {
                const stats = keyStats.get(key.value);
                const accuracy = stats?.accuracy ?? 0;
                const totalAttempts = stats?.totalAttempts ?? 0;

                const colorClass = getWeakKeyColorClass(
                  accuracy,
                  totalAttempts,
                );

                const level = getAccuracyLevel(accuracy, totalAttempts);
                const isSelected = selectedKey === key.value;

                return (
                  <button
                    key={key.value}
                    type="button"
                    onClick={() => selectKey(key.value)}
                    aria-pressed={isSelected}
                    aria-label={
                      totalAttempts > 0
                        ? `${key.label}, ${accuracy.toFixed(1)}% accuracy, ${totalAttempts} samples`
                        : `${key.label}, no recorded attempts`
                    }
                    title={
                      totalAttempts > 0
                        ? `${key.label}: ${accuracy.toFixed(1)}% accuracy (${totalAttempts} samples)`
                        : `${key.label}: no recorded attempts`
                    }
                    className={[
                      'flex min-h-12 min-w-9 flex-1 flex-col items-center justify-center',
                      'rounded-lg border px-1 py-2 transition-shadow',
                      'focus-visible:outline focus-visible:outline-2',
                      'focus-visible:outline-offset-2 focus-visible:outline-primary',
                      colorClass,
                      isSelected
                        ? 'ring-2 ring-primary ring-offset-2'
                        : 'hover:brightness-95',
                    ].join(' ')}
                    style={LEVEL_STYLES[level]}
                  >
                    <span className="text-sm font-semibold">{key.label}</span>

                    <span className="mt-0.5 text-[10px] tabular-nums">
                      {totalAttempts > 0 ? `${Math.round(accuracy)}%` : '—'}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Selected key details */}
      <div
        className="mt-5 rounded-xl border border-border bg-surface-tint p-4"
        aria-live="polite"
        aria-atomic="true"
      >
        {selectedKey && selectedStats ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">
                  Selected key
                </p>

                <p className="mt-1 text-2xl font-bold text-ink">
                  {selectedKey}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-ink-soft">Accuracy</p>
                <p className="text-2xl font-bold tabular-nums text-ink">
                  {selectedStats.accuracy.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm">
              <span className="text-ink-soft">Total samples</span>
              <span className="font-semibold tabular-nums text-ink">
                {selectedStats.totalAttempts}
              </span>
            </div>
          </>
        ) : selectedKey ? (
          <p className="text-sm text-ink-soft">
            No recorded attempts for the {selectedKey} key yet.
          </p>
        ) : (
          <p className="text-sm text-ink-soft">
            Select any key on the keyboard to view its performance details.
          </p>
        )}
      </div>

      {data.length === 0 && (
        <p className="mt-4 text-center text-sm text-ink-soft">
          Complete typing sessions to start building your keyboard accuracy map.
        </p>
      )}
    </section>
  );
}

interface LegendItemProps {
  level: AccuracyLevel;
  label: string;
  description: string;
}

function LegendItem({ level, label, description }: LegendItemProps) {
  return (
    <div className="flex items-center gap-2 text-xs text-ink-soft">
      <span
        aria-hidden="true"
        className="h-3 w-3 rounded-sm border"
        style={LEVEL_STYLES[level]}
      />

      <span>
        <span className="font-semibold text-ink">{label}</span>
        {' · '}
        {description}
      </span>
    </div>
  );
}
