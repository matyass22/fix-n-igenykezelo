import { Check } from 'lucide-react';

export type Step = 1 | 2 | 3;

const STEP_LABELS = ['Munkák', 'Elérhetőség', 'Áttekintés'];

// A lépések címe: lépésváltáskor programból kap fókuszt (képernyőolvasónak), ezért nem kap fókuszkeretet;
// a görgetés a ragadós fejléc alá igazodik
export const STEP_HEADING_CLASS = 'scroll-mt-24 font-sans text-2xl font-semibold focus:outline-none';

// A lépések sora. A már elvégzett lépésre vissza lehet kattintani.
// Mobilon három keskeny sáv a lépések nevével, szélesebb kijelzőn számozott körök
export function StepIndicator({ step, onStepClick }: { step: Step; onStepClick: (step: Step) => void }) {
  const steps = STEP_LABELS.map((label, index) => {
    const number = (index + 1) as Step;
    return { label, number, done: number < step, current: number === step };
  });

  return (
    <nav aria-label="Az árkalkulátor lépései" className="mb-6">
      <ol className="grid grid-cols-3 gap-2 sm:hidden">
        {steps.map(({ label, number, done, current }) => {
          const content = (
            <>
              <span aria-hidden="true" className={`block h-1.5 rounded-full ${done || current ? 'bg-brand' : 'bg-slate-200'}`} />
              <span className={`mt-2 block text-sm ${current ? 'font-semibold text-ink' : 'text-slate-600'}`}>
                <span className="sr-only">{number}. lépés: </span>
                {label}
              </span>
            </>
          );

          return (
            <li key={label}>
              {done ? (
                <button type="button" onClick={() => onStepClick(number)} className="block w-full rounded-md py-1 text-left">
                  {content}
                  <span className="sr-only"> (kész, visszalépés ide)</span>
                </button>
              ) : (
                <span aria-current={current ? 'step' : undefined} className="block py-1">
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <ol className="hidden items-center gap-3 sm:flex">
        {steps.map(({ label, number, done, current }) => {
          const marker = (
            <>
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  done || current ? 'bg-brand text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {done ? <Check size={16} aria-hidden="true" /> : number}
              </span>
              <span className={`font-semibold ${current ? 'text-ink' : 'text-slate-600'}`}>{label}</span>
            </>
          );

          return (
            <li key={label} className="flex items-center gap-3">
              {done ? (
                <button type="button" onClick={() => onStepClick(number)} className="flex items-center gap-2 rounded-lg hover:underline">
                  {marker}
                  <span className="sr-only"> (kész, visszalépés ide)</span>
                </button>
              ) : (
                <span aria-current={current ? 'step' : undefined} className="flex items-center gap-2">
                  {marker}
                </span>
              )}
              {number < 3 && <span aria-hidden="true" className="h-px w-10 bg-slate-300" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
