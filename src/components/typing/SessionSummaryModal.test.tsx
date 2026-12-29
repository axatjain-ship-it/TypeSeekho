import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SessionSummaryModal } from './SessionSummaryModal';

describe('SessionSummaryModal', () => {
  const defaultProps = {
    netWpm: 58,
    grossWpm: 65,
    accuracy: 96.5,
    stars: 3,
    keyOutcomes: {
      a: { correct: 12, incorrect: 2, corrected: 1 },
      s: { correct: 8, incorrect: 1, corrected: 0 },
      d: { correct: 10, incorrect: 0, corrected: 0 },
    },
    onTryAgain: vi.fn(),
    onContinue: vi.fn(),
  };

  it('renders the session summary metrics correctly', () => {
    render(<SessionSummaryModal {...defaultProps} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Exercise Completed!')).toBeInTheDocument();

    expect(screen.getByTestId('summary-net-wpm')).toHaveTextContent('58');
    expect(screen.getByTestId('summary-gross-wpm')).toHaveTextContent('65');
    expect(screen.getByTestId('summary-accuracy')).toHaveTextContent('96.5%');
  });

  it('renders the correct lesson star rating', () => {
    render(<SessionSummaryModal {...defaultProps} />);

    expect(screen.getByTestId('summary-stars')).toBeInTheDocument();
    expect(
      screen.getByLabelText('Lesson rating: 3 out of 3 stars'),
    ).toBeInTheDocument();
  });

  it('does not show a star rating when stars are not provided', () => {
    const propsWithoutStars = {
      netWpm: defaultProps.netWpm,
      grossWpm: defaultProps.grossWpm,
      accuracy: defaultProps.accuracy,
      keyOutcomes: defaultProps.keyOutcomes,
      onTryAgain: defaultProps.onTryAgain,
      onContinue: defaultProps.onContinue,
    };

    render(<SessionSummaryModal {...propsWithoutStars} />);

    expect(screen.queryByTestId('summary-stars')).not.toBeInTheDocument();
  });

  it('shows keys requiring attention in descending error order', () => {
    render(<SessionSummaryModal {...defaultProps} />);

    const attentionKeys = screen.getByTestId('attention-keys');

    expect(attentionKeys).toHaveTextContent('a');
    expect(attentionKeys).toHaveTextContent('2 errors');
    expect(attentionKeys).toHaveTextContent('s');
    expect(attentionKeys).toHaveTextContent('1 error');

    const keyItems = Array.from(attentionKeys.children);

    expect(keyItems[0]).toHaveTextContent('a');
    expect(keyItems[1]).toHaveTextContent('s');
    expect(keyItems).toHaveLength(2);
  });

  it('shows a positive message when there are no incorrect keys', () => {
    render(
      <SessionSummaryModal
        {...defaultProps}
        keyOutcomes={{
          a: { correct: 10, incorrect: 0, corrected: 0 },
        }}
      />,
    );

    expect(screen.getByTestId('no-attention-keys')).toBeInTheDocument();
  });

  it('calls onTryAgain when Try Again is clicked', () => {
    const onTryAgain = vi.fn();

    render(<SessionSummaryModal {...defaultProps} onTryAgain={onTryAgain} />);

    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));

    expect(onTryAgain).toHaveBeenCalledTimes(1);
  });

  it('calls onContinue when the primary action is clicked', () => {
    const onContinue = vi.fn();

    render(<SessionSummaryModal {...defaultProps} onContinue={onContinue} />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Next Lesson / Continue' }),
    );

    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('supports a custom continue button label', () => {
    render(
      <SessionSummaryModal
        {...defaultProps}
        continueLabel="Continue Practice"
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Continue Practice' }),
    ).toBeInTheDocument();
  });

  it('renders the summary actions inside the dialog', () => {
    render(<SessionSummaryModal {...defaultProps} />);

    const dialog = screen.getByRole('dialog');
    const tryAgainButton = screen.getByRole('button', {
      name: 'Try Again',
    });
    const continueButton = screen.getByRole('button', {
      name: 'Next Lesson / Continue',
    });

    expect(dialog).toContainElement(tryAgainButton);
    expect(dialog).toContainElement(continueButton);
  });

  it('does not dismiss the completed exercise on Escape without a dismiss handler', () => {
    render(<SessionSummaryModal {...defaultProps} />);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('calls onDismiss when Escape is pressed and a dismiss handler exists', () => {
    const onDismiss = vi.fn();

    render(<SessionSummaryModal {...defaultProps} onDismiss={onDismiss} />);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
