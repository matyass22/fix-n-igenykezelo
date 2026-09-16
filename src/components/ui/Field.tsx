import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

// Űrlapmező: címke a mező felett, alatta segédszöveg és hibaüzenet, az aria kötésekkel együtt.
// A vezérlőt a hívó rendereli, a Field csak az azonosítókat és az aria attribútumokat adja át neki.
// Ha egy oldalon több azonos mezőnevű űrlap van, az idPrefix teszi egyedivé az azonosítókat

export const fieldId = (name: string, prefix = '') => `${prefix}mezo-${name}`;
export const errorId = (name: string, prefix = '') => `${prefix}hiba-${name}`;
const hintId = (name: string, prefix = '') => `${prefix}sugo-${name}`;

export const controlClasses =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-slate-500 outline-none transition-colors hover:border-slate-400 focus:border-brand focus:ring-2 focus:ring-brand-ring aria-invalid:border-red-600 aria-invalid:focus:ring-red-200 disabled:bg-slate-100 disabled:text-slate-600';

export type ControlA11y = {
  id: string;
  name: string;
  required?: boolean;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
};

type FieldProps = {
  name: string;
  label: ReactNode;
  hint?: ReactNode;
  errors?: string[];
  required?: boolean;
  // Nem kötelező mezőnél a címke után zárójelben jelenik meg, pl. „opcionális”
  optionalLabel?: string;
  idPrefix?: string;
  className?: string;
  children: (a11y: ControlA11y) => ReactNode;
};

export function Field({ name, label, hint, errors, required, optionalLabel, idPrefix = '', className, children }: FieldProps) {
  const invalid = !!errors?.length;
  const describedBy = [hint ? hintId(name, idPrefix) : null, invalid ? errorId(name, idPrefix) : null].filter(Boolean).join(' ');

  return (
    <div className={className}>
      <label htmlFor={fieldId(name, idPrefix)} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
        {required && <span className="text-red-700" aria-hidden="true"> *</span>}
        {!required && optionalLabel && <span className="font-normal text-slate-600"> ({optionalLabel})</span>}
      </label>
      {children({
        id: fieldId(name, idPrefix),
        name,
        required,
        'aria-invalid': invalid || undefined,
        'aria-describedby': describedBy || undefined,
      })}
      {hint && <p id={hintId(name, idPrefix)} className="mt-1.5 text-sm text-slate-600">{hint}</p>}
      {invalid && <p id={errorId(name, idPrefix)} className="mt-1.5 text-sm font-medium text-red-700">{errors[0]}</p>}
    </div>
  );
}

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${controlClasses} ${className}`} />;
}

export function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${controlClasses} resize-y ${className}`} />;
}

// Saját nyíl a böngésző alapértelmezettje helyett. A containerClassName a körülvevő elemre kerül (pl. flex-1 egy sorban)
export function Select({ className = '', containerClassName = '', ...props }: SelectHTMLAttributes<HTMLSelectElement> & { containerClassName?: string }) {
  return (
    <div className={`relative ${containerClassName}`}>
      <select {...props} className={`${controlClasses} appearance-none pr-10 ${className}`} />
      <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
    </div>
  );
}
