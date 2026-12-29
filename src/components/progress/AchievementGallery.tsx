import {
  Award,
  BookOpen,
  Flame,
  GraduationCap,
  Home,
  Rocket,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';

import type { Achievement } from '../../types/db';

const ACHIEVEMENTS = [
  {
    id: 'FIRST_STEP',
    title: 'First Step',
    description: 'You completed your first lesson.',
    requirement: 'Complete Lesson 1.',
    icon: BookOpen,
    color: 'text-blue-600',
    background: 'bg-blue-100',
  },
  {
    id: 'HOME_HERO',
    title: 'Home Row Hero',
    description: 'You mastered the home-row lesson.',
    requirement: 'Complete Lesson 2.',
    icon: Home,
    color: 'text-emerald-600',
    background: 'bg-emerald-100',
  },
  {
    id: 'SPEED_BRONZE',
    title: 'Speed Bronze',
    description: 'You reached a typing speed of 30 WPM.',
    requirement: 'Reach 30 WPM.',
    icon: Award,
    color: 'text-amber-700',
    background: 'bg-amber-100',
  },
  {
    id: 'SPEED_SILVER',
    title: 'Speed Silver',
    description: 'You reached a typing speed of 50 WPM.',
    requirement: 'Reach 50 WPM.',
    icon: Zap,
    color: 'text-slate-600',
    background: 'bg-slate-200',
  },
  {
    id: 'SPEED_GOLD',
    title: 'Speed Gold',
    description: 'You reached an impressive 70 WPM.',
    requirement: 'Reach 70 WPM.',
    icon: Trophy,
    color: 'text-yellow-600',
    background: 'bg-yellow-100',
  },
  {
    id: 'ACCURACY_MASTER',
    title: 'Accuracy Master',
    description: 'You achieved at least 98% typing accuracy.',
    requirement: 'Score 98% or higher in a typing test.',
    icon: Target,
    color: 'text-purple-600',
    background: 'bg-purple-100',
  },
  {
    id: 'PRACTICE_WARRIOR',
    title: 'Practice Warrior',
    description: 'You completed 10 practice drills.',
    requirement: 'Complete 10 practice drills.',
    icon: Flame,
    color: 'text-orange-600',
    background: 'bg-orange-100',
  },
  {
    id: 'ROCKET_PILOT',
    title: 'Rocket Pilot',
    description: 'You reached Stage 3 in Rocket Typing.',
    requirement: 'Reach Stage 3 in Rocket Typing.',
    icon: Rocket,
    color: 'text-red-600',
    background: 'bg-red-100',
  },
  {
    id: 'DEDICATED_LEARNER',
    title: 'Dedicated Learner',
    description: 'You completed all 10 typing lessons.',
    requirement: 'Complete all 10 lessons.',
    icon: GraduationCap,
    color: 'text-indigo-600',
    background: 'bg-indigo-100',
  },
] as const;

interface AchievementGalleryProps {
  data: Achievement[];
}

export function AchievementGallery({ data }: AchievementGalleryProps) {
  const unlockedMap = new Map(
    data.map((achievement) => [
      achievement.achievementId,
      achievement.unlockedAt,
    ]),
  );

  const unlockedCount = ACHIEVEMENTS.filter((achievement) =>
    unlockedMap.has(achievement.id),
  ).length;

  const totalCount = ACHIEVEMENTS.length;

  return (
    <section
      className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      aria-labelledby="achievement-gallery-title"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="achievement-gallery-title"
            className="text-lg font-semibold text-ink"
          >
            Achievements
          </h2>

          <p className="mt-1 text-sm text-ink-soft">
            Celebrate your progress and unlock new milestones.
          </p>
        </div>

        <div
          className="rounded-full bg-surface-tint px-3 py-1.5 text-sm font-semibold text-ink"
          aria-label={`${unlockedCount} of ${totalCount} achievements unlocked`}
        >
          {unlockedCount}/{totalCount} Unlocked
        </div>
      </div>

      <div
        className="mb-6 h-2 overflow-hidden rounded-full bg-surface-tint"
        role="progressbar"
        aria-label="Achievement completion"
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-valuenow={unlockedCount}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{
            width: `${(unlockedCount / totalCount) * 100}%`,
          }}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((achievement) => {
          const unlocked = unlockedMap.has(achievement.id);
          const unlockedAt = unlockedMap.get(achievement.id);
          const Icon = achievement.icon;

          const unlockDate =
            unlocked && unlockedAt !== undefined
              ? new Date(unlockedAt).toLocaleDateString(undefined, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : null;

          return (
            <article
              key={achievement.id}
              data-testid={`achievement-${achievement.id}`}
              aria-label={`${unlocked ? 'Unlocked' : 'Locked'}: ${achievement.title}`}
              className={[
                'flex min-w-0 items-start gap-3 rounded-xl border p-4',
                'transition-colors',
                unlocked
                  ? 'border-border bg-surface'
                  : 'border-border/70 bg-surface-tint/50',
              ].join(' ')}
            >
              <div
                className={[
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl',
                  unlocked
                    ? achievement.background
                    : 'bg-surface-tint grayscale opacity-60',
                ].join(' ')}
              >
                <Icon
                  size={25}
                  strokeWidth={2}
                  aria-hidden="true"
                  className={unlocked ? achievement.color : 'text-ink-soft'}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink">
                    {achievement.title}
                  </h3>

                  {unlocked ? (
                    <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                      Unlocked
                    </span>
                  ) : (
                    <span className="rounded-full bg-surface-tint px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                      Locked
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  {unlocked ? achievement.description : achievement.requirement}
                </p>

                {unlocked && unlockDate && (
                  <p className="mt-2 text-[11px] font-medium text-success">
                    Unlocked on {unlockDate}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
