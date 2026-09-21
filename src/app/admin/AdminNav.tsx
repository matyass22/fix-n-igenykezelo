"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  // A jegyszerkesztő a diszpécser pult része, ott is ez a menüpont aktív
  { href: '/admin/dashboard', label: 'Diszpécser pult', match: ['/admin/dashboard', '/admin/jegyek'] },
  { href: '/admin/katalogus', label: 'Árlista', match: ['/admin/katalogus'] },
  { href: '/admin/szakagak', label: 'Szakágak', match: ['/admin/szakagak'] },
  // Az üres jótállási jegy a munkalap mellől érhető el
  { href: '/admin/munkalap', label: 'Munkalap', match: ['/admin/munkalap', '/admin/jotallas'] },
  { href: '/admin/belepesek', label: 'Belépések', match: ['/admin/belepesek'] },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin menü" className="order-last w-full md:order-none md:w-auto">
      <ul className="flex flex-wrap gap-1">
        {LINKS.map((link) => {
          const active = link.match.some((prefix) => pathname.startsWith(prefix));
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`block rounded-lg px-3 py-2 font-semibold transition-colors ${
                  active ? 'bg-brand-soft text-brand' : 'text-slate-700 hover:bg-slate-100 hover:text-ink'
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
