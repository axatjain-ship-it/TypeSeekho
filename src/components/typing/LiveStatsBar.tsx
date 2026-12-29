interface LiveStatsBarProps {
  grossWpm: number;
  accuracy: number;
  timeMs: number;
  errorCount: number;
  timeMode?: 'elapsed' | 'countdown';
}

function formatTime(timeMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(timeMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatNumber(value: number): string {
  return String(Math.max(0, Math.round(Number.isFinite(value) ? value : 0)));
}

interface StatItemProps {
  label: string;
  value: string;
  testId: string;
}

function StatItem({ label, value, testId }: StatItemProps) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-2 py-3 text-center">
      <span className="text-xs font-medium uppercase tracking-wider text-slate-500 sm:text-sm">
        {label}
      </span>

      <span
        data-testid={testId}
        className="tabular-nums text-2xl font-bold leading-tight text-slate-900 sm:text-3xl"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {value}
      </span>
    </div>
  );
}

export function LiveStatsBar({
  grossWpm,
  accuracy,
  timeMs,
  errorCount,
  timeMode = 'elapsed',
}: LiveStatsBarProps) {
  const timeLabel =
    timeMode === 'countdown' ? 'Time Remaining' : 'Elapsed Time';

  return (
    <section
      aria-label="Live typing statistics"
      className="w-full rounded-xl border border-slate-200 bg-white p-2 shadow-sm sm:p-3"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0">
        <StatItem
          label="Gross WPM"
          value={formatNumber(grossWpm)}
          testId="stat-gross-wpm"
        />

        <StatItem
          label="Accuracy"
          value={`${formatNumber(accuracy)}%`}
          testId="stat-accuracy"
        />

        <StatItem
          label={timeLabel}
          value={formatTime(timeMs)}
          testId="stat-time"
        />

        <StatItem
          label="Errors"
          value={formatNumber(errorCount)}
          testId="stat-errors"
        />
      </div>
    </section>
  );
}

export default LiveStatsBar;
