import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { HelpPage } from './HelpPage';

function renderHelpPage() {
  return render(
    <MemoryRouter>
      <HelpPage />
    </MemoryRouter>,
  );
}

describe('HelpPage', () => {
  it('renders the finger guide and home-row instructions', () => {
    renderHelpPage();

    expect(
      screen.getByRole('heading', {
        name: 'Master your finger placement.',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Find your home row',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(/F and J bumps/i)).toBeInTheDocument();
  });

  it('shows the assigned finger for the initially selected F key', () => {
    renderHelpPage();

    expect(screen.getByText(/SELECTED KEY: F/i)).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Left Index',
      }),
    ).toBeInTheDocument();
  });

  it('updates the finger description when another key is selected', () => {
    renderHelpPage();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Select key J, Right Index',
      }),
    );

    expect(screen.getByText(/SELECTED KEY: J/i)).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Right Index',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Your right index finger covers Y, U, H, J, N, and M/i),
    ).toBeInTheDocument();
  });

  it('supports selecting the space bar with a thumb', () => {
    renderHelpPage();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Select key Space, Thumb',
      }),
    );

    expect(screen.getByText(/SELECTED KEY: Space/i)).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Thumb',
      }),
    ).toBeInTheDocument();
  });
});
