import Link from 'next/link';
import type { AppointmentStatus } from '@prisma/client';
import { DASHBOARD_TABS, dashboardHref } from './tabs';

// Fülek linkként: a kiválasztott fül az URL-ben van, így frissítés és vissza gomb után is megmarad.
// Keskeny kijelzőn a fülsor vízszintesen görgethető, az oldal nem
export function StatusTabs({ activeKey, counts }: { activeKey: string; counts: Record<AppointmentStatus, number> }) {
  return (
    <nav aria-label="Jegyek státusz szerint" className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max border-b border-slate-200">
        {DASHBOARD_TABS.map((tab) => {
          const active = tab.key === activeKey;
          return (
            <li key={tab.key}>
              <Link
                href={dashboardHref(tab.status)}
                aria-current={active ? 'page' : undefined}
                className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-3 font-semibold transition-colors focus-visible:-outline-offset-2 ${
                  active ? 'border-brand text-brand' : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-ink'
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-sm tabular-nums ${
                    active ? 'bg-brand-soft text-brand' : 'bg-slate-200/70 text-slate-700'
                  }`}
                >
                  {counts[tab.status]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
