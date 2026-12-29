import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProgressChart } from './ProgressChart';

const sampleData = [
  {
    date: '2026-12-20',
    wpm: 25,
    accuracy: 88,
  },
  {
    date: '2026-12-21',
    wpm: 32,
    accuracy: 91,
  },
  {
    date: '2026-12-22',
    wpm: 40,
    accuracy: 96,
  },
];

describe('ProgressChart', () => {
  it('renders the chart heading and session data table', () => {
    render(<ProgressChart data={sampleData} />);

    expect(
      screen.getByRole('heading', {
        name: 'Speed and accuracy trends',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('table', {
        name: /speed and accuracy trends/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('25.0')).toBeInTheDocument();
    expect(screen.getByText('32.0')).toBeInTheDocument();
    expect(screen.getByText('40.0')).toBeInTheDocument();
  });

  it('renders the empty state when there is no history', () => {
    render(<ProgressChart data={[]} />);

    expect(screen.getByText('No typing history yet')).toBeInTheDocument();

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('filters invalid chart entries', () => {
    render(
      <ProgressChart
        data={[
          ...sampleData,
          {
            date: '2026-12-23',
            wpm: Number.NaN,
            accuracy: 90,
          },
        ]}
      />,
    );

    expect(screen.getByText('40.0')).toBeInTheDocument();
    expect(screen.queryByText('NaN')).not.toBeInTheDocument();
  });

  it('supports a custom chart title', () => {
    render(<ProgressChart data={sampleData} title="My typing performance" />);

    expect(
      screen.getByRole('heading', {
        name: 'My typing performance',
      }),
    ).toBeInTheDocument();
  });
});
