"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import { formatPrice } from '@/lib/constants';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';
import { submitAppointment } from './actions';
import { useCart } from './useCart';
import { ServicePicker } from './ServicePicker';
import { CartPanel, MobileCartBar } from './CartSummary';
import { PriceNotes } from './PriceNotes';
import { ContactFields } from './ContactFields';
import { ErrorSummary } from './ErrorSummary';
import { StepIndicator, type Step } from './StepIndicator';
import { HoneypotField, useSubmitGuard } from './submitGuard';
import { SummaryStep } from './SummaryStep';
import {
  CONTACT_FIELDS, buildPayload, pickErrors, validatePayload, type RequestForm, type SubmitError,
} from './requestForm';

const stepHref = (step: Step) => (step === 1 ? '/felmeres' : `/felmeres?lepes=${step}`);

// Lépésváltás a böngésző saját előzményeivel: azonnali (nincs szerverkérés), a vissza gomb is működik,
// és a Next useSearchParams-a követi a változást
function navigateToStep(step: Step, replace = false) {
  if (replace) window.history.replaceState(null, '', stepHref(step));
  else window.history.pushState(null, '', stepHref(step));
}

// A lépések címe: lépésváltáskor programból kap fókuszt (képernyőolvasónak), ezért nem kap fókuszkeretet;
// a görgetés a ragadós fejléc alá igazodik
export const STEP_HEADING_CLASS = 'scroll-mt-24 font-sans text-2xl font-semibold focus:outline-none';

