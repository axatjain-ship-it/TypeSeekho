import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from './Badge';

describe('Badge', () => {
  it('renders the supplied content', () => {
    render(<Badge>BEGINNER</Badge>);

    expect(screen.getByText('BEGINNER')).toBeInTheDocument();
  });

  it('uses the default surface and text classes', () => {
    render(<Badge data-testid="badge">LESSON</Badge>);

    expect(screen.getByTestId('badge')).toHaveClass(
      'bg-surface-tint',
      'text-ink',
      'border-border',
      'rounded-full',
    );
  });

  it.each([
    ['beginner', 'BEGINNER', 'bg-surface-tint', 'text-ink'],
    ['current', 'CURRENT LESSON', 'bg-primary', 'text-white'],
    ['completed', 'COMPLETED', 'bg-[#e7f3e9]', 'text-[#205b35]'],
    ['locked', 'LOCKED', 'bg-[#f0f0ed]', 'text-[#53584f]'],
    ['newBest', 'NEW BEST', 'bg-[#eef5c9]', 'text-[#354516]'],
  ] as const)(
    'renders the %s variant with its text and color classes',
    (variant, label, backgroundClass, textClass) => {
      render(
        <Badge variant={variant} data-testid="badge">
          {label}
        </Badge>,
      );

      expect(screen.getByTestId('badge')).toHaveTextContent(label);
      expect(screen.getByTestId('badge')).toHaveClass(
        backgroundClass,
        textClass,
      );
      expect(screen.getByTestId('badge')).toHaveAttribute(
        'data-variant',
        variant,
      );
    },
  );

  it('allows custom classes and attributes', () => {
    render(
      <Badge className="custom-badge" title="Lesson status">
        COMPLETED
      </Badge>,
    );

    const badge = screen.getByText('COMPLETED');

    expect(badge).toHaveClass('custom-badge');
    expect(badge).toHaveAttribute('title', 'Lesson status');
  });
});
