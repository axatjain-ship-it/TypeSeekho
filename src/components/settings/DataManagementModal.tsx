import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  FileJson,
  HardDrive,
  Settings,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import {
  exportUserDataJSON,
  importUserDataJSON,
} from '../../db/dataManagement';
import { Modal } from '../ui/Modal';
import { ClearDataDialog } from './ClearDataDialog';

interface StorageEstimate {
  usage: number;
  quota: number;
}

type Status = {
  type: 'success' | 'error' | 'info';
  message: string;
} | null;

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 bytes';
  }

  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );

  const value = bytes / 1024 ** unitIndex;

  return `${value.toFixed(unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`;
}

function getLocalDate(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function DataManagementModal() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [storage, setStorage] = useState<StorageEstimate | null>(null);
  const [isLoadingStorage, setIsLoadingStorage] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const isBusy = isExporting || isImporting;

  // Load storage information on mount.
  // State updates happen only after the asynchronous browser API resolves.
  useEffect(() => {
    let isActive = true;

    async function loadStorage() {
      try {
        const estimate = await navigator.storage?.estimate?.();

        if (!isActive) {
          return;
        }

        if (!estimate) {
          setStorage(null);
          return;
        }

        setStorage({
          usage: estimate.usage ?? 0,
          quota: estimate.quota ?? 0,
        });
      } catch {
        if (isActive) {
          setStorage(null);
        }
      } finally {
        if (isActive) {
          setIsLoadingStorage(false);
        }
      }
    }

    void loadStorage();

    return () => {
      isActive = false;
    };
  }, []);

  // Refresh storage information manually.
  async function handleRefreshStorage() {
    setIsLoadingStorage(true);

    try {
      const estimate = await navigator.storage?.estimate?.();

      if (!estimate) {
        setStorage(null);
        return;
      }

      setStorage({
        usage: estimate.usage ?? 0,
        quota: estimate.quota ?? 0,
      });
    } catch {
      setStorage(null);
    } finally {
      setIsLoadingStorage(false);
    }
  }

  // Export all user data as a JSON backup.
  async function handleExport() {
    setIsExporting(true);
    setStatus(null);

    try {
      const json = await exportUserDataJSON();

      const blob = new Blob([json], {
        type: 'application/json;charset=utf-8',
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `typeseekho-backup-${getLocalDate()}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      setStatus({
        type: 'success',
        message: 'Your backup has been exported successfully.',
      });
    } catch {
      setStatus({
        type: 'error',
        message: 'Unable to export your backup. Please try again.',
      });
    } finally {
      setIsExporting(false);
    }
  }

  // Import a previously exported JSON backup.
  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    // Allow selecting the same file again later.
    event.target.value = '';

    if (!file.name.toLowerCase().endsWith('.json')) {
      setStatus({
        type: 'error',
        message: 'Please select a valid JSON backup file.',
      });
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setStatus({
        type: 'error',
        message: 'The backup file is too large. Maximum size is 20 MB.',
      });
      return;
    }

    setIsImporting(true);
    setStatus(null);

    try {
      const json = await file.text();

      const confirmed = window.confirm(
        'Importing this backup will replace your existing TypeSeekho data. This cannot be undone. Export your current data first if you want to keep it. Continue?',
      );

      if (!confirmed) {
        setStatus({
          type: 'info',
          message: 'Import cancelled. Your existing data was not changed.',
        });
        return;
      }

      await importUserDataJSON(json);

      // Notify mounted pages that their database-backed data has changed.
      window.dispatchEvent(new Event('typeseekho:data-reset'));

      // Refresh storage information after importing.
      await handleRefreshStorage();

      setStatus({
        type: 'success',
        message: 'Backup imported successfully. Your data has been restored.',
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to import this backup. Your existing data was not changed.',
      });
    } finally {
      setIsImporting(false);
    }
  }

  const storagePercentage =
    storage && storage.quota > 0
      ? Math.min((storage.usage / storage.quota) * 100, 100)
      : 0;

  return (
    <Modal
      trigger={
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-tint focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
        >
          <Settings size={17} aria-hidden="true" />
          Settings
        </button>
      }
      title="Data Management"
      description="Manage your TypeSeekho storage, backups, and personal learning data."
      className="max-h-[85vh] max-w-2xl overflow-y-auto"
    >
      <div className="space-y-6">
        {/* Storage overview */}
        <section
          aria-labelledby="storage-heading"
          className="rounded-xl border border-border bg-surface-tint/40 p-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <HardDrive size={20} aria-hidden="true" />
            </div>

            <div>
              <h3 id="storage-heading" className="font-semibold text-ink">
                Browser storage
              </h3>

              <p className="text-sm text-ink-soft">
                Your data is stored locally using IndexedDB.
              </p>
            </div>
          </div>

          <div className="mt-5">
            {isLoadingStorage ? (
              <p className="text-sm text-ink-soft">Checking storage usage...</p>
            ) : storage ? (
              <>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-ink">
                    {formatBytes(storage.usage)} used
                  </span>

                  <span className="text-ink-soft">
                    {storage.quota > 0
                      ? `${formatBytes(storage.quota)} available quota`
                      : 'Quota unavailable'}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Browser storage usage"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(storagePercentage)}
                  className="h-2 overflow-hidden rounded-full bg-border"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${storagePercentage}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-ink-soft">
                  This estimate covers browser-managed storage for the current
                  website, not only TypeSeekho's database.
                </p>
              </>
            ) : (
              <p className="text-sm text-ink-soft">
                Storage estimates are not supported by this browser. Your local
                data can still be exported and imported.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleRefreshStorage()}
            disabled={isLoadingStorage || isBusy}
            className="mt-4 text-sm font-semibold text-primary hover:underline disabled:opacity-50"
          >
            Refresh storage usage
          </button>
        </section>

        {/* Export */}
        <section aria-labelledby="export-heading">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
              <Download size={20} aria-hidden="true" />
            </div>

            <div>
              <h3 id="export-heading" className="font-semibold text-ink">
                Export Data Backup
              </h3>

              <p className="mt-1 text-sm leading-6 text-ink-soft">
                Download a complete backup of your lessons, practice sessions,
                games, typing tests, key statistics, achievements, and settings.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={isBusy}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download size={17} aria-hidden="true" />
            {isExporting ? 'Exporting backup...' : 'Export Data Backup'}
          </button>

          <p className="mt-2 flex items-center gap-2 text-xs text-ink-soft">
            <FileJson size={15} aria-hidden="true" />
            Format: JSON · Filename: typeseekho-backup-{getLocalDate()}.json
          </p>
        </section>

        <div className="border-t border-border" />

        {/* Import */}
        <section aria-labelledby="import-heading">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Upload size={20} aria-hidden="true" />
            </div>

            <div>
              <h3 id="import-heading" className="font-semibold text-ink">
                Import Data Backup
              </h3>

              <p className="mt-1 text-sm leading-6 text-ink-soft">
                Restore your learning progress from a previously exported
                TypeSeekho JSON backup.
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(event) => void handleImport(event)}
            className="sr-only"
            aria-label="Choose TypeSeekho backup file"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-border bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-tint disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload size={17} aria-hidden="true" />
            {isImporting ? 'Importing backup...' : 'Choose Backup File'}
          </button>

          <div className="mt-3 rounded-lg border border-warning/30 bg-warning/5 p-3">
            <p className="text-sm leading-6 text-ink-soft">
              <strong className="text-ink">Important:</strong> Importing a
              backup replaces your existing local data. Export your current data
              before importing if you want to keep it.
            </p>
          </div>
        </section>

        <div className="border-t border-border" />

        {/* Reset all progress */}
        <section aria-labelledby="reset-progress-heading" className="space-y-3">
          <div>
            <h3 id="reset-progress-heading" className="font-semibold text-ink">
              Reset learning progress
            </h3>

            <p className="mt-1 text-sm leading-6 text-ink-soft">
              Permanently remove your learning history and start again from the
              beginning.
            </p>
          </div>

          <ClearDataDialog />
        </section>

        {/* Status */}
        {status && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-start gap-3 rounded-lg border p-4 ${
              status.type === 'success'
                ? 'border-success/30 bg-success/5 text-success'
                : status.type === 'error'
                  ? 'border-error/30 bg-error/5 text-error'
                  : 'border-border bg-surface-tint text-ink'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
            ) : status.type === 'error' ? (
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Database
                size={19}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
            )}

            <p className="text-sm leading-6">{status.message}</p>
          </div>
        )}

        <p className="text-center text-xs leading-5 text-ink-soft">
          Your backup stays on your device unless you choose to share or upload
          it elsewhere. TypeSeekho does not require a cloud account for data
          management.
        </p>
      </div>
    </Modal>
  );
}
