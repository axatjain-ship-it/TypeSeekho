import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { ProgressTimelineEntry } from '../../services/progressService';

interface ProgressChartProps {
  data: ProgressTimelineEntry[];
  title?: string;
}

interface TooltipPayloadItem {
  color?: string;
  dataKey?: string;
  payload?: ProgressTimelineEntry;
}

interface ProgressChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

const PRIMARY_COLOR = 'var(--color-primary, #365b45)';
const SUCCESS_COLOR = 'var(--color-success, #26734d)';
const MUTED_COLOR = 'var(--color-ink-soft, #53584f)';
const BORDER_COLOR = 'var(--color-border, #dcddd4)';

function formatDate(date: string): string {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatAxisDate(date: string): string {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });
}

function ProgressChartTooltip({ active, payload }: ProgressChartTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const entry = payload.find((item) => item.payload)?.payload;

  if (!entry) {
    return null;
  }

  return (
    <div className="min-w-44 rounded-xl border border-border bg-surface p-3 shadow-lg">
      <p className="mb-3 text-sm font-semibold text-ink">
        {formatDate(entry.date)}
      </p>

      <table className="w-full text-sm">
        <tbody>
          <tr>
            <th className="py-1 pr-4 text-left font-medium text-ink-soft">
              WPM
            </th>
            <td
              className="py-1 text-right font-semibold tabular-nums"
              style={{ color: PRIMARY_COLOR }}
            >
              {entry.wpm.toFixed(1)}
            </td>
          </tr>

          <tr>
            <th className="py-1 pr-4 text-left font-medium text-ink-soft">
              Accuracy
            </th>
            <td
              className="py-1 text-right font-semibold tabular-nums"
              style={{ color: SUCCESS_COLOR }}
            >
              {entry.accuracy.toFixed(1)}%
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function ProgressChart({
  data,
  title = 'Speed and accuracy trends',
}: ProgressChartProps) {
  const validData = data.filter(
    (entry) =>
      Number.isFinite(entry.wpm) &&
      entry.wpm >= 0 &&
      Number.isFinite(entry.accuracy) &&
      entry.accuracy >= 0 &&
      entry.accuracy <= 100,
  );

  if (validData.length === 0) {
    return (
      <section
        className="rounded-2xl border border-border bg-surface p-6"
        aria-labelledby="progress-chart-title"
      >
        <h2
          id="progress-chart-title"
          className="text-lg font-semibold text-ink"
        >
          {title}
        </h2>

        <div className="flex min-h-64 flex-col items-center justify-center text-center">
          <p className="text-base font-medium text-ink">
            No typing history yet
          </p>

          <p className="mt-2 max-w-sm text-sm text-ink-soft">
            Complete a typing lesson, practice drill, or typing test to see your
            speed and accuracy trends here.
          </p>
        </div>
      </section>
    );
  }

  const chartDescription =
    `Progress chart showing ${validData.length} recorded sessions. ` +
    `WPM ranges from ${Math.min(...validData.map((entry) => entry.wpm))} ` +
    `to ${Math.max(...validData.map((entry) => entry.wpm))}.`;

  return (
    <section
      className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      aria-labelledby="progress-chart-title"
    >
      <div className="mb-5">
        <h2
          id="progress-chart-title"
          className="text-lg font-semibold text-ink"
        >
          {title}
        </h2>

        <p className="mt-1 text-sm text-ink-soft">
          Track your typing speed and accuracy over time.
        </p>
      </div>

      <div
        className="h-72 w-full min-w-0 sm:h-80"
        role="img"
        aria-label={chartDescription}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={validData}
            margin={{
              top: 12,
              right: 12,
              bottom: 8,
              left: -12,
            }}
          >
            <CartesianGrid
              stroke={BORDER_COLOR}
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tickFormatter={formatAxisDate}
              tick={{ fill: MUTED_COLOR, fontSize: 12 }}
              axisLine={{ stroke: BORDER_COLOR }}
              tickLine={false}
              minTickGap={24}
            />

            <YAxis
              yAxisId="wpm"
              orientation="left"
              domain={[0, 'auto']}
              tick={{ fill: PRIMARY_COLOR, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={42}
              label={{
                value: 'WPM',
                angle: -90,
                position: 'insideLeft',
                fill: PRIMARY_COLOR,
                fontSize: 12,
              }}
            />

            <YAxis
              yAxisId="accuracy"
              orientation="right"
              domain={[0, 100]}
              tick={{ fill: SUCCESS_COLOR, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={42}
              tickFormatter={(value: number) => `${value}%`}
            />

            <Tooltip
              content={<ProgressChartTooltip />}
              cursor={{
                stroke: BORDER_COLOR,
                strokeDasharray: '4 4',
              }}
            />

            <Legend
              verticalAlign="top"
              align="center"
              iconType="circle"
              wrapperStyle={{
                paddingBottom: '16px',
                fontSize: '13px',
              }}
            />

            <Line
              yAxisId="wpm"
              type="monotone"
              dataKey="wpm"
              name="Typing speed"
              stroke={PRIMARY_COLOR}
              strokeWidth={2.5}
              dot={{
                r: 3,
                fill: PRIMARY_COLOR,
                strokeWidth: 0,
              }}
              activeDot={{
                r: 6,
                stroke: PRIMARY_COLOR,
                strokeWidth: 2,
                fill: 'var(--color-surface, #ffffff)',
              }}
              connectNulls={false}
              isAnimationActive={false}
            />

            <Line
              yAxisId="accuracy"
              type="monotone"
              dataKey="accuracy"
              name="Accuracy"
              stroke={SUCCESS_COLOR}
              strokeWidth={2.5}
              dot={{
                r: 3,
                fill: SUCCESS_COLOR,
                strokeWidth: 0,
              }}
              activeDot={{
                r: 6,
                stroke: SUCCESS_COLOR,
                strokeWidth: 2,
                fill: 'var(--color-surface, #ffffff)',
              }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Accessible alternative for screen readers */}
      <div className="sr-only">
        <table>
          <caption>
            {title}: typing speed and accuracy for each recorded session.
          </caption>

          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Typing speed in WPM</th>
              <th scope="col">Accuracy percentage</th>
            </tr>
          </thead>

          <tbody>
            {validData.map((entry, index) => (
              <tr key={`${entry.date}-${index}`}>
                <td>{formatDate(entry.date)}</td>
                <td>{entry.wpm.toFixed(1)}</td>
                <td>{entry.accuracy.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-ink-soft">
        WPM uses the left axis. Accuracy uses the right axis.
      </p>
    </section>
  );
}
