"use client";

import { useActionState } from 'react';
import { AlertCircle, LogIn } from 'lucide-react';
import { login } from './actions';

const inputClass = "w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-500 outline-none focus:border-brand focus:ring-2 focus:ring-brand-ring transition-all";

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, undefined);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-2">E-mail cím</label>
        <input
          id="email"
          type="email"
          name="email"
          required
          autoComplete="username"
          defaultValue={state?.email}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-bold text-slate-700 mb-2">Jelszó</label>
        <input
          id="password"
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </div>

      {state?.error && (
        <div role="alert" className="flex items-start gap-2 p-3 rounded-xl border border-red-200 bg-red-50 text-sm font-medium text-red-700">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full flex items-center justify-center gap-2 py-3.5 bg-brand hover:bg-brand-hover disabled:bg-slate-300 disabled:text-slate-600 text-white font-bold rounded-xl transition-colors"
      >
        <LogIn size={20} aria-hidden="true" />
        {isPending ? 'Belépés...' : 'Belépés'}
      </button>
    </form>
  );
}
