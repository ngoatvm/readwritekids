import React from 'react';
import { Button } from './Button';

interface ConfirmDialogProps {
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Modal confirmation. Replaces window.confirm so it is accessible and styled. */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = false,
  onConfirm,
  onCancel,
}) => (
  <div
    className="fixed inset-0 z-20 grid place-items-center bg-ink/55 p-5"
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div className="flex w-full max-w-md flex-col gap-3 rounded-card bg-white p-5 text-center shadow-card">
      <p className="text-xl font-bold text-ink">{title}</p>
      {message && <p className="text-sm text-ink-soft">{message}</p>}
      <div className="flex justify-center gap-3">
        <Button variant="secondary" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  </div>
);
