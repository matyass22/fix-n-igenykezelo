"use client";

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Send } from 'lucide-react';
import type { ServiceCategory } from '@prisma/client';
import type { ActionError } from '@/lib/validation';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';
import { submitAppointment } from './actions';
import { ContactFields } from './ContactFields';
import { ErrorSummary } from './ErrorSummary';
import { buildPayload, validatePayload, type RequestForm } from './requestForm';
import { PrivacyNotice } from './PrivacyNotice';
import { HoneypotField, useSubmitGuard } from './submitGuard';

// Általános hibabejelentés: annak, aki nem tudja pontosan, milyen munka kell
export default function SimpleReportForm({
  categoryNames,
  form,
  onFieldChange,
}: {
  categoryNames: Record<ServiceCategory, string>;
  form: RequestForm;
  onFieldChange: (name: keyof RequestForm, value: string) => void;
}) {
  const router = useRouter();
  const [showErrors, setShowErrors] = useState(false);
  const [serverError, setServerError] = useState<ActionError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { trap, setTrap, getGuard } = useSubmitGuard();

  const payload = buildPayload('SIMPLE', form, []);
  const clientErrors = validatePayload(payload);
  const valid = Object.keys(clientErrors).length === 0;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setServerError(null);

    if (!valid) {
      setShowErrors(true);
      setAttempt((value) => value + 1);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitAppointment(payload, getGuard());
      if (result.ok) {
        router.push('/felmeres/sikeres');
        return;
      }
      setServerError(result);
    } catch (error) {
      console.error('Hiba történt a küldéskor:', error);
      setServerError({ ok: false, message: 'Hiba történt a küldés során. Kérjük, próbálja újra.' });
    }
    setAttempt((value) => value + 1);
    setIsSubmitting(false);
  };

  const shownErrors = { ...(showErrors ? clientErrors : {}), ...(serverError?.fieldErrors ?? {}) };
  const summaryMessage = serverError?.message ?? (showErrors && !valid ? 'Kérjük, javítsa a hibásan kitöltött mezőket.' : null);

  return (
    <Card className="max-w-2xl p-6 md:p-8">
      <form noValidate onSubmit={handleSubmit} aria-label="Hibabejelentés" className="space-y-6">
        <HoneypotField value={trap} onChange={setTrap} />
        {summaryMessage && <ErrorSummary message={summaryMessage} fieldErrors={shownErrors} focusKey={attempt} />}

        <ContactFields variant="report" form={form} errors={shownErrors} onChange={onFieldChange} categoryNames={categoryNames} />

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm text-slate-600">Munkatársunk hamarosan felveszi Önnel a kapcsolatot.</p>
            <PrivacyNotice />
          </div>
          <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting || undefined} className={buttonClasses({ size: 'lg' })}>
            {isSubmitting ? 'Küldés...' : 'Bejelentés elküldése'}
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
      </form>
    </Card>
  );
}
