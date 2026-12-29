import type { HTMLAttributes } from 'react';

import { cn } from '../../lib/utils';

export type BadgeVariant =
  'default' | 'beginner' | 'current' | 'completed' | 'locked' | 'newBest';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-surface-tint text-ink border-border',
  beginner: 'bg-surface-tint text-ink border-border',
  current: 'bg-primary text-white border-primary',
  completed: 'bg-[#e7f3e9] text-[#205b35] border-[#b8d8bf]',
  locked: 'bg-[#f0f0ed] text-[#53584f] border-[#dcddd4]',
  newBest: 'bg-[#eef5c9] text-[#354516] border-[#d5e59b]',
};

export function Badge({
  variant = 'default',
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      data-variant={variant}
      className={cn(
        'inline-flex w-fit items-center rounded-full border px-2.5 py-1',
        'text-xs font-semibold leading-none tracking-wide',
        variantClasses[variant],
        className,
      )}
    />
  );
}
