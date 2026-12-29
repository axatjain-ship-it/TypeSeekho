import { useState } from 'react';

import { db } from '../db';

export function PrivacyPage() {
  const [isExporting, setIsExporting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const [clearMessage, setClearMessage] = useState('');

  async function handleExportData() {
    try {
      setIsExporting(true);
      setExportMessage('');

      const entries = await Promise.all(
        db.tables.map(
          async (table) => [table.name, await table.toArray()] as const,
        ),
      );

      const backup = {
        application: 'TypeSeekho',
        exportedAt: new Date().toISOString(),
        formatVersion: 1,
        data: Object.fromEntries(entries),
      };

      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: 'application/json',
      });

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = downloadUrl;
      link.download = `typeseekho-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
      }, 1000);

      setExportMessage('Your data backup has been downloaded.');
    } catch {
      setExportMessage('Unable to export your data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }

  async function handleClearData() {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete all your TypeSeekho data? This action cannot be undone. Consider downloading a backup first.',
    );

    if (!confirmed) return;

    try {
      setIsClearing(true);
      setClearMessage('');

      await Promise.all(db.tables.map((table) => table.clear()));

      setClearMessage('All your local TypeSeekho data has been cleared.');
    } catch {
      setClearMessage('Unable to clear your data. Please try again.');
    } finally {
      setIsClearing(false);
    }
  }

  return (
    <main className="flex w-full flex-col gap-8">
      {/* Page introduction */}
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          YOUR PRIVACY MATTERS
        </p>

        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Your data stays yours.
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-ink-soft">
          TypeSeekho is designed around a local-first approach. Your learning
          progress is stored in your browser, and your actual typed text is not
          collected or sent to a TypeSeekho backend.
        </p>
      </header>

      {/* Local-first highlight */}
      <section className="rounded-2xl border border-success/20 bg-success/5 p-6">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/10 text-success"
          >
            <span className="text-xl">✓</span>
          </span>

          <div>
            <h2 className="text-lg font-bold text-ink">
              Local-first by design
            </h2>

            <p className="mt-2 leading-7 text-ink-soft">
              Your typing exercises, calculations, and progress tracking run in
              your browser. TypeSeekho does not send your typed characters or
              completed typing passages to a TypeSeekho backend.
            </p>
          </div>
        </div>
      </section>

      {/* Storage explanation */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-ink">
            1. Where is your data stored?
          </h2>

          <p className="mt-2 leading-7 text-ink-soft">
            TypeSeekho uses IndexedDB, a storage technology built into modern
            browsers. We use Dexie.js to organize and manage this local
            database.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-center">
            <div className="w-full rounded-xl bg-surface-tint p-4 sm:w-48">
              <p className="font-semibold text-ink">Your browser</p>
              <p className="mt-1 text-xs text-ink-soft">
                TypeSeekho application
              </p>
            </div>

            <span aria-hidden="true" className="text-2xl text-primary">
              ↓
            </span>

            <div className="w-full rounded-xl border border-primary/20 bg-primary/5 p-4 sm:w-48">
              <p className="font-semibold text-primary">IndexedDB</p>
              <p className="mt-1 text-xs text-ink-soft">
                Local database on your device
              </p>
            </div>
          </div>

          <p className="mt-4 text-center text-sm leading-6 text-ink-soft">
            Your saved progress remains available when you revisit TypeSeekho in
            the same browser, provided its site data has not been cleared.
          </p>
        </div>
      </section>

      {/* Stored information */}
      <section>
        <h2 className="text-xl font-bold text-ink">
          2. What information is stored?
        </h2>

        <p className="mb-5 mt-2 leading-7 text-ink-soft">
          TypeSeekho stores learning-related statistics so that it can track
          your improvement and provide useful feedback.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-border bg-surface p-4">
            <h3 className="font-semibold text-ink">Lesson progress</h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Completed lessons, stars, best WPM, and accuracy.
            </p>
          </article>

          <article className="rounded-xl border border-border bg-surface p-4">
            <h3 className="font-semibold text-ink">Practice sessions</h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Drill type, speed, accuracy, and session duration.
            </p>
          </article>

          <article className="rounded-xl border border-border bg-surface p-4">
            <h3 className="font-semibold text-ink">Typing tests</h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Test duration, WPM, net WPM, accuracy, and errors.
            </p>
          </article>

          <article className="rounded-xl border border-border bg-surface p-4">
            <h3 className="font-semibold text-ink">Game sessions</h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Game type, score, accuracy, duration, and stage reached.
            </p>
          </article>

          <article className="rounded-xl border border-border bg-surface p-4">
            <h3 className="font-semibold text-ink">Keyboard statistics</h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Correct and incorrect key counts used to identify keys that need
              more practice.
            </p>
          </article>

          <article className="rounded-xl border border-border bg-surface p-4">
            <h3 className="font-semibold text-ink">
              Achievements and settings
            </h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Unlocked achievements and your saved application preferences.
            </p>
          </article>
        </div>

        <div className="mt-4 rounded-xl border border-border bg-surface-tint/40 p-4">
          <h3 className="font-semibold text-ink">What we do not store</h3>

          <ul className="mt-3 space-y-2 text-sm leading-6 text-ink-soft">
            <li>• Your passwords or account credentials.</li>
            <li>• Your completed typing passages as personal records.</li>
            <li>• The actual text you type as a keystroke history.</li>
            <li>• Personal profiles or cloud-based typing histories.</li>
          </ul>
        </div>
      </section>

      {/* Keystroke privacy */}
      <section>
        <h2 className="text-xl font-bold text-ink">
          3. Your keystrokes stay in the browser
        </h2>

        <p className="mt-2 leading-7 text-ink-soft">
          TypeSeekho processes your keystrokes locally to calculate typing
          speed, accuracy, and mistakes. The typing engine uses this information
          to update your learning statistics.
        </p>

        <div className="mt-4 rounded-xl border border-success/20 bg-success/5 p-5">
          <p className="font-semibold text-success">
            Your typed content is not sent to a TypeSeekho backend.
          </p>

          <p className="mt-2 text-sm leading-6 text-ink-soft">
            This describes TypeSeekho application behavior. It is not a claim
            that your browser, browser extensions, hosting provider, or network
            infrastructure never process ordinary technical connection
            information.
          </p>
        </div>
      </section>

      {/* Data management */}
      <section>
        <h2 className="text-xl font-bold text-ink">
          4. Manage your local data
        </h2>

        <p className="mt-2 leading-7 text-ink-soft">
          You are in control of the learning data saved by TypeSeekho. You can
          download a backup or delete your locally stored information whenever
          you want.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {/* Export */}
          <article className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-xl text-primary">
              ↓
            </div>

            <h3 className="mt-4 font-bold text-ink">Export your data</h3>

            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Download a JSON backup containing your saved TypeSeekho database
              records. Keep this file somewhere safe if you want to preserve
              your progress.
            </p>

            <button
              type="button"
              onClick={() => void handleExportData()}
              disabled={isExporting}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-control bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isExporting ? 'Preparing backup...' : 'Download my data'}
            </button>

            {exportMessage && (
              <p role="status" className="mt-3 text-sm text-ink-soft">
                {exportMessage}
              </p>
            )}
          </article>

          {/* Clear data */}
          <article className="rounded-2xl border border-error/20 bg-surface p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-error/10 text-xl text-error">
              ×
            </div>

            <h3 className="mt-4 font-bold text-ink">Clear your data</h3>

            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Permanently delete your saved lessons, practice history, typing
              tests, game records, keyboard statistics, achievements, and
              settings from this browser.
            </p>

            <button
              type="button"
              onClick={() => void handleClearData()}
              disabled={isClearing}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-control border border-error/40 px-5 py-3 text-sm font-semibold text-error transition-colors hover:bg-error/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isClearing ? 'Clearing data...' : 'Clear all my data'}
            </button>

            {clearMessage && (
              <p role="status" className="mt-3 text-sm text-ink-soft">
                {clearMessage}
              </p>
            )}
          </article>
        </div>
      </section>

      {/* Browser data instructions */}
      <section>
        <h2 className="text-xl font-bold text-ink">
          5. Clear data through your browser
        </h2>

        <p className="mt-2 leading-7 text-ink-soft">
          You can also remove TypeSeekho data directly through your browser
          settings. The exact steps may differ depending on your browser.
        </p>

        <ol className="mt-4 space-y-3">
          <li className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              1
            </span>
            <p className="text-sm leading-6 text-ink-soft">
              Open your browser settings.
            </p>
          </li>

          <li className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              2
            </span>
            <p className="text-sm leading-6 text-ink-soft">
              Find Privacy, Security, or Site Settings.
            </p>
          </li>

          <li className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              3
            </span>
            <p className="text-sm leading-6 text-ink-soft">
              Open site data or stored website data.
            </p>
          </li>

          <li className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              4
            </span>
            <p className="text-sm leading-6 text-ink-soft">
              Find your TypeSeekho website and remove its stored data.
            </p>
          </li>
        </ol>

        <p className="mt-4 text-xs leading-5 text-ink-soft">
          Clearing browser site data may also remove other information
          associated with the website.
        </p>
      </section>

      {/* Retention */}
      <section>
        <h2 className="text-xl font-bold text-ink">
          6. Data retention and your control
        </h2>

        <p className="mt-2 leading-7 text-ink-soft">
          Your learning records remain in the browser's local storage until you
          delete them or the browser removes the website data. Uninstalling or
          switching browsers may make your existing local progress unavailable.
        </p>

        <p className="mt-3 leading-7 text-ink-soft">
          TypeSeekho does not provide automatic cloud backup or cross-device
          synchronization in this local-first implementation. Export your data
          regularly if you want to keep a separate backup.
        </p>
      </section>

      {/* Footer */}
      <footer className="rounded-2xl border border-border bg-surface-tint/40 p-5">
        <h2 className="font-bold text-ink">Questions about privacy?</h2>

        <p className="mt-2 text-sm leading-6 text-ink-soft">
          We believe your learning experience should remain private and under
          your control. You can review this page whenever you want to understand
          how TypeSeekho handles your locally stored learning data.
        </p>

        <p className="mt-4 text-xs text-ink-soft">
          TypeSeekho · Local-first typing practice
        </p>
      </footer>
    </main>
  );
}
