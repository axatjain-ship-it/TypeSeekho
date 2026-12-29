import * as ProgressPrimitive from '@radix-ui/react-progress';
import type { ComponentProps } from 'react';

import { cn } from '../../lib/utils';

export interface ProgressBarProps extends Omit<
  ComponentProps<typeof ProgressPrimitive.Root>,
  'value' | 'max' | 'children'
> {
  value: number;
  max?: number;
  label: string;
  showText?: boolean;
  formatText?: (value: number, max: number) => string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showText = true,
  formatText,
  className,
  ...props
}: ProgressBarProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), safeMax)
    : 0;
  const percentage = (safeValue / safeMax) * 100;

  const text =
    formatText?.(safeValue, safeMax) ?? `${Math.round(percentage)}% complete`;

  return (
    <div className="w-full">
      {showText && (
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-ink">{label}</span>
          <span className="text-sm text-ink-soft" data-testid="progress-text">
            {text}
          </span>
        </div>
      )}

      <ProgressPrimitive.Root
        {...props}
        value={safeValue}
        max={safeMax}
        aria-label={label}
        className={cn(
          'relative h-2 w-full overflow-hidden rounded-full',
          'bg-surface-tint',
          className,
        )}
      >
        <ProgressPrimitive.Indicator
          className={cn(
            'h-full w-full flex-1 rounded-full bg-primary',
            'transition-transform duration-300 ease-out',
          )}
          style={{ transform: `translateX(-${100 - percentage}%)` }}
        />
      </ProgressPrimitive.Root>
    </div>
  );
}
