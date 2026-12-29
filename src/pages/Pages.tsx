import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';

import { FingerGuideLegend } from '../components/keyboard/FingerGuideLegend';

interface PageFrameProps {
  title: string;
  description: string;
  children?: ReactNode;
}

function PageFrame({ title, description, children }: PageFrameProps) {
  return (
    <section className="w-full">
      <Link
        to="/"
        className="text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        ← TypeSeekho Home
      </Link>

      <div className="mt-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
          TypeSeekho
        </p>

        <h1 className="font-display text-3xl font-bold">{title}</h1>

        <p className="mt-3 max-w-2xl leading-7 text-ink-soft">{description}</p>
      </div>

      {children && <div className="mt-8">{children}</div>}
    </section>
  );
}

export function CurriculumPage() {
  return (
    <PageFrame
      title="Learn to Type"
      description="Explore the 10-lesson typing curriculum. Your lesson list will appear here."
    />
  );
}

export function ActiveLessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();

  return (
    <PageFrame
      title={`Lesson ${lessonId ?? ''}`}
      description={`Lesson ${lessonId ?? ''} will contain guided typing exercises, feedback, and progress tracking.`}
    />
  );
}

export function PracticePage() {
  return (
    <PageFrame
      title="Practice"
      description="Choose typing drills to practise accuracy, speed, and finger placement."
    />
  );
}

export function GamesPage() {
  return (
    <PageFrame
      title="Typing Games"
      description="Improve your typing speed, accuracy, and reflexes with interactive typing games."
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <article className="overflow-hidden rounded-panel border border-border bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-lg">
          <div className="flex min-h-48 items-center justify-center bg-primary/10 p-8">
            <div className="flex items-center gap-3 font-mono text-4xl font-bold text-primary">
              <span className="animate-bounce">A</span>
              <span className="animate-pulse">S</span>
              <span className="animate-bounce">D</span>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Catch the Letter</h2>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                Available
              </span>
            </div>

            <p className="text-sm leading-6 text-ink-soft">
              Catch falling letters by pressing the matching keys before they
              reach the bottom. Improve your reflexes and keyboard recognition.
            </p>

            <div className="mt-5 flex flex-wrap gap-2 text-xs text-ink-soft">
              <span className="rounded-full bg-background px-3 py-1.5">
                Reflexes
              </span>
              <span className="rounded-full bg-background px-3 py-1.5">
                Accuracy
              </span>
              <span className="rounded-full bg-background px-3 py-1.5">
                Keyboard skills
              </span>
            </div>

            <Link
              to="/play/catch-the-letter"
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-control bg-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
            >
              Play Now →
            </Link>
          </div>
        </article>

        <article className="overflow-hidden rounded-panel border border-border bg-surface">
          <div className="flex min-h-48 items-center justify-center bg-surface-alt p-8">
            <span className="text-7xl" role="img" aria-label="Rocket">
              🚀
            </span>
          </div>

          <div className="p-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Rocket Typing</h2>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Coming Soon
              </span>
            </div>

            <p className="text-sm leading-6 text-ink-soft">
              Power a rocket with your typing speed. Type words accurately and
              see how fast you can launch.
            </p>

            <div className="mt-5 flex flex-wrap gap-2 text-xs text-ink-soft">
              <span className="rounded-full bg-background px-3 py-1.5">
                Typing speed
              </span>
              <span className="rounded-full bg-background px-3 py-1.5">
                WPM
              </span>
              <span className="rounded-full bg-background px-3 py-1.5">
                Challenges
              </span>
            </div>

            <button
              type="button"
              disabled
              className="mt-6 inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-control bg-border px-5 py-3 font-semibold text-ink-soft opacity-70"
            >
              Coming Soon
            </button>
          </div>
        </article>
      </div>
    </PageFrame>
  );
}

export function CatchTheLetterPage() {
  return (
    <PageFrame
      title="Catch the Letter"
      description="Practise recognising and typing letters in this upcoming game."
    />
  );
}

export function RocketTypingPage() {
  return (
    <PageFrame
      title="Rocket Typing"
      description="Get ready to power a rocket with your typing speed and accuracy."
    />
  );
}

export function TypingTestPage() {
  return (
    <PageFrame
      title="Typing Tests"
      description="Test your typing speed and accuracy with timed exercises."
    />
  );
}

export function HelpPage() {
  return (
    <PageFrame
      title="Finger Guide & Posture"
      description="Learn proper finger placement, keyboard positioning, and ergonomic typing habits."
    >
      <FingerGuideLegend />
    </PageFrame>
  );
}

export function PrivacyPage() {
  return (
    <PageFrame
      title="Privacy"
      description="Learn how TypeSeekho handles your data and keeps your learning activity private."
    />
  );
}

export function NotFoundPage() {
  return (
    <PageFrame
      title="Page Not Found"
      description="We couldn't find that page. Return home to continue learning."
    />
  );
}
