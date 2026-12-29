import { Link } from 'react-router-dom';

const footerLinks = [
  { label: 'Learn', to: '/learn' },
  { label: 'Practice', to: '/practice' },
  { label: 'Play', to: '/play' },
  { label: 'Test', to: '/test' },
  { label: 'Help', to: '/help' },
  { label: 'Privacy', to: '/privacy' },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-5 sm:py-10 md:px-6">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-6">
          {footerLinks.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              className="min-h-11 rounded-control py-2 text-sm font-medium text-ink-soft transition-colors hover:text-primary focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <p className="text-sm font-semibold text-ink">TypeSeekho</p>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            Local-first learning: TypeSeekho is designed to keep your learning
            experience private, with progress stored locally on your device
            where supported. See our Privacy page for details.
          </p>

          <p className="mt-4 text-xs text-ink-soft">
            © {new Date().getFullYear()} TypeSeekho. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
