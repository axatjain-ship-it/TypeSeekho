import { useEffect, useRef } from 'react';

import type { TypingState } from '../../engine/typingStateMachine';

interface TypingPromptDisplayProps {
  state: TypingState;
}

type CharacterStatus = 'correct' | 'incorrect' | 'current' | 'pending';

const CHARACTER_CLASSES: Record<CharacterStatus, string> = {
  correct: 'typing-char-correct text-emerald-600',
  incorrect:
    'typing-char-incorrect text-red-600 underline decoration-red-400 decoration-2 underline-offset-4',
  current: 'typing-char-current rounded-sm bg-blue-100 text-slate-900',
  pending: 'typing-char-pending text-slate-400',
};

export function TypingPromptDisplay({ state }: TypingPromptDisplayProps) {
  const activeCharacterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    activeCharacterRef.current?.scrollIntoView?.({
      behavior: 'smooth',
      block: 'center',
      inline: 'nearest',
    });
  }, [state.cursorPosition]);

  const getCharacterStatus = (index: number): CharacterStatus => {
    if (index < state.cursorPosition) {
      return state.enteredChars[index] === state.promptText[index]
        ? 'correct'
        : 'incorrect';
    }

    if (index === state.cursorPosition) {
      return 'current';
    }

    return 'pending';
  };

  return (
    <section
      aria-label="Typing prompt"
      className="w-full rounded-xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      <div
        className="max-h-64 overflow-y-auto"
        data-testid="typing-prompt-scroll-container"
      >
        <p
          className="whitespace-pre-wrap break-words font-mono text-xl leading-relaxed tracking-wide sm:text-2xl"
          style={{
            fontFamily: '"JetBrains Mono", "IBM Plex Mono", monospace',
          }}
        >
          {Array.from(state.promptText).map((expectedChar, index) => {
            const status = getCharacterStatus(index);
            const enteredChar = state.enteredChars[index];
            const missedSpace = status === 'incorrect' && expectedChar === ' ';

            const displayedChar = missedSpace
              ? '·'
              : status === 'incorrect'
                ? enteredChar
                : expectedChar;

            return (
              <span
                key={index}
                ref={status === 'current' ? activeCharacterRef : undefined}
                data-testid={`typing-char-${index}`}
                data-state={status}
                data-expected={expectedChar}
                className={CHARACTER_CLASSES[status]}
                aria-label={
                  missedSpace
                    ? `Missed space at position ${index + 1}`
                    : undefined
                }
              >
                {status === 'current' && (
                  <span
                    aria-hidden="true"
                    className="typing-caret mr-px inline-block h-[1.25em] animate-pulse border-l-2 border-blue-500 align-middle"
                  />
                )}
                {displayedChar}
              </span>
            );
          })}

          {state.cursorPosition >= state.promptText.length && (
            <span
              ref={activeCharacterRef}
              data-testid="typing-end-cursor"
              aria-label="End of typing prompt"
              className="typing-caret inline-block h-[1.25em] animate-pulse border-l-2 border-blue-500 align-middle"
            />
          )}
        </p>
      </div>
    </section>
  );
}

export default TypingPromptDisplay;
