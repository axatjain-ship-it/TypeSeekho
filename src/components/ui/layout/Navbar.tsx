import { Link, NavLink } from 'react-router-dom';

import { cn } from '../../../lib/utils';
import { DataManagementModal } from '../../settings/DataManagementModal';

const navigationLinks = [
  { label: 'Learn', to: '/learn' },
  { label: 'Practice', to: '/practice' },
  { label: 'Play', to: '/play' },
  { label: 'Test', to: '/test' },
  { label: 'Progress', to: '/progress' },
];

export function Navbar() {
  return (
    <header className="hidden border-b border-border bg-surface md:block">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-6 px-6">
        <Link
          to="/"
          aria-label="TypeSeekho home"
          className={cn(
            'shrink-0 rounded-control font-display text-xl font-bold tracking-tight text-ink',
            'focus-visible:outline-none',
            'focus-visible:shadow-[var(--focus-ring)]',
          )}
        >
          Type<span className="text-primary">Seekho</span>
          <span className="text-primary" aria-hidden="true">
            .
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {navigationLinks.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'relative rounded-control px-3 py-2 text-sm font-semibold',
                  'transition-colors duration-150',
                  'focus-visible:outline-none',
                  'focus-visible:shadow-[var(--focus-ring)]',
                  isActive
                    ? 'bg-surface-tint text-primary'
                    : 'text-ink-soft hover:bg-surface-tint hover:text-ink',
                  isActive && 'after:absolute after:inset-x-3 after:-bottom-1',
                  isActive && 'after:h-0.5 after:rounded-full after:bg-primary',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <DataManagementModal />

          <Link
            to="/learn"
            className={cn(
              'hidden min-h-11 shrink-0 items-center justify-center',
              'rounded-control bg-primary px-4 py-2',
              'text-sm font-semibold text-white',
              'transition-colors hover:bg-primary-hover',
              'focus-visible:outline-none',
              'focus-visible:shadow-[var(--focus-ring)]',
              'md:inline-flex',
            )}
          >
            Start learning
          </Link>
        </div>
      </div>
    </header>
  );
}
