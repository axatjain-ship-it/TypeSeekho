import { Link } from 'react-router-dom';

type HomeEmptyStateVariant = 'lessons' | 'tests' | 'practice';

interface HomeEmptyStateProps {
  variant: HomeEmptyStateVariant;
}

const emptyStateContent: Record<
  HomeEmptyStateVariant,
  {
    eyebrow: string;
    title: string;
    description: string;
    actionLabel: string;
    actionTo: string;
  }
> = {
  lessons: {
    eyebrow: 'YOUR LEARNING JOURNEY',
    title: 'Your progress starts here.',
    description:
      'Complete your first typing lesson to start tracking your learning progress. Every lesson brings you closer to typing without looking down.',
    actionLabel: 'Start your first lesson',
    actionTo: '/learn/1',
  },
  tests: {
    eyebrow: 'TYPING PERFORMANCE',
    title: 'Discover your typing speed.',
    description:
      'Take your first typing test to see your words per minute, accuracy, and how your typing skills improve over time.',
    actionLabel: 'Take your first test',
    actionTo: '/test',
  },
  practice: {
    eyebrow: 'PRACTICE HISTORY',
    title: 'Your practice journey awaits.',
    description:
      'Start a practice session to build consistency. Your completed sessions and improvements will appear here.',
    actionLabel: 'Start practising',
    actionTo: '/practice',
  },
};

export function HomeEmptyState({ variant }: HomeEmptyStateProps) {
  const content = emptyStateContent[variant];

  return (
    <div
      className="rounded-panel border border-dashed border-border bg-surface p-5 sm:p-6"
      aria-label={content.eyebrow}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">
        {content.eyebrow}
      </p>

      <h3 className="mt-3 font-display text-lg font-semibold text-ink">
        {content.title}
      </h3>

      <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
        {content.description}
      </p>

      <Link
        to={content.actionTo}
        className="mt-4 inline-flex min-h-10 items-center justify-center rounded-control bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        {content.actionLabel}
        <span className="ml-2" aria-hidden="true">
          →
        </span>
      </Link>
    </div>
  );
}
