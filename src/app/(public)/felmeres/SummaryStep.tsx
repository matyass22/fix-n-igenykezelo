import type { RefObject } from 'react';
import { ChevronLeft, Send } from 'lucide-react';
import { formatPrice } from '@/lib/constants';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';
import { ErrorSummary } from './ErrorSummary';
import type { Step } from './StepIndicator';
import type { CartLine, RequestForm, SubmitError } from './requestForm';
import { PriceNotes } from './PriceNotes';
import { PrivacyNotice } from './PrivacyNotice';

type Props = {
  // A lépés címe: lépésváltáskor ez kap fókuszt
  headingRef: RefObject<HTMLHeadingElement | null>;
  lines: CartLine[];
  total: number;
  form: RequestForm;
  submitError: SubmitError | null;
  attempt: number;
  isSubmitting: boolean;
  onEdit: (step: Step) => void;
  onSubmit: () => void;
};

// Az árkalkulátor 3. lépése: minden adat egy helyen, küldés előtt
export function SummaryStep({ headingRef, lines, total, form, submitError, attempt, isSubmitting, onEdit, onSubmit }: Props) {
  const contactRows = [
    { label: 'Név', value: form.guestName },
    { label: 'Telefonszám', value: form.guestPhone },
    { label: 'E-mail', value: form.guestEmail },
    { label: 'Cím', value: form.address },
    { label: 'Megjegyzés', value: form.description },
  ].filter((row) => row.value.trim());

  return (
    <section aria-labelledby="lepes-cim" className="max-w-4xl">
      <Card className="p-6 md:p-8">
        <h2 id="lepes-cim" ref={headingRef} tabIndex={-1} className="scroll-mt-24 font-sans text-2xl font-semibold focus:outline-none">
          Áttekintés
        </h2>
        <p className="mt-1 text-slate-600">Ellenőrizze az adatokat, majd küldje el az igényét. Munkatársunk hamarosan keresi.</p>

        {submitError && (
          <div className="mt-6">
            <ErrorSummary message={submitError.message} fieldErrors={submitError.fieldErrors} focusKey={attempt} />
          </div>
        )}

        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-semibold">Kiválasztott munkák</h3>
              <button type="button" onClick={() => onEdit(1)} className="text-sm font-semibold text-brand hover:underline">
                Módosítás<span className="sr-only">: kiválasztott munkák</span>
              </button>
            </div>
            <ul className="mt-3 divide-y divide-slate-100">
              {lines.map(({ service, quantity }) => (
                <li key={service.id} className="flex justify-between gap-3 py-2.5 text-sm">
                  <span className="text-slate-700">
                    <span className="font-semibold tabular-nums text-ink">{quantity} ×</span> {service.name}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-ink">{formatPrice(service.price * quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-slate-200 pt-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-ink">Becsült végösszeg</span>
                <span className="font-heading text-3xl font-bold tabular-nums text-ink">{formatPrice(total)}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">A végleges árat egyeztetés után rögzítjük.</p>
              <PriceNotes className="mt-3" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-semibold">Elérhetőség</h3>
              <button type="button" onClick={() => onEdit(2)} className="text-sm font-semibold text-brand hover:underline">
                Módosítás<span className="sr-only">: elérhetőség</span>
              </button>
            </div>
            <dl className="mt-3 space-y-2.5 text-sm">
              {contactRows.map((row) => (
                <div key={row.label}>
                  <dt className="text-slate-600">{row.label}</dt>
                  <dd className="whitespace-pre-line font-medium text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <PrivacyNotice className="mt-8 border-t border-slate-200 pt-6" />

        <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button type="button" onClick={() => onEdit(2)} className={buttonClasses({ variant: 'secondary' })}>
            <ChevronLeft size={18} aria-hidden="true" />
            Vissza
          </button>
          <button type="button" onClick={onSubmit} disabled={isSubmitting} aria-busy={isSubmitting || undefined} className={buttonClasses({ size: 'lg' })}>
            {isSubmitting ? 'Küldés...' : 'Igény elküldése'}
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
      </Card>
    </section>
  );
}
