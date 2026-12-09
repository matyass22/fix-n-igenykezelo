"use client";

import { useEffect } from 'react';
import type { ServiceCategory } from '@prisma/client';
import { UNITS } from '@/lib/constants';
import { Field, Input, Select, Textarea, fieldId } from '@/components/ui/Field';
import type { FieldErrors } from '@/lib/validation';
import type { ServiceFormState, ServiceValues } from './actions';

// A mezők sorrendje az űrlapon; hibánál az első hibás mező kap fókuszt
const FIELD_ORDER = ['name', 'category', 'price', 'unit', 'description'] as const;

export function useFocusFirstError(state: ServiceFormState, prefix: string) {
  useEffect(() => {
    if (state.status !== 'error') return;
    const first = FIELD_ORDER.find((name) => state.fieldErrors?.[name]?.length);
    if (first) document.getElementById(fieldId(first, prefix))?.focus();
  }, [state, prefix]);
}

type Props = {
  // Egy oldalon több űrlap is van (új tétel + szerkesztett sor), az előtag teszi egyedivé az azonosítókat
  prefix: string;
  categoryNames: Record<ServiceCategory, string>;
  defaults: ServiceValues;
  errors: FieldErrors;
};

// Az új tétel és a szerkesztés közös mezői
export function ServiceFields({ prefix, categoryNames, defaults, errors }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field idPrefix={prefix} name="name" label="Megnevezés" required errors={errors.name} className="sm:col-span-2">
        {(a11y) => <Input {...a11y} type="text" maxLength={150} placeholder="pl. Konnektor csere" defaultValue={defaults.name} />}
      </Field>

      <Field idPrefix={prefix} name="category" label="Szakág" required errors={errors.category} className="sm:col-span-2">
        {(a11y) => (
          <Select {...a11y} defaultValue={defaults.category}>
            {Object.entries(categoryNames).map(([key, value]) => (
              <option key={key} value={key}>
                {value}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Field idPrefix={prefix} name="price" label="Ár (Ft)" hint="Alanyi adómentes vállalkozás: az ár áfát nem tartalmaz." required errors={errors.price}>
        {(a11y) => (
          <Input {...a11y} type="number" inputMode="numeric" min={0} max={10_000_000} step={1} placeholder="3500" defaultValue={defaults.price} />
        )}
      </Field>

      <Field idPrefix={prefix} name="unit" label="Egység" required errors={errors.unit}>
        {(a11y) => (
          <Select {...a11y} defaultValue={defaults.unit}>
            {UNITS.map((unit) => (
              <option key={unit.value} value={unit.value}>
                {unit.label}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Field
        idPrefix={prefix}
        name="description"
        label="Megjegyzés"
        optionalLabel="nem kötelező"
        hint="Az ügyfél a munka neve alatt látja, pl. „Csak munkadíj, anyag nélkül”."
        errors={errors.description}
        className="sm:col-span-2"
      >
        {(a11y) => <Textarea {...a11y} rows={2} maxLength={1000} defaultValue={defaults.description} />}
      </Field>
    </div>
  );
}
