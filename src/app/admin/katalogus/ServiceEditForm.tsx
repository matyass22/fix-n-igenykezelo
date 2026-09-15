"use client";

import { useActionState, useEffect } from 'react';
import { Save } from 'lucide-react';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import { buttonClasses } from '@/components/ui/button';
import { fieldId } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { updateService, type ServiceFormState } from './actions';
import { ServiceFields, useFocusFirstError } from './ServiceFields';

const initialState: ServiceFormState = { status: 'idle' };

type Props = {
  service: ServiceCatalog;
  categoryNames: Record<ServiceCategory, string>;
  // Sikeres mentés után a lista bezárja a szerkesztőt
  onSaved: () => void;
  onCancel: () => void;
};

// Egy árlista sor szerkesztője a sor helyén
export function ServiceEditForm({ service, categoryNames, onSaved, onCancel }: Props) {
  const [state, formAction] = useActionState(async (previous: ServiceFormState, formData: FormData) => {
    const result = await updateService(previous, formData);
    if (result.status === 'success') onSaved();
    return result;
  }, initialState);

  const prefix = `szerk-${service.id}-`;
  useFocusFirstError(state, prefix);

  // Megnyitáskor a megnevezés mezőre kerül a fókusz
  useEffect(() => {
    document.getElementById(fieldId('name', prefix))?.focus();
  }, [prefix]);

  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  const defaults = state.status === 'error'
    ? state.values
    : {
        category: service.category,
        name: service.name,
        description: service.description ?? '',
        price: String(service.price),
        unit: service.unit,
      };

  return (
    <form
      action={formAction}
      noValidate
      aria-label={`${service.name} szerkesztése`}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel();
      }}
    >
      <input type="hidden" name="id" value={service.id} />
      <ServiceFields prefix={prefix} categoryNames={categoryNames} defaults={defaults} errors={errors} />

      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        <p role="status" className="mr-auto text-sm font-medium text-red-700">
          {state.status === 'error' && state.message}
        </p>
        <button type="button" onClick={onCancel} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          Mégse
        </button>
        <SubmitButton size="sm" pendingLabel="Mentés...">
          <Save size={16} aria-hidden="true" />
          Mentés
        </SubmitButton>
      </div>
    </form>
  );
}
