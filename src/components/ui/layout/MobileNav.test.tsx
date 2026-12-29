import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { MobileNav } from './MobileNav';

function LocationProbe() {
  const { pathname } = useLocation();

  return <output data-testid="current-path">{pathname}</output>;
}

function renderMobileNav(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <MobileNav />
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('MobileNav', () => {
  it('renders all six navigation links', () => {
    renderMobileNav();

    const navigation = screen.getByRole('navigation', {
      name: 'Mobile navigation',
    });

    expect(navigation).toBeInTheDocument();

    for (const label of [
      'Home',
      'Learn',
      'Practice',
      'Play',
      'Test',
      'Progress',
    ]) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('uses mobile-only visibility and adequate tap targets', () => {
    renderMobileNav();

    const navigation = screen.getByRole('navigation', {
      name: 'Mobile navigation',
    });

    expect(navigation).toHaveClass('md:hidden');

    for (const label of [
      'Home',
      'Learn',
      'Practice',
      'Play',
      'Test',
      'Progress',
    ]) {
      expect(screen.getByRole('link', { name: label })).toHaveClass('min-h-14');
    }
  });

  it('marks the current route as active', () => {
    renderMobileNav('/practice');

    expect(screen.getByRole('link', { name: 'Practice' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('navigates when a mobile link is clicked', async () => {
    const user = userEvent.setup();

    renderMobileNav('/');

    await user.click(screen.getByRole('link', { name: 'Learn' }));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/learn');

    await user.click(screen.getByRole('link', { name: 'Practice' }));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/practice');

    await user.click(screen.getByRole('link', { name: 'Play' }));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/play');

    await user.click(screen.getByRole('link', { name: 'Test' }));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/test');

    await user.click(screen.getByRole('link', { name: 'Progress' }));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/progress');

    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/');
  });
});
