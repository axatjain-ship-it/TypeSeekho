import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import { routeObjects } from './router';

const routes = [
  '/',
  '/learn',
  '/learn/3',
  '/practice',
  '/play',
  '/play/catch-the-letter',
  '/play/rocket-typing',
  '/test',
  '/progress',
  '/help',
  '/privacy',
];

describe('Application routes', () => {
  afterEach(() => {
    cleanup();
  });

  it.each(routes)('renders the page for %s', async (path) => {
    const router = createMemoryRouter(routeObjects, {
      initialEntries: [path],
    });

    render(<RouterProvider router={router} />);

    const headings = await screen.findAllByRole(
      'heading',
      {},
      { timeout: 5000 },
    );

    expect(headings.length).toBeGreaterThan(0);
  });

  it('renders a not-found page for unknown routes', async () => {
    const router = createMemoryRouter(routeObjects, {
      initialEntries: ['/this-route-does-not-exist'],
    });

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', {}, { timeout: 5000 }),
    ).toBeInTheDocument();
  });
});
