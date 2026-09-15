import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

// Lebegő címkés mezők az ügyféloldali űrlapokhoz: üresen a címke a mezőben áll,
// fókuszra vagy beírt értéknél összemegy és a mező tetejére csúszik. A példák a mező alá kerülnek segédszövegként.

export const fieldId = (name: string) => `mezo-${name}`;
export const errorId = (name: string) => `hiba-${name}`;
const hintId = (name: string) => `sugo-${name}`;

type FieldProps = {
  name: string;
  label: string;
  hint?: string;
  errors?: string[];
  required?: boolean;
  className?: string;
};

// A mező csak a kereten belül görget, így hosszú szövegnél sem csúszik a címke alá
const controlClass = 'peer block w-full bg-transparent px-4 text-base text-slate-900 outline-none';

// Alapból lebegő (kicsi, felül); üres és nem fókuszált mezőnél nagy, a mező közepén
const labelClass = 'absolute left-4 top-2 max-w-[calc(100%-3rem)] truncate text-xs font-semibold transition-all duration-150 peer-[:placeholder-shown:not(:focus)]:top-4 peer-[:placeholder-shown:not(:focus)]:text-base peer-[:placeholder-shown:not(:focus)]:font-normal';

function controlA11y({ name, hint, errors, required }: FieldProps) {
  const invalid = !!errors?.length;
  const describedBy = [hint ? hintId(name) : null, invalid ? errorId(name) : null].filter(Boolean).join(' ');

  return {
    id: fieldId(name),
    name,
    required,
    'aria-invalid': invalid || undefined,
    'aria-describedby': describedBy || undefined,
  };
}

function Field({ name, label, hint, errors, required, className, control, adornment }: FieldProps & { control: ReactNode; adornment?: ReactNode }) {
  const invalid = !!errors?.length;

  return (
    <div className={className}>
      <div
        className={`relative rounded-xl border bg-white transition-colors focus-within:ring-2 ${
          invalid
            ? 'border-red-500 focus-within:ring-red-200'
            : 'border-slate-300 hover:border-slate-400 focus-within:border-brand focus-within:ring-brand-ring'
        }`}
      >
        {control}
        <label htmlFor={fieldId(name)} className={`${labelClass} ${invalid ? 'text-red-700' : 'text-slate-600 peer-focus:text-brand'}`}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
        {adornment}
      </div>
      {hint && <p id={hintId(name)} className="mt-1.5 px-1 text-sm text-slate-600">{hint}</p>}
      {invalid && <p id={errorId(name)} className="mt-1.5 px-1 text-sm font-medium text-red-600">{errors[0]}</p>}
    </div>
  );
}

type NativeOmit = 'id' | 'name' | 'placeholder' | 'className' | 'required';

export function FloatingInput({ name, label, hint, errors, required, className, ...rest }: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, NativeOmit>) {
  const field = { name, label, hint, errors, required, className };

  return (
    <Field
      {...field}
      control={
        // A szóköz placeholder kell a :placeholder-shown alapú címkemozgatáshoz
        <input {...rest} {...controlA11y(field)} placeholder=" " className={`${controlClass} h-14 pt-5`} />
      }
    />
  );
}

export function FloatingTextarea({ name, label, hint, errors, required, className, ...rest }: FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, NativeOmit>) {
  const field = { name, label, hint, errors, required, className };

  return (
    <Field
      {...field}
      control={
        <textarea {...rest} {...controlA11y(field)} placeholder=" " className={`${controlClass} mt-6 pb-3 resize-none`} />
      }
    />
  );
}

// Legördülőben mindig van kiválasztott érték, ezért a címke végig felül marad
export function FloatingSelect({ name, label, hint, errors, required, className, children, ...rest }: FieldProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, NativeOmit>) {
  const field = { name, label, hint, errors, required, className };

  return (
    <Field
      {...field}
      control={
        <select {...rest} {...controlA11y(field)} className={`${controlClass} h-14 pt-5 pr-10 appearance-none`}>
          {children}
        </select>
      }
      adornment={<ChevronDown size={20} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />}
    />
  );
}
