import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('exposes accessible progress values and a text counterpart', () => {
    render(
      <ProgressBar
        label="Lesson progress"
        value={4}
        max={10}
        formatText={(value, max) => `${value} of ${max} lessons completed`}
      />,
    );

    const progress = screen.getByRole('progressbar', {
      name: 'Lesson progress',
    });

    expect(progress).toHaveAttribute('aria-valuenow', '4');
    expect(progress).toHaveAttribute('aria-valuemin', '0');
    expect(progress).toHaveAttribute('aria-valuemax', '10');
    expect(screen.getByText('4 of 10 lessons completed')).toBeInTheDocument();
  });

  it('clamps the value to the allowed range', () => {
    render(<ProgressBar label="Progress" value={120} max={100} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
    expect(screen.getByTestId('progress-text')).toHaveTextContent(
      '100% complete',
    );
  });

  it('supports zero progress', () => {
    render(<ProgressBar label="Progress" value={0} max={10} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
  });
});
