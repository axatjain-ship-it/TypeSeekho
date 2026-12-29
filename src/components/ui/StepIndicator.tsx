import { cn } from '../../lib/utils';

export interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  className?: string;
  label?: string;
}

export function StepIndicator({
  currentStep,
  totalSteps,
  className,
  label = 'Progress through steps',
}: StepIndicatorProps) {
  const safeTotal = Number.isFinite(totalSteps)
    ? Math.max(0, Math.floor(totalSteps))
    : 0;
  const safeCurrent = Number.isFinite(currentStep)
    ? Math.min(Math.max(Math.floor(currentStep), 0), safeTotal)
    : 0;

  return (
    <nav
      aria-label={label}
      className={cn('flex items-center gap-2', className)}
    >
      {Array.from({ length: safeTotal }, (_, index) => {
        const step = index + 1;
        const isComplete = step < safeCurrent;
        const isCurrent = step === safeCurrent;

        return (
          <span
            key={step}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`Step ${step}${isComplete ? ', completed' : isCurrent ? ', current' : ''}`}
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center',
              'rounded-full border text-sm font-semibold',
              isComplete && 'border-primary bg-primary text-white',
              isCurrent &&
                'border-primary bg-surface text-primary ring-2 ring-primary/20',
              !isComplete &&
                !isCurrent &&
                'border-border bg-surface-tint text-ink-soft',
            )}
          >
            {step}
          </span>
        );
      })}
      <span className="sr-only">
        Step {safeCurrent} of {safeTotal}
      </span>
    </nav>
  );
}
