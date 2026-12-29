import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LiveStatsBar } from './LiveStatsBar';

describe('LiveStatsBar', () => {
  const defaultProps = {
    grossWpm: 65,
    accuracy: 98.5,
    timeMs: 125000,
    errorCount: 3,
  };

  it('renders all four live statistics', () => {
    render(<LiveStatsBar {...defaultProps} />);

    expect(screen.getByTestId('stat-gross-wpm')).toHaveTextContent('65');
    expect(screen.getByTestId('stat-accuracy')).toHaveTextContent('99%');
    expect(screen.getByTestId('stat-time')).toHaveTextContent('02:05');
    expect(screen.getByTestId('stat-errors')).toHaveTextContent('3');
  });

  it('updates statistics when new props are received', () => {
    const { rerender } = render(<LiveStatsBar {...defaultProps} />);

    rerender(
      <LiveStatsBar
        grossWpm={72}
        accuracy={96}
        timeMs={180000}
        errorCount={5}
      />,
    );

    expect(screen.getByTestId('stat-gross-wpm')).toHaveTextContent('72');
    expect(screen.getByTestId('stat-accuracy')).toHaveTextContent('96%');
    expect(screen.getByTestId('stat-time')).toHaveTextContent('03:00');
    expect(screen.getByTestId('stat-errors')).toHaveTextContent('5');
  });

  it('uses tabular numerals for stable number alignment', () => {
    render(<LiveStatsBar {...defaultProps} />);

    const statElements = [
      screen.getByTestId('stat-gross-wpm'),
      screen.getByTestId('stat-accuracy'),
      screen.getByTestId('stat-time'),
      screen.getByTestId('stat-errors'),
    ];

    statElements.forEach((element) => {
      expect(element).toHaveClass('tabular-nums');
      expect(element).toHaveStyle({
        fontVariantNumeric: 'tabular-nums',
      });
    });
  });

  it('displays elapsed time by default', () => {
    render(<LiveStatsBar {...defaultProps} />);

    expect(screen.getByText('Elapsed Time')).toBeInTheDocument();
  });

  it('supports countdown mode', () => {
    render(
      <LiveStatsBar {...defaultProps} timeMs={60000} timeMode="countdown" />,
    );

    expect(screen.getByText('Time Remaining')).toBeInTheDocument();
    expect(screen.getByTestId('stat-time')).toHaveTextContent('01:00');
  });

  it('formats zero values correctly', () => {
    render(
      <LiveStatsBar grossWpm={0} accuracy={0} timeMs={0} errorCount={0} />,
    );

    expect(screen.getByTestId('stat-gross-wpm')).toHaveTextContent('0');
    expect(screen.getByTestId('stat-accuracy')).toHaveTextContent('0%');
    expect(screen.getByTestId('stat-time')).toHaveTextContent('00:00');
    expect(screen.getByTestId('stat-errors')).toHaveTextContent('0');
  });
});
