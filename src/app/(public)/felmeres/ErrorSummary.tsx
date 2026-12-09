"use client";

import { useEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { fieldId } from '@/components/ui/Field';
import type { FieldErrors } from '@/lib/validation';
import { FIELD_LABELS } from './requestForm';

// Fókuszálható hibaösszesítő, minden hibás mezőre linkkel. Minden új sikertelen kísérletnél (focusKey)
// megkapja a fókuszt, így billentyűzettel és képernyőolvasóval is azonnal észrevehető
export function ErrorSummary({ message, fieldErrors, focusKey }: { message: string; fieldErrors?: FieldErrors; focusKey: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, [focusKey]);

  const entries = Object.entries(fieldErrors ?? {}).filter(([, messages]) => messages?.length);

  return (
    <div ref={ref} role="alert" tabIndex={-1} className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 focus:outline-none">
      <p className="flex items-start gap-2 font-semibold">
        <AlertCircle size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
        {message}
      </p>
      {entries.length > 0 && (
        <ul className="ml-7 mt-2 list-disc space-y-1">
          {entries.map(([name, messages]) => (
            <li key={name}>
              {name === 'items' ? (
                <span>{FIELD_LABELS.items}: {messages?.[0]}</span>
              ) : (
                <a href={`#${fieldId(name)}`} className="underline hover:no-underline">
                  {FIELD_LABELS[name] ?? name}: {messages?.[0]}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
