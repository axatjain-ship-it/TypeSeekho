import * as Dialog from '@radix-ui/react-dialog';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '../../lib/utils';

interface DialogPanelProps {
  title: string;
  description: string;
  children: ReactNode;
  className?: string | undefined;
  closeLabel?: string | undefined;
}
function DialogPanel({
  title,
  description,
  children,
  className,
  closeLabel = 'Close dialog',
}: DialogPanelProps) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />

      <Dialog.Content
        className={cn(
          'fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)]',
          'max-w-lg -translate-x-1/2 -translate-y-1/2',
          'rounded-feature border border-border bg-surface p-6',
          'text-ink shadow-xl',
          'focus:outline-none',
          className,
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <Dialog.Title className="text-lg font-semibold leading-tight">
              {title}
            </Dialog.Title>

            <Dialog.Description className="text-sm leading-6 text-ink-soft">
              {description}
            </Dialog.Description>
          </div>

          <Dialog.Close asChild>
            <button
              type="button"
              aria-label={closeLabel}
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center',
                'rounded-control text-ink-soft transition-colors',
                'hover:bg-surface-tint hover:text-ink',
                'focus-visible:outline-none',
                'focus-visible:shadow-[var(--focus-ring)]',
              )}
            >
              <span aria-hidden="true" className="text-xl leading-none">
                ×
              </span>
            </button>
          </Dialog.Close>
        </div>

        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}

export interface ModalProps {
  trigger: ReactElement;
  title: string;
  description: string;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeLabel?: string;
  className?: string;
}

export function Modal({
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
  closeLabel,
  className,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>

      <DialogPanel
        title={title}
        description={description}
        closeLabel={closeLabel}
        className={className}
      >
        {children}
      </DialogPanel>
    </Dialog.Root>
  );
}

export interface ConfirmationDialogProps {
  trigger: ReactElement;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  destructive?: boolean;
}

export function ConfirmationDialog({
  trigger,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onOpenChange,
  open,
  destructive = false,
}: ConfirmationDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>

      <DialogPanel title={title} description={description}>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Dialog.Close asChild>
            <button
              type="button"
              className={cn(
                'inline-flex min-h-11 items-center justify-center',
                'rounded-control border border-border px-4 py-2',
                'text-sm font-semibold text-ink transition-colors',
                'hover:bg-surface-tint',
                'focus-visible:outline-none',
                'focus-visible:shadow-[var(--focus-ring)]',
              )}
            >
              {cancelLabel}
            </button>
          </Dialog.Close>

          <Dialog.Close asChild>
            <button
              type="button"
              onClick={onConfirm}
              className={cn(
                'inline-flex min-h-11 items-center justify-center',
                'rounded-control px-4 py-2 text-sm font-semibold',
                'transition-colors focus-visible:outline-none',
                'focus-visible:shadow-[var(--focus-ring)]',
                destructive
                  ? 'bg-error text-white hover:bg-error/90'
                  : 'bg-primary text-white hover:bg-primary-hover',
              )}
            >
              {confirmLabel}
            </button>
          </Dialog.Close>
        </div>
      </DialogPanel>
    </Dialog.Root>
  );
}
