import { useMemo, useState } from 'react';

import {
  type FingerAssignment,
  KEYBOARD_LAYOUT,
  type KeyboardFinger,
  type KeyboardKey,
} from '../config/keyboardLayout';

const FINGER_DETAILS: Record<
  KeyboardFinger,
  { description: string; hand: string; instruction: string }
> = {
  'Left Pinky': {
    hand: 'Left hand',
    description: 'Your left little finger.',
    instruction:
      'Reach for Q, A, and Z, along with the number-row and punctuation keys assigned to your left pinky.',
  },
  'Left Ring': {
    hand: 'Left hand',
    description: 'Your left ring finger.',
    instruction:
      'Use this finger for W, S, and X, and their assigned number-row keys.',
  },
  'Left Middle': {
    hand: 'Left hand',
    description: 'Your left middle finger.',
    instruction:
      'Use this finger for E, D, and C, and their assigned number-row keys.',
  },
  'Left Index': {
    hand: 'Left hand',
    description: 'Your left index finger.',
    instruction:
      'Your left index finger covers R, T, F, G, V, and B, plus the assigned number-row keys.',
  },
  'Right Index': {
    hand: 'Right hand',
    description: 'Your right index finger.',
    instruction:
      'Your right index finger covers Y, U, H, J, N, and M, plus the assigned number-row keys.',
  },
  'Right Middle': {
    hand: 'Right hand',
    description: 'Your right middle finger.',
    instruction:
      'Use this finger for I, K, and comma, and their assigned number-row keys.',
  },
  'Right Ring': {
    hand: 'Right hand',
    description: 'Your right ring finger.',
    instruction:
      'Use this finger for O, L, and period, and their assigned number-row keys.',
  },
  'Right Pinky': {
    hand: 'Right hand',
    description: 'Your right little finger.',
    instruction:
      'Your right pinky handles P, semicolon, apostrophe, slash, brackets, and other assigned keys.',
  },
  Thumb: {
    hand: 'Both hands',
    description: 'Use either thumb comfortably.',
    instruction:
      'Use your thumb to press the space bar. Most typists use their preferred thumb.',
  },
};

const FINGER_ORDER: FingerAssignment[] = [
  'Left Pinky',
  'Left Ring',
  'Left Middle',
  'Left Index',
  'Right Index',
  'Right Middle',
  'Right Ring',
  'Right Pinky',
];

function getFingerKeys(finger: KeyboardFinger): string[] {
  return KEYBOARD_LAYOUT.flatMap((row) => row.keys)
    .filter((key) => key.finger === finger)
    .map((key) => key.label);
}

function getKeyStyle(key: KeyboardKey, selected: boolean) {
  const fingerColor = key.colorToken
    ? `var(${key.colorToken})`
    : 'var(--color-primary)';

  return {
    backgroundColor: key.colorToken
      ? `color-mix(in srgb, ${fingerColor} 17%, white)`
      : undefined,
    borderColor: selected ? 'var(--color-primary)' : fingerColor,
    boxShadow: selected
      ? '0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent)'
      : undefined,
  };
}

