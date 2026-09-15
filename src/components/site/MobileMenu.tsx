"use client";

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { buttonClasses } from '@/components/ui/button';
import { NAV_LINKS } from './navLinks';

// Mobilos menü: a fejléc alá nyíló panel. Escape-re és menüpont választására bezárul
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        className={buttonClasses({ variant: 'ghost', size: 'icon' })}
      >
        {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        <span className="sr-only">{open ? 'Menü bezárása' : 'Menü megnyitása'}</span>
      </button>

      <nav
        id={panelId}
        hidden={!open}
        aria-label="Főmenü"
        className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-card animate-fade-in"
      >
        <ul className="px-4 py-2">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-3 text-base font-semibold text-ink hover:bg-slate-100"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
