import React, { useState } from 'react';

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  newPassword?: boolean;
  onEnter?: () => void;
}

/** Password input with a show/hide toggle. */
export const PasswordField: React.FC<PasswordFieldProps> = ({ id, label, value, onChange, newPassword, onEnter }) => {
  const [hidden, setHidden] = useState(true);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={hidden ? 'password' : 'text'}
          autoComplete={newPassword ? 'new-password' : 'current-password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
          className="min-h-[56px] w-full rounded-2xl border-[3px] border-primary-200 bg-white px-4 pr-20 text-lg focus:border-primary-600 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setHidden((h) => !h)}
          aria-label={hidden ? 'Show password' : 'Hide password'}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-2 text-sm text-primary-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400"
        >
          {hidden ? 'Show' : 'Hide'}
        </button>
      </div>
    </div>
  );
};
