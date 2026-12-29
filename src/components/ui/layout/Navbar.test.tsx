import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { Navbar } from './Navbar';

function renderNavbar(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Navbar />
    </MemoryRouter>,
  );
}

describe('Navbar', () => {
  it('renders the wordmark, primary links, and CTA', () => {
    renderNavbar();

    expect(
      screen.getByRole('link', { name: 'TypeSeekho home' }),
    ).toHaveAttribute('href', '/');

    expect(
      screen.getByRole('navigation', { name: 'Primary navigation' }),
    ).toBeInTheDocument();

    for (const label of ['Learn', 'Practice', 'Play', 'Test', 'Progress']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }

    expect(
      screen.getByRole('link', { name: 'Start learning' }),
    ).toHaveAttribute('href', '/learn');
  });

  it('marks the current navigation link as active', () => {
    renderNavbar('/practice');

    expect(screen.getByRole('link', { name: 'Practice' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    expect(screen.getByRole('link', { name: 'Practice' })).toHaveClass(
      'bg-surface-tint',
      'text-primary',
    );

    expect(screen.getByRole('link', { name: 'Play' })).not.toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('keeps Learn active on a lesson route', () => {
    renderNavbar('/learn/2');

    expect(screen.getByRole('link', { name: 'Learn' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('updates the active link when navigating between routes', async () => {
    const user = userEvent.setup();

    renderNavbar('/learn');

    expect(screen.getByRole('link', { name: 'Learn' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await user.click(screen.getByRole('link', { name: 'Play' }));

    expect(screen.getByRole('link', { name: 'Play' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    expect(screen.getByRole('link', { name: 'Learn' })).not.toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('provides visible keyboard focus styling', () => {
    renderNavbar();

    expect(screen.getByRole('link', { name: 'Practice' })).toHaveClass(
      'focus-visible:shadow-[var(--focus-ring)]',
    );

    expect(screen.getByRole('link', { name: 'Start learning' })).toHaveClass(
      'focus-visible:shadow-[var(--focus-ring)]',
    );
  });
});
