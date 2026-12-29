import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button';

describe('Button', () => {
  it('renders all four variants', () => {
    const { container } = render(
      <>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="tertiary">Tertiary</Button>
        <Button variant="danger">Danger</Button>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass(
      'bg-primary',
    );
    expect(screen.getByRole('button', { name: 'Secondary' })).toHaveClass(
      'bg-surface',
    );
    expect(screen.getByRole('button', { name: 'Tertiary' })).toHaveClass(
      'bg-transparent',
    );
    expect(screen.getByRole('button', { name: 'Danger' })).toHaveClass(
      'bg-error',
    );

    expect(container.querySelectorAll('button')).toHaveLength(4);
  });

  it.each(['sm', 'md', 'lg'] as const)(
    'has a minimum 44px touch target at size %s',
    (size) => {
      render(<Button size={size}>Continue</Button>);

      expect(screen.getByRole('button')).toHaveClass('min-h-[44px]');
    },
  );

  it('includes a visible keyboard focus style', () => {
    render(<Button>Continue</Button>);

    expect(screen.getByRole('button')).toHaveClass(
      'focus-visible:outline-none',
      'focus-visible:shadow-[var(--focus-ring)]',
    );
  });

  it('does not trigger clicks when disabled', () => {
    const onClick = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Continue
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Continue' });

    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disables itself while loading', () => {
    render(<Button loading>Saving</Button>);

    const button = screen.getByRole('button', { name: 'Saving' });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
