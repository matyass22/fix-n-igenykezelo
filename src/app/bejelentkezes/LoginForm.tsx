"use client";

import { useActionState } from 'react';
import { AlertCircle, LogIn } from 'lucide-react';
import { Field, Input } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { login } from './actions';

// A böngésző saját felugró hibái helyett a szerver üzenete látszik (noValidate)
export default function LoginForm() {
  const [state, formAction] = useActionState(login, undefined);

  return (
    <form action={formAction} noValidate className="space-y-5">
      <Field name="email" label="E-mail cím">
        {(a11y) => <Input {...a11y} type="email" autoComplete="username" defaultValue={state?.email} />}
      </Field>

      <Field name="password" label="Jelszó">
        {(a11y) => <Input {...a11y} type="password" autoComplete="current-password" />}
      </Field>

      {state?.error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      <SubmitButton pendingLabel="Belépés..." className="w-full">
        <LogIn size={20} aria-hidden="true" />
        Belépés
      </SubmitButton>
    </form>
  );
}
