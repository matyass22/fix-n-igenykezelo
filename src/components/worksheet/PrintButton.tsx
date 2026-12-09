"use client";

import { Printer } from 'lucide-react';
import { buttonClasses } from '@/components/ui/button';

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClasses()}>
      <Printer size={18} aria-hidden="true" />
      Nyomtatás
    </button>
  );
}
