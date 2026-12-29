import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { db } from '../db';
import type { GameSession } from '../types/db';

interface GameStats {
  bestScore: number;
  bestAccuracy: number;
  bestStage: number;
  gamesPlayed: number;
}

const EMPTY_STATS: GameStats = {
  bestScore: 0,
  bestAccuracy: 0,
  bestStage: 0,
  gamesPlayed: 0,
};

function calculateStats(sessions: GameSession[]): GameStats {
  return sessions.reduce<GameStats>(
    (stats, session) => ({
      bestScore: Math.max(stats.bestScore, session.score),
      bestAccuracy: Math.max(stats.bestAccuracy, session.accuracy),
      bestStage: Math.max(stats.bestStage, session.stageReached ?? 0),
      gamesPlayed: stats.gamesPlayed + 1,
    }),
    EMPTY_STATS,
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-surface-muted p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold text-ink">{value}</p>
    </div>
  );
}

function GameCard({
  eyebrow,
  title,
  description,
  features,
  href,
  icon,
  accent,
  stats,
  emptyMessage,
}: {
  eyebrow: string;
  title: string;
  description: string;
  features: string[];
  href: string;
  icon: string;
  accent: string;
  stats: React.ReactNode;
  emptyMessage: string;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
      <div className={`p-6 ${accent}`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ink-soft">
              {eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink">
              {title}
            </h2>
          </div>

          <span aria-hidden="true" className="text-5xl">
            {icon}
          </span>
        </div>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
          {description}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div>
          <p className="text-sm font-semibold text-ink">What you'll practise</p>

          <ul className="mt-3 space-y-2">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2 text-sm text-ink-soft"
              >
                <span aria-hidden="true" className="text-primary">
                  ✓
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <p className="mb-3 text-sm font-semibold text-ink">
            Your personal bests
          </p>

          {stats}

          <p className="mt-3 text-xs text-ink-soft">{emptyMessage}</p>
        </div>

        <Link
          to={href}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-control bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
        >
          Play Now
          <span aria-hidden="true" className="ml-2">
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

export function PlayHubPage() {
  const [catchStats, setCatchStats] = useState<GameStats>(EMPTY_STATS);
  const [rocketStats, setRocketStats] = useState<GameStats>(EMPTY_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadGameStats() {
      try {
        const [catchSessions, rocketSessions] = await Promise.all([
          db.gameSessions
            .where('gameType')
            .equals('catch-the-letter')
            .toArray(),
          db.gameSessions.where('gameType').equals('rocket-typing').toArray(),
        ]);

        if (!isActive) return;

        setCatchStats(calculateStats(catchSessions));
        setRocketStats(calculateStats(rocketSessions));
        setLoadError(null);
      } catch {
        if (isActive) {
          setLoadError('Your game statistics could not be loaded.');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadGameStats();

    return () => {
      isActive = false;
    };
  }, []);

  const catchEmptyMessage =
    catchStats.gamesPlayed === 0
      ? 'Play your first game to start building your record.'
      : `${catchStats.gamesPlayed} game${catchStats.gamesPlayed === 1 ? '' : 's'} played`;

  const rocketEmptyMessage =
    rocketStats.gamesPlayed === 0
      ? 'Launch your first mission to start building your record.'
      : `${rocketStats.gamesPlayed} mission${rocketStats.gamesPlayed === 1 ? '' : 's'} played`;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          PLAY & PRACTISE
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Typing Games
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft">
          Turn typing practice into a game. Improve your reaction time,
          accuracy, and speed while beating your personal bests.
        </p>
      </header>

      {loadError && (
        <p
          role="alert"
          className="mb-6 rounded-xl border border-border bg-surface-muted p-4 text-sm text-ink-soft"
        >
          {loadError}
        </p>
      )}

      {isLoading ? (
        <div
          role="status"
          className="flex min-h-48 items-center justify-center text-sm text-ink-soft"
        >
          Loading your game statistics...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <GameCard
            eyebrow="REACTION & ACCURACY"
            title="Catch the Letter"
            description="Letters fall across the screen. Type the correct key before they reach the bottom. Stay sharp and protect your lives."
            icon="🎯"
            accent="bg-sky-500/10"
            href="/play/catch-the-letter"
            features={[
              'Improve reaction time',
              'Practise individual key accuracy',
              'Build streaks and beat your high score',
            ]}
            stats={
              <div className="grid grid-cols-2 gap-3">
                <Stat label="Best score" value={catchStats.bestScore} />
                <Stat
                  label="Best accuracy"
                  value={`${catchStats.bestAccuracy.toFixed(1)}%`}
                />
              </div>
            }
            emptyMessage={catchEmptyMessage}
          />

          <GameCard
            eyebrow="WORDS & ENDURANCE"
            title="Rocket Typing"
            description="Power a rocket through increasingly difficult stages by typing words correctly. Maintain your accuracy and keep your momentum."
            icon="🚀"
            accent="bg-violet-500/10"
            href="/play/rocket-typing"
            features={[
              'Build continuous typing flow',
              'Practise words across four stages',
              'Maintain streaks and sustained accuracy',
            ]}
            stats={
              <div className="grid grid-cols-2 gap-3">
                <Stat
                  label="Best stage"
                  value={
                    rocketStats.bestStage > 0
                      ? `Stage ${rocketStats.bestStage} / 4`
                      : '—'
                  }
                />
                <Stat label="Best score" value={rocketStats.bestScore} />
              </div>
            }
            emptyMessage={rocketEmptyMessage}
          />
        </div>
      )}

      <section className="mt-10 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-bold text-ink">
          Make every keystroke count
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Your game results are stored locally in your browser. Play more
          sessions to build your personal records and improve your typing
          performance.
        </p>
      </section>
    </main>
  );
}
