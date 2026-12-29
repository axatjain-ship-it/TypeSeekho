import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TypingExerciseCanvas } from './TypingExerciseCanvas';

describe('TypingExerciseCanvas', () => {
  it('renders the typing exercise components', () => {
    render(<TypingExerciseCanvas promptText="hello" />);

    expect(
      screen.getByRole('region', { name: 'Live typing statistics' }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Typing prompt')).toBeInTheDocument();

    expect(
      screen.getByRole('region', { name: 'Virtual QWERTY keyboard' }),
    ).toBeInTheDocument();
  });

  it('transitions to the summary when the prompt is completed', () => {
    render(
      <TypingExerciseCanvas promptText="hi" showVirtualKeyboard={false} />,
    );

    fireEvent.keyDown(window, { key: 'h' });
    fireEvent.keyDown(window, { key: 'i' });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Exercise Completed!')).toBeInTheDocument();

    expect(screen.getByTestId('summary-gross-wpm')).toBeInTheDocument();
    expect(screen.getByTestId('summary-net-wpm')).toBeInTheDocument();
    expect(screen.getByTestId('summary-accuracy')).toHaveTextContent('100.0%');
  });

  it('restarts the exercise when Try Again is clicked', () => {
    render(
      <TypingExerciseCanvas promptText="hi" showVirtualKeyboard={false} />,
    );

    fireEvent.keyDown(window, { key: 'h' });
    fireEvent.keyDown(window, { key: 'i' });

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('typing-char-0')).toHaveAttribute(
      'data-state',
      'current',
    );
  });

  it('calls onContinue when the summary continue action is clicked', () => {
    const onContinue = vi.fn();

    render(
      <TypingExerciseCanvas
        promptText="ok"
        showVirtualKeyboard={false}
        onContinue={onContinue}
        continueLabel="Continue Practice"
      />,
    );

    fireEvent.keyDown(window, { key: 'o' });
    fireEvent.keyDown(window, { key: 'k' });

    fireEvent.click(screen.getByRole('button', { name: 'Continue Practice' }));

    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('hides the virtual keyboard when showVirtualKeyboard is false', () => {
    render(
      <TypingExerciseCanvas promptText="hello" showVirtualKeyboard={false} />,
    );

    expect(
      screen.queryByRole('region', { name: 'Virtual QWERTY keyboard' }),
    ).not.toBeInTheDocument();

    expect(screen.getByLabelText('Typing prompt')).toBeInTheDocument();
  });

  it('displays the lesson star rating when stars are provided', () => {
    render(
      <TypingExerciseCanvas
        promptText="go"
        showVirtualKeyboard={false}
        stars={3}
      />,
    );

    fireEvent.keyDown(window, { key: 'g' });
    fireEvent.keyDown(window, { key: 'o' });

    expect(
      screen.getByLabelText('Lesson rating: 3 out of 3 stars'),
    ).toBeInTheDocument();
  });
});
