"use client";

import { useEffect, useRef, useState } from 'react';
import type { SubmitGuard } from '@/lib/spam';

// Csapdamező és kitöltési idő az űrlapokhoz. A mezőt ember nem látja és nem is éri el billentyűzettel
export function useSubmitGuard() {
  // Az időt effektben vesszük fel: renderelés közben nem hívunk Date.now()-t
  const openedAt = useRef<number | null>(null);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const [trap, setTrap] = useState('');

  return {
    trap,
    setTrap,
    getGuard: (): SubmitGuard => ({
      trap,
      elapsedMs: openedAt.current === null ? 0 : Date.now() - openedAt.current,
    }),
  };
}

export function HoneypotField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
      <label htmlFor="ceges-weboldal">Ezt a mezőt hagyja üresen</label>
      <input
        id="ceges-weboldal"
        name="ceges-weboldal"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
