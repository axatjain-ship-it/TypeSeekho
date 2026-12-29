import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StepIndicator } from './StepIndicator';

describe('StepIndicator', () => {
  it('renders all steps and marks the current step accessibly', () => {
    render(<StepIndicator currentStep={2} totalSteps={4} />);

    expect(screen.getByRole('navigation')).toHaveAttribute(
      'aria-label',
      'Progress through steps',
    );

    expect(screen.getByLabelText('Step 1, completed')).toBeInTheDocument();
    expect(screen.getByLabelText('Step 2, current')).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByLabelText('Step 3')).toBeInTheDocument();
    expect(screen.getByLabelText('Step 4')).toBeInTheDocument();
    expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
  });

  it('supports a custom accessible label', () => {
    render(
      <StepIndicator
        currentStep={1}
        totalSteps={3}
        label="Typing lesson steps"
      />,
    );

    expect(screen.getByRole('navigation')).toHaveAttribute(
      'aria-label',
      'Typing lesson steps',
    );
  });
});
