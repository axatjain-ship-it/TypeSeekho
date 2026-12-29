import type { HTMLAttributes } from 'react';

import { cn } from '../../lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'tinted';
  interactive?: boolean;
}

export function Card({
  variant = 'default',
  interactive = false,
  className,
  tabIndex,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      tabIndex={interactive ? (tabIndex ?? 0) : tabIndex}
      data-variant={variant}
      className={cn(
        'rounded-card border border-border',
        variant === 'default' ? 'bg-surface' : 'bg-surface-tint',
        interactive && [
          'cursor-pointer transition-colors duration-150',
          'hover:border-primary/40 hover:shadow-sm',
          'focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]',
        ],
        className,
      )}
    />
  );
}

export type CardSectionProps = HTMLAttributes<HTMLDivElement>;

export function CardHeader({ className, ...props }: CardSectionProps) {
  return (
    <div {...props} className={cn('flex flex-col gap-1 p-6', className)} />
  );
}

export type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;

export function CardTitle({ className, ...props }: CardTitleProps) {
  return (
    <h3
      {...props}
      className={cn('text-lg font-semibold leading-tight text-ink', className)}
    />
  );
}

export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export function CardDescription({ className, ...props }: CardDescriptionProps) {
  return (
    <p
      {...props}
      className={cn('text-sm leading-6 text-ink-soft', className)}
    />
  );
}

export function CardContent({ className, ...props }: CardSectionProps) {
  return <div {...props} className={cn('px-6 pb-6', className)} />;
}
