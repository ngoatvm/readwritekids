import React from 'react';

/** Error text for a form. Announced to screen readers. */
export const FormError: React.FC<{ message: string | null }> = ({ message }) =>
  message ? (
    <p role="alert" className="m-0 text-danger-600">
      {message}
    </p>
  ) : null;
