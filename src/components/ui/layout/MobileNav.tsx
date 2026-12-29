import {
  BarChart3,
  BookOpen,
  Gamepad2,
  Home,
  Target,
  Timer,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

import { cn } from '../../../lib/utils';
const mobileLinks = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Learn', to: '/learn', icon: BookOpen },
  { label: 'Practice', to: '/practice', icon: Target },
  { label: 'Play', to: '/play', icon: Gamepad2 },
  { label: 'Test', to: '/test', icon: Timer },
  { label: 'Progress', to: '/progress', icon: BarChart3 },
];

export function MobileNav() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-surface md:hidden">
        <div className="flex min-h-16 items-center justify-between gap-3 px-4">
          <Link
            to="/"
            aria-label="TypeSeekho home"
            className={cn(
              'rounded-control font-display text-xl font-bold tracking-tight text-ink',
              'focus-visible:outline-none',
              'focus-visible:shadow-[var(--focus-ring)]',
            )}
          >
            Type<span className="text-primary">Seekho</span>
            <span className="text-primary" aria-hidden="true">
              .
            </span>
          </Link>

          <Link
            to="/learn"
            className={cn(
              'inline-flex min-h-11 items-center justify-center',
              'rounded-control bg-primary px-4 py-2',
              'text-sm font-semibold text-white',
              'hover:bg-primary-hover focus-visible:outline-none',
              'focus-visible:shadow-[var(--focus-ring)]',
            )}
          >
            Start learning
          </Link>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 border-t border-border',
          'bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur',
          'md:hidden',
        )}
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-around px-1">
          {mobileLinks.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex min-h-14 min-w-0 flex-1 flex-col items-center',
                  'justify-center gap-1 rounded-control px-0.5 py-2',
                  'text-[11px] font-medium leading-tight',
                  'transition-colors duration-150',
                  'focus-visible:z-10 focus-visible:outline-none',
                  'focus-visible:shadow-[var(--focus-ring)]',
                  isActive
                    ? 'text-primary'
                    : 'text-ink-soft hover:bg-surface-tint hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    aria-hidden="true"
                    size={20}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
