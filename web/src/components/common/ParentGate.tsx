import React, { useMemo, useState } from 'react';
import { Button } from './Button';

interface ParentGateProps {
  onPass: () => void;
  onCancel: () => void;
}

/** Arithmetic parent gate. Children aged 3-9 rarely solve two-digit sums. */
export const ParentGate: React.FC<ParentGateProps> = ({ onPass, onCancel }) => {
  const [a, b] = useMemo(() => [6 + Math.floor(Math.random() * 6), 7 + Math.floor(Math.random() * 6)], []);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(value) === a + b) {
      onPass();
    } else {
      setWrong(true);
      setValue('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-20 grid place-items-center bg-ink/55 p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
    >
      <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-3 rounded-card bg-white p-5 shadow-card">
        <h2 id="gate-title" className="text-xl font-bold text-ink">
          Grown-ups only
        </h2>
        <label htmlFor="gate-input" className="font-bold">
          What is {a} + {b}?
        </label>
        <input
          id="gate-input"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, ''))}
          className="min-h-[56px] w-full rounded-2xl border-[3px] border-primary-200 px-4 text-lg focus:border-primary-600 focus:outline-none"
        />
        {wrong && (
          <p role="alert" className="text-sm text-danger-600">
            That is not right. Please try again.
          </p>
        )}
        <div className="flex justify-center gap-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">Continue</Button>
        </div>
      </form>
    </div>
  );
};
