"use client";

import { useActionState } from 'react';
import { Plus } from 'lucide-react';
import type { ServiceCategory } from '@prisma/client';
import { Card } from '@/components/ui/Card';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { addService, type ServiceFormState } from './actions';
import { ServiceFields, useFocusFirstError } from './ServiceFields';

const initialState: ServiceFormState = { status: 'idle' };
const PREFIX = 'uj-';

export function NewServiceForm({ categoryNames }: { categoryNames: Record<ServiceCategory, string> }) {
  const [state, formAction] = useActionState(addService, initialState);
  useFocusFirstError(state, PREFIX);

  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  // Sikertelen mentés után a beküldött értékek maradnak; sikeres mentés után üres űrlap jön
  const defaults = state.status === 'error'
    ? state.values
    : { category: Object.keys(categoryNames)[0] ?? '', name: '', description: '', price: '', unit: 'db' };

  return (
    <Card className="p-5 sm:p-6 lg:sticky lg:top-6">
      <h2 id="uj-tetel-cim" className="font-sans text-lg font-semibold">
        Új tétel
      </h2>
      <p className="mt-1 text-sm text-slate-600">Mentés után azonnal választható az árkalkulátorban.</p>

      <form action={formAction} noValidate aria-labelledby="uj-tetel-cim" className="mt-5">
        <ServiceFields prefix={PREFIX} categoryNames={categoryNames} defaults={defaults} errors={errors} />

        <SubmitButton pendingLabel="Mentés..." className="mt-6 w-full">
          <Plus size={18} aria-hidden="true" />
          Hozzáadás az árlistához
        </SubmitButton>
        <p role="status" className={`mt-3 text-sm font-medium ${state.status === 'error' ? 'text-red-700' : 'text-emerald-700'}`}>
          {state.status !== 'idle' && state.message}
        </p>
      </form>
    </Card>
  );
}