export default function EstimateWizard({
  services,
  categoryNames,
  form,
  onFieldChange,
}: {
  services: ServiceCatalog[];
  categoryNames: Record<ServiceCategory, string>;
  form: RequestForm;
  onFieldChange: (name: keyof RequestForm, value: string) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedStep = Number(searchParams.get('lepes'));
  const step: Step = requestedStep === 2 || requestedStep === 3 ? requestedStep : 1;

  const { cart, hydrated, setQuantity, clear } = useCart();

  // Csak a most is elérhető szolgáltatások kerülnek a kosárba (a tárolt kosár régebbi lehet az árlistánál)
  const lines = useMemo(
    () => services.filter((service) => cart[service.id]).map((service) => ({ service, quantity: cart[service.id] })),
    [services, cart],
  );
  const total = lines.reduce((sum, line) => sum + line.service.price * line.quantity, 0);

  const [cartError, setCartError] = useState<string | null>(null);
  const [showContactErrors, setShowContactErrors] = useState(false);
  const [submitError, setSubmitError] = useState<SubmitError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Minden sikertelen kísérlet új fókuszt ad a hibaösszesítőnek
  const [attempt, setAttempt] = useState(0);
  const submittedRef = useRef(false);
  const { trap, setTrap, getGuard } = useSubmitGuard();

  // Az üres kosár hibája csak addig látszik, amíg tényleg üres a kosár
  const visibleCartError = lines.length === 0 ? cartError : null;

  const payload = buildPayload('WIZARD', form, lines);
  const contactErrors = pickErrors(validatePayload(payload), CONTACT_FIELDS);
  const contactValid = Object.keys(contactErrors).length === 0;

  // Frissítés vagy közvetlen link után: kosár nélkül nincs 2-3. lépés, elérhetőség nélkül nincs áttekintés
  useEffect(() => {
    if (!hydrated || submittedRef.current) return;
    if (step > 1 && lines.length === 0) navigateToStep(1, true);
    else if (step === 3 && !contactValid) navigateToStep(2, true);
  }, [hydrated, step, lines.length, contactValid]);

  // Lépésváltáskor a lépés címére kerül a fókusz, és oda görgetünk. Az előző lépéshez hasonlítunk, így
  // az oldal betöltésekor (és a fejlesztői StrictMode kettős effektfuttatásakor) nem vesszük el a fókuszt
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef(step);
  useEffect(() => {
    if (previousStepRef.current === step) return;
    previousStepRef.current = step;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [step]);

  const continueFromCart = () => {
    if (lines.length === 0) {
      setCartError('Válasszon legalább egy munkát a továbblépéshez.');
      return;
    }
    setCartError(null);
    navigateToStep(2);
  };

  const continueFromContact = (event: FormEvent) => {
    event.preventDefault();
    if (!contactValid) {
      setShowContactErrors(true);
      setAttempt((value) => value + 1);
      return;
    }
    navigateToStep(3);
  };

  const submit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await submitAppointment(payload, getGuard());
      if (result.ok) {
        submittedRef.current = true;
        clear();
        router.push('/felmeres/sikeres');
        return;
      }

      setSubmitError(result);
      setAttempt((value) => value + 1);
      // Ha a szerver az elérhetőségi adatokat kifogásolja, azokat a 2. lépésben lehet javítani
      if (Object.keys(pickErrors(result.fieldErrors ?? {}, CONTACT_FIELDS)).length > 0) {
        setShowContactErrors(true);
        navigateToStep(2);
      }
    } catch (error) {
      console.error('Hiba történt a küldéskor:', error);
      setSubmitError({ message: 'Hiba történt a küldés során. Kérjük, próbálja újra.' });
      setAttempt((value) => value + 1);
    }

    setIsSubmitting(false);
  };

  return (
    <div>
      <StepIndicator step={step} onStepClick={(target) => navigateToStep(target)} />

      {step === 1 && (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section aria-labelledby="lepes-cim">
            <h2 id="lepes-cim" ref={headingRef} tabIndex={-1} className={`${STEP_HEADING_CLASS} mb-4`}>
              Mire lenne szüksége?
            </h2>
            <ServicePicker services={services} categoryNames={categoryNames} cart={cart} onQuantityChange={setQuantity} />
            <p className="mt-5 text-slate-700">
              Nem találja, amire szüksége van?{' '}
              <Link href="/felmeres?mod=hiba" scroll={false} className="font-semibold text-brand underline hover:text-brand-hover">
                Küldjön hibabejelentést
              </Link>
            </p>
            <PriceNotes className="mt-5 lg:hidden" />
            {/* Mobilon hely a rögzített kosársávnak, hogy ne takarja a lista végét */}
            <div className="h-28 lg:hidden" aria-hidden="true" />
          </section>

          <aside aria-label="Kosár" className="hidden lg:sticky lg:top-24 lg:block">
            <CartPanel lines={lines} total={total} error={visibleCartError} onContinue={continueFromCart} />
          </aside>
          <MobileCartBar count={lines.length} total={total} error={visibleCartError} onContinue={continueFromCart} />

          <p className="sr-only" aria-live="polite">
            {hydrated ? `Kosár: ${lines.length} munka, becsült összeg ${formatPrice(total)}` : ''}
          </p>
        </div>
      )}

      {step === 2 && (
        <section aria-labelledby="lepes-cim" className="max-w-2xl">
          <Card className="p-6 md:p-8">
            <h2 id="lepes-cim" ref={headingRef} tabIndex={-1} className={STEP_HEADING_CLASS}>
              Elérhetőség
            </h2>
            <p className="mt-1 text-slate-600">Ezeken az elérhetőségeken keressük a részletek egyeztetéséhez.</p>

            <form noValidate onSubmit={continueFromContact} className="mt-6 space-y-6">
              <HoneypotField value={trap} onChange={setTrap} />
              {showContactErrors && !contactValid && (
                <ErrorSummary message="Kérjük, javítsa a hibásan kitöltött mezőket." fieldErrors={contactErrors} focusKey={attempt} />
              )}

              <ContactFields variant="wizard" form={form} errors={showContactErrors ? contactErrors : {}} onChange={onFieldChange} />

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => navigateToStep(1)} className={buttonClasses({ variant: 'secondary' })}>
                  <ChevronLeft size={18} aria-hidden="true" />
                  Vissza a munkákhoz
                </button>
                <button type="submit" className={buttonClasses()}>
                  Tovább az áttekintéshez
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </form>
          </Card>
        </section>
      )}

      {step === 3 && (
        <SummaryStep
          headingRef={headingRef}
          lines={lines}
          total={total}
          form={form}
          submitError={submitError}
          attempt={attempt}
          isSubmitting={isSubmitting}
          onEdit={(target) => navigateToStep(target)}
          onSubmit={submit}
        />
      )}
    </div>
  );
}
