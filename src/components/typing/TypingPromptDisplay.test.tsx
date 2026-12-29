import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { TypingState } from '../../engine/typingStateMachine';
import { TypingPromptDisplay } from './TypingPromptDisplay';

function createTypingState(overrides: Partial<TypingState> = {}): TypingState {
  return {
    promptText: 'cats',
    cursorPosition: 0,
    enteredChars: [],
    startTime: null,
    errorCount: 0,
    correctedKeystrokes: 0,
    keyOutcomes: {},
    status: 'idle',
    ...overrides,
  };
}

describe('TypingPromptDisplay', () => {
  it('renders the supplied typing prompt', () => {
    render(
      <TypingPromptDisplay
        state={createTypingState({ promptText: 'hello world' })}
      />,
    );

    expect(screen.getByLabelText('Typing prompt')).toBeInTheDocument();

    expect(screen.getByTestId('typing-char-0')).toHaveTextContent('h');
    expect(screen.getByTestId('typing-char-10')).toHaveTextContent('d');
  });

  it('applies correct, incorrect, current, and pending character classes', () => {
    render(
      <TypingPromptDisplay
        state={createTypingState({
          promptText: 'cats',
          enteredChars: ['c', 'x'],
          cursorPosition: 2,
          errorCount: 1,
          status: 'running',
        })}
      />,
    );

    expect(screen.getByTestId('typing-char-0')).toHaveAttribute(
      'data-state',
      'correct',
    );
    expect(screen.getByTestId('typing-char-0')).toHaveClass(
      'typing-char-correct',
    );

    expect(screen.getByTestId('typing-char-1')).toHaveAttribute(
      'data-state',
      'incorrect',
    );
    expect(screen.getByTestId('typing-char-1')).toHaveClass(
      'typing-char-incorrect',
    );
    expect(screen.getByTestId('typing-char-1')).toHaveTextContent('x');

    expect(screen.getByTestId('typing-char-2')).toHaveAttribute(
      'data-state',
      'current',
    );
    expect(screen.getByTestId('typing-char-2')).toHaveClass(
      'typing-char-current',
    );

    expect(screen.getByTestId('typing-char-3')).toHaveAttribute(
      'data-state',
      'pending',
    );
    expect(screen.getByTestId('typing-char-3')).toHaveClass(
      'typing-char-pending',
    );
  });

  it('renders an animated caret before the current character', () => {
    render(
      <TypingPromptDisplay state={createTypingState({ cursorPosition: 1 })} />,
    );

    const currentCharacter = screen.getByTestId('typing-char-1');
    const caret = currentCharacter.querySelector('.typing-caret');

    expect(caret).not.toBeNull();
    expect(caret).toHaveClass('animate-pulse');
  });

  it('shows a visible indicator when a space is typed incorrectly', () => {
    render(
      <TypingPromptDisplay
        state={createTypingState({
          promptText: 'a b',
          enteredChars: ['a', 'x'],
          cursorPosition: 2,
          errorCount: 1,
          status: 'running',
        })}
      />,
    );

    const missedSpace = screen.getByTestId('typing-char-1');

    expect(missedSpace).toHaveAttribute('data-state', 'incorrect');
    expect(missedSpace).toHaveTextContent('·');
    expect(missedSpace).toHaveAttribute(
      'aria-label',
      'Missed space at position 2',
    );
  });

  it('renders the caret after the final character when typing is complete', () => {
    render(
      <TypingPromptDisplay
        state={createTypingState({
          promptText: 'hi',
          enteredChars: ['h', 'i'],
          cursorPosition: 2,
          status: 'completed',
        })}
      />,
    );

    expect(screen.getByTestId('typing-end-cursor')).toBeInTheDocument();
  });
});
