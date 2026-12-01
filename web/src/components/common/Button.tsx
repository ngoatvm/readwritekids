import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger';
type ButtonSize = 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 shadow-card',
  secondary: 'bg-white text-accent-600 border-[3px] border-primary-600 hover:bg-primary-50',
  danger: 'bg-danger-600 text-white hover:bg-danger-700 shadow-card',
};

const sizeClasses: Record<ButtonSize, string> = {
  md: 'min-h-[60px] px-7 text-lg',
  lg: 'min-h-[72px] px-10 text-2xl',
};

/**
 * Large, rounded, high-contrast button for children and caregivers.
 *
 * Examples:
 *   <Button size="lg" onClick={next}>Next ▶</Button>
 *   <Button variant="secondary">I'm not sure</Button>
 *   <Button variant="danger">Delete all data</Button>
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...rest
}) => (
  <button
    type="button"
    className={`inline-flex items-center justify-center rounded-full font-bold transition-colors
      focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400
      disabled:cursor-not-allowed disabled:bg-[#b8c0d9] disabled:text-white disabled:border-transparent disabled:shadow-none
      ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    {...rest}
  >
    {children}
  </button>
);
