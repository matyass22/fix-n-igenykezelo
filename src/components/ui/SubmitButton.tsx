"use client";

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { LoaderCircle } from 'lucide-react';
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

// Pörgő ikonos felirat a kis gombok pendingLabel-jéhez
export function PendingLabel({ children }: { children: ReactNode }) {
  return (
    <>
      <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />
      {children}
    </>
  );
}
