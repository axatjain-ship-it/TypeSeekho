import { describe, expect, it } from 'vitest';

import { cn } from './utils';

describe('cn utility', () => {
  it('merges conflicting Tailwind classes', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('preserves non-conflicting classes', () => {
    expect(cn('bg-paper', 'rounded-card')).toBe('bg-paper rounded-card');
  });

  it('supports conditional class values', () => {
    const shouldHide = false;

    expect(cn('text-sm', shouldHide && 'hidden', 'text-lg')).toBe('text-lg');
  });

  it('handles empty inputs', () => {
    expect(cn()).toBe('');
  });
});
