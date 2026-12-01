import React, { useState } from 'react';
import { Button } from './Button';

interface Props {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: (password: string) => void;
  onCancel: () => void;
  error?: string | null;
}

/** Asks the grown-up to type their password before a destructive action. */
export const PasswordConfirmDialog: React.FC<Props> = ({ title, message, confirmLabel, onConfirm, onCancel, error }) => {
  const [password, setPassword] = useState('');
  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-ink/55 p-5" role="dialog" aria-modal="true" aria-label={title}>
      <form
        className="flex w-full max-w-md flex-col gap-3 rounded-card bg-white p-5 shadow-card"
        onSubmit={(e) => {
          e.preventDefault();
          if (password) onConfirm(password);
        }}
      >
        <h2 className="m-0 text-xl font-bold text-ink">{title}</h2>
        <p className="m-0 text-sm text-ink-soft">{message}</p>
        <label htmlFor="confirm-password" className="font-bold">
          Password
        </label>
        <input
          id="confirm-password"
          type="password"
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="min-h-[56px] w-full rounded-2xl border-[3px] border-primary-200 px-4 text-lg focus:border-primary-600 focus:outline-none"
        />
        {error && (
          <p role="alert" className="m-0 text-sm text-danger-600">
            {error}
          </p>
        )}
        <div className="flex justify-center gap-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" disabled={!password}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </div>
  );
};
