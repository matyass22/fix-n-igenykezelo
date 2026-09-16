"use client";

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { buttonClasses, type ButtonSize, type ButtonVariant } from './button';

type SubmitButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  // Küldés közben ez jelenik meg a felirat helyett
  pendingLabel?: ReactNode;
};

// Server Action űrlapokhoz: küldés közben letiltja magát, így a lassú válasznál sem kattintanak rá kétszer
export function SubmitButton({ variant, size, pendingLabel, className, disabled, children, ...rest }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      {...rest}
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={buttonClasses({ variant, size, className })}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