export function HelpPage() {
  const [selectedKey, setSelectedKey] = useState<KeyboardKey>(() => {
    const homeRow = KEYBOARD_LAYOUT.find((row) => row.id === 'home');
    return (
      homeRow?.keys.find((key) => key.label === 'F') ??
      KEYBOARD_LAYOUT[0].keys[0]
    );
  });

  const selectedFinger = selectedKey.finger;
  const fingerDetails = FINGER_DETAILS[selectedFinger];

  const assignedKeys = useMemo(
    () => getFingerKeys(selectedFinger),
    [selectedFinger],
  );

  return (
    <main className="w-full space-y-12">
      {/* Introduction */}
      <section className="rounded-panel border border-border bg-surface p-6 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          TYPING REFERENCE
        </p>

        <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-5xl">
          Master your finger placement.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-ink-soft">
          Learn which finger belongs on each key, find your home-row position,
          and build comfortable typing habits. Select any key below to explore
          its assigned finger.
        </p>
      </section>

      {/* Home row positioning */}
      <section aria-labelledby="home-row-heading" className="space-y-5">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            START HERE
          </p>
          <h2 id="home-row-heading" className="mt-2 text-2xl font-bold">
            Find your home row
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            The home row is the resting position for your fingers. Return to
            these keys after reaching for other keys.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-panel border border-border bg-surface p-5">
            <p className="text-sm font-semibold text-primary">LEFT HAND</p>
            <p className="mt-3 text-2xl font-bold tracking-[0.3em]">A S D F</p>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Little finger on A, ring finger on S, middle finger on D, and
              index finger on F.
            </p>
          </article>

          <article className="rounded-panel border border-border bg-surface p-5">
            <p className="text-sm font-semibold text-primary">RIGHT HAND</p>
            <p className="mt-3 text-2xl font-bold tracking-[0.3em]">J K L ;</p>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Index finger on J, middle finger on K, ring finger on L, and
              little finger on semicolon.
            </p>
          </article>
        </div>

        <div className="rounded-panel border border-primary/30 bg-surface-tint p-5">
          <div className="flex items-start gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white"
              aria-hidden="true"
            >
              FJ
            </span>
            <div>
              <h3 className="font-bold">Feel the F and J bumps</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                Most standard QWERTY keyboards have small raised marks on F and
                J. Place your index fingers on these bumps without looking down.
                They help you find the home row by touch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive keyboard */}
      <section aria-labelledby="keyboard-heading" className="space-y-5">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            INTERACTIVE EXPLORER
          </p>
          <h2 id="keyboard-heading" className="mt-2 text-2xl font-bold">
            Explore the keyboard
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Select any key to discover which finger should press it. Keys
            assigned to the same finger will be highlighted.
          </p>
        </div>

        <div className="rounded-panel border border-border bg-surface p-3 sm:p-6">
          <div className="space-y-2 overflow-x-auto pb-3">
            <div className="mx-auto flex min-w-[620px] max-w-5xl flex-col gap-2">
              {KEYBOARD_LAYOUT.map((row) => (
                <div
                  key={row.id}
                  aria-label={row.label}
                  className="flex items-stretch justify-center gap-1.5"
                >
                  {row.keys.map((key) => {
                    const isSelected = selectedKey.code === key.code;
                    const isSameFinger = key.finger === selectedFinger;

                    return (
                      <button
                        key={key.code}
                        type="button"
                        aria-label={`Select key ${key.label}, ${key.finger}`}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedKey(key)}
                        style={getKeyStyle(key, isSelected)}
                        className={[
                          'flex min-h-12 min-w-0 flex-1 items-center justify-center rounded-lg border-2 px-1 text-sm font-semibold transition-all',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                          isSameFinger ? 'opacity-100' : 'opacity-65',
                          key.code === 'Space' ? 'flex-[6]' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {key.label}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <p className="mt-2 text-center text-xs text-ink-soft">
            Scroll horizontally on smaller screens to see the full keyboard.
          </p>
        </div>

        <div
          className="rounded-panel border border-border bg-surface p-5 sm:p-6"
          aria-live="polite"
          aria-atomic="true"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            SELECTED KEY: {selectedKey.label}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h3 className="text-2xl font-bold">{selectedFinger}</h3>
            <span className="rounded-full bg-surface-tint px-3 py-1 text-xs font-semibold text-ink-soft">
              {fingerDetails.hand}
            </span>
          </div>

          <p className="mt-2 text-sm font-medium text-ink">
            {fingerDetails.description}
          </p>

          <p className="mt-2 text-sm leading-6 text-ink-soft">
            {fingerDetails.instruction}
          </p>

          <div className="mt-4 border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Other keys assigned to this finger
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {assignedKeys.map((key) => (
                <span
                  key={key}
                  className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-semibold"
                >
                  {key}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Finger ownership reference */}
      <section aria-labelledby="finger-ownership-heading" className="space-y-5">
        <div>
          <h2 id="finger-ownership-heading" className="text-2xl font-bold">
            Which finger owns each key?
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Each finger has a group of keys to reach. Your index fingers cover a
            wider area than the other fingers.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {FINGER_ORDER.map((finger) => (
            <button
              key={finger}
              type="button"
              onClick={() => {
                const anchor = KEYBOARD_LAYOUT.find(
                  (row) => row.id === 'home',
                )?.keys.find((key) => key.finger === finger);

                if (anchor) setSelectedKey(anchor);
              }}
              className="flex min-h-14 items-center justify-between gap-3 rounded-panel border border-border bg-surface p-4 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="font-semibold">{finger}</span>
              <span className="text-sm text-ink-soft">
                {getFingerKeys(finger).length} keys
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Ergonomics */}
      <section aria-labelledby="ergonomics-heading" className="space-y-5">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            HEALTHIER TYPING HABITS
          </p>
          <h2 id="ergonomics-heading" className="mt-2 text-2xl font-bold">
            Typing posture and ergonomics
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            Comfortable positioning helps you practise consistently. Avoid
            forcing your hands into a rigid position.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              title: 'Sit with back support',
              description:
                'Keep your back supported and shoulders relaxed. Avoid leaning forward for long periods.',
            },
            {
              title: 'Keep elbows comfortable',
              description:
                'Keep elbows close to your body and bent at a comfortable angle. Let your shoulders stay relaxed.',
            },
            {
              title: 'Keep wrists neutral',
              description:
                'Keep wrists in a straight, relaxed line rather than sharply bending them up, down, or sideways.',
            },
            {
              title: 'Position your screen',
              description:
                'Place the screen at a comfortable viewing distance, with its top around eye level where practical.',
            },
            {
              title: 'Use a light touch',
              description:
                'Press keys gently. Avoid striking them with unnecessary force or tensing your fingers.',
            },
            {
              title: 'Take regular breaks',
              description:
                'Pause periodically, move around, and relax your hands and shoulders. Stop if typing causes pain.',
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-panel border border-border bg-surface p-5"
            >
              <h3 className="font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Practice reminder */}
      <section className="rounded-panel border border-primary/30 bg-surface-tint p-6">
        <h2 className="text-xl font-bold">
          Build the habit one lesson at a time
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
          Start slowly, use the correct fingers, and focus on accuracy before
          speed. With regular practice, the movements will become more natural.
        </p>
        <a
          href="/learn"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Explore lessons →
        </a>
      </section>
    </main>
  );
}

export default HelpPage;
