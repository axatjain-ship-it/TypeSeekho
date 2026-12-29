import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './Card';

describe('Card components', () => {
  it('renders the expected semantic structure', () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Daily practice</CardTitle>
          <CardDescription>Improve your accuracy.</CardDescription>
        </CardHeader>
        <CardContent>Start a lesson.</CardContent>
      </Card>,
    );

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Daily practice',
    );
    expect(screen.getByText('Improve your accuracy.').tagName).toBe('P');
    expect(screen.getByText('Start a lesson.')).toBeInTheDocument();

    expect(container.querySelector('h3')).not.toBeNull();
    expect(container.querySelector('p')).not.toBeNull();
    expect(container.querySelectorAll('div')).toHaveLength(3);
  });

  it('uses the standard surface and border classes by default', () => {
    render(<Card data-testid="card">Standard card</Card>);

    expect(screen.getByTestId('card')).toHaveClass(
      'bg-surface',
      'border',
      'border-border',
      'rounded-card',
    );
  });

  it('supports the tinted surface variant', () => {
    render(
      <Card variant="tinted" data-testid="card">
        Tinted card
      </Card>,
    );

    expect(screen.getByTestId('card')).toHaveClass('bg-surface-tint');
    expect(screen.getByTestId('card')).toHaveAttribute(
      'data-variant',
      'tinted',
    );
  });

  it('adds hover and keyboard focus styles when interactive', () => {
    render(
      <Card interactive data-testid="card">
        Interactive card
      </Card>,
    );

    expect(screen.getByTestId('card')).toHaveAttribute('tabindex', '0');
    expect(screen.getByTestId('card')).toHaveClass(
      'cursor-pointer',
      'hover:border-primary/40',
      'focus-visible:shadow-[var(--focus-ring)]',
    );
  });

  it('allows custom classes on card sections', () => {
    render(
      <Card>
        <CardHeader className="custom-header">
          <CardTitle className="custom-title">Practice</CardTitle>
        </CardHeader>
        <CardContent className="custom-content">Lesson details</CardContent>
      </Card>,
    );

    expect(screen.getByText('Practice')).toHaveClass('custom-title');
    expect(screen.getByText('Lesson details')).toHaveClass('custom-content');
  });
});
