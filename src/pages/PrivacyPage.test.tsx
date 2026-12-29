import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockTable } = vi.hoisted(() => {
  const table = {
    name: 'lessonProgress',
    toArray: vi.fn().mockResolvedValue([]),
    clear: vi.fn().mockResolvedValue(undefined),
  };

  return {
    mockTable: table,
  };
});

vi.mock('../db', () => ({
  db: {
    tables: [mockTable],
  },
}));

import { PrivacyPage } from './PrivacyPage';

describe('PrivacyPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockTable.toArray.mockResolvedValue([]);
    mockTable.clear.mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders the privacy heading and local-first explanation', () => {
    render(<PrivacyPage />);

    expect(
      screen.getByRole('heading', {
        name: 'Your data stays yours.',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(/local-first approach/i)).toBeInTheDocument();

    expect(screen.getAllByText(/IndexedDB/i).length).toBeGreaterThan(0);
  });

  it('explains what learning information is stored', () => {
    render(<PrivacyPage />);

    expect(
      screen.getByRole('heading', {
        name: /What information is stored\?/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Lesson progress',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Practice sessions',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Typing tests',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Game sessions',
      }),
    ).toBeInTheDocument();
  });

  it('explains that typed text is not sent to a TypeSeekho backend', () => {
    render(<PrivacyPage />);

    expect(
      screen.getByRole('heading', {
        name: /Your keystrokes stay in the browser/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getAllByText(/TypeSeekho backend/i).length).toBeGreaterThan(
      0,
    );
  });

  it('shows the data export option', () => {
    render(<PrivacyPage />);

    expect(
      screen.getByRole('heading', {
        name: 'Export your data',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /Download my data/i,
      }),
    ).toBeInTheDocument();
  });

  it('does not clear data when the user cancels confirmation', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(<PrivacyPage />);

    fireEvent.click(
      screen.getByRole('button', {
        name: /Clear all my data/i,
      }),
    );

    expect(confirmSpy).toHaveBeenCalled();
    expect(mockTable.clear).not.toHaveBeenCalled();
  });

  it('clears local data after the user confirms', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<PrivacyPage />);

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', {
          name: /Clear all my data/i,
        }),
      );
    });

    expect(mockTable.clear).toHaveBeenCalledTimes(1);

    expect(
      await screen.findByText(
        /All your local TypeSeekho data has been cleared/i,
      ),
    ).toBeInTheDocument();
  });
});
