import type { ChangeEvent } from 'react';
import type { ServiceCategory } from '@prisma/client';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import type { FieldErrors } from '@/lib/validation';
import type { RequestForm } from './requestForm';

type Props = {
  // wizard: árkalkulátor 2. lépése (e-mail kötelező, megjegyzés opcionális)
  // report: hibabejelentés (e-mail opcionális, szakág választható, leírás kötelező)
  variant: 'wizard' | 'report';
  form: RequestForm;
  errors: FieldErrors;
  onChange: (name: keyof RequestForm, value: string) => void;
  categoryNames?: Record<ServiceCategory, string>;
};

export function ContactFields({ variant, form, errors, onChange, categoryNames }: Props) {
  const report = variant === 'report';

  const bind = (name: keyof RequestForm) => ({
    value: form[name],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(name, event.target.value),
  });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field name="guestName" label="Teljes név" required errors={errors.guestName} className="sm:col-span-2">
        {(a11y) => <Input {...a11y} {...bind('guestName')} type="text" autoComplete="name" maxLength={100} />}
      </Field>

      <Field name="guestPhone" label="Telefonszám" required hint="Például: +36 30 123 4567" errors={errors.guestPhone}>
        {(a11y) => <Input {...a11y} {...bind('guestPhone')} type="tel" autoComplete="tel" maxLength={30} />}
      </Field>

      <Field name="guestEmail" label="E-mail" required={!report} optionalLabel="nem kötelező" errors={errors.guestEmail}>
        {(a11y) => <Input {...a11y} {...bind('guestEmail')} type="email" autoComplete="email" maxLength={254} />}
      </Field>

      <Field name="address" label="Pontos cím" required hint="Irányítószám, település, utca, házszám" errors={errors.address} className="sm:col-span-2">
        {(a11y) => <Input {...a11y} {...bind('address')} type="text" autoComplete="street-address" maxLength={200} />}
      </Field>

      {report && categoryNames && (
        <Field name="category" label="Szakág" optionalLabel="nem kötelező" hint="Ha nem tudja, melyik, hagyja így." errors={errors.category} className="sm:col-span-2">
          {(a11y) => (
            <Select {...a11y} {...bind('category')}>
              <option value="">Nem tudom / egyéb</option>
              {Object.entries(categoryNames).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </Select>
          )}
        </Field>
      )}

      <Field
        name="description"
        label={report ? 'A probléma leírása' : 'Megjegyzés'}
        required={report}
        optionalLabel="nem kötelező"
        hint={report ? 'Írja le, mit tapasztalt, mi nem működik.' : 'Mikor kereshetjük? Van-e valamilyen különleges körülmény?'}
        errors={errors.description}
        className="sm:col-span-2"
      >
        {(a11y) => <Textarea {...a11y} {...bind('description')} rows={report ? 5 : 3} maxLength={2000} />}
      </Field>
    </div>
  );
}
