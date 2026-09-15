import { Check } from 'lucide-react';

export type Step = 1 | 2 | 3;

const STEP_LABELS = ['Munkák', 'Elérhetőség', 'Áttekintés'];

// A lépések sora. A már elvégzett lépésre vissza lehet kattintani; mobilon csak a szöveges állapot látszik
export function StepIndicator({ step, onStepClick }: { step: Step; onStepClick: (step: Step) => void }) {
  return (
    <nav aria-label="Az árkalkulátor lépései" className="mb-6">
      <p className="text-sm font-semibold text-slate-700 sm:hidden">
        {step}. lépés a 3-ból: {STEP_LABELS[step - 1]}
      </p>

      <ol className="hidden items-center gap-3 sm:flex">
        {STEP_LABELS.map((label, index) => {
          const number = (index + 1) as Step;
          const done = number < step;
          const current = number === step;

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
