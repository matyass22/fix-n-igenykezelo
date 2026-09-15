"use client";

import { useActionState } from 'react';
import { Save } from 'lucide-react';
import type { CategoryContent } from '@/lib/categories';
import { CATEGORY_ICONS } from '@/components/site/categoryIcons';
import { Card } from '@/components/ui/Card';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { updateCategoryContent, type CategoryContentState } from './actions';

const initialState: CategoryContentState = { status: 'idle' };

// Egy szakág szerkesztője. Minden szakág külön űrlap, így egy mentés csak azt az egyet érinti
export function CategoryContentForm({ content }: { content: CategoryContent }) {
  const [state, formAction] = useActionState(updateCategoryContent, initialState);

  const Icon = CATEGORY_ICONS[content.category];
  const prefix = `${content.category.toLowerCase()}-`;
  const headingId = `${prefix}cim`;
  const fieldErrors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  // Sikertelen mentés után a beküldött értékek maradnak a mezőkben
  const values = state.status === 'error' ? state.values : null;

  return (
    <Card className="p-6">
      <form action={formAction} noValidate aria-labelledby={headingId}>
        <input type="hidden" name="category" value={content.category} />

        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <Icon size={20} aria-hidden="true" />
          </span>
          <h2 id={headingId} className="font-sans text-xl font-semibold">{content.name}</h2>
          {!content.showOnHome && (
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-sm font-semibold text-slate-700">Rejtve a főoldalon</span>
          )}
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-[1fr_9rem]">
          <Field idPrefix={prefix} name="name" label="Név" required errors={fieldErrors.name}>
            {(a11y) => <Input {...a11y} type="text" maxLength={100} defaultValue={values?.name ?? content.name} />}
          </Field>

          <Field idPrefix={prefix} name="sortOrder" label="Sorrend" required hint="Kisebb szám előrébb. Két szakág közé köztes számmal tehetsz egyet (pl. 25)." errors={fieldErrors.sortOrder}>
            {(a11y) => (
              <Input
                {...a11y}
                type="number"
                inputMode="numeric"
                min={0}
                max={999}
                step={1}
                defaultValue={values?.sortOrder ?? content.sortOrder}
              />
            )}
          </Field>

          <Field
            idPrefix={prefix}
            name="description"
            label="Rövid leírás"
            optionalLabel="nem kötelező"
            hint="A főoldalon a név alatt jelenik meg. Ha üres, a munkák száma látszik."
            errors={fieldErrors.description}
            className="md:col-span-2"
          >
            {(a11y) => <Textarea {...a11y} rows={2} maxLength={300} defaultValue={values?.description ?? content.description ?? ''} />}
          </Field>

          <Field
            idPrefix={prefix}
            name="jobs"
            label="Vállalt munkák"
            hint="Soronként egy munka. A főoldalon a szakág lenyitásakor látszik."
            errors={fieldErrors.jobs}
            className="md:col-span-2"
          >
            {(a11y) => (
              <Textarea {...a11y} rows={Math.max(4, content.jobs.length + 1)} defaultValue={values?.jobs ?? content.jobs.join('\n')} />
            )}
          </Field>
        </div>

        <label className="mt-5 flex w-fit cursor-pointer items-center gap-3 font-medium text-ink">
          <input
            type="checkbox"
            name="showOnHome"
            defaultChecked={values ? values.showOnHome : content.showOnHome}
            className="size-5 accent-brand"
          />
          Látható a főoldalon
        </label>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-4 border-t border-slate-200 pt-5">
          <p role="status" className={`text-sm font-medium ${state.status === 'error' ? 'text-red-700' : 'text-emerald-700'}`}>
            {state.status !== 'idle' && state.message}
          </p>
          <SubmitButton pendingLabel="Mentés...">
            <Save size={18} aria-hidden="true" />
            Mentés
          </SubmitButton>
        </div>
      </form>
    </Card>
  );
}
