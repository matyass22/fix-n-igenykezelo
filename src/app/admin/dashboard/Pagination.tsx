import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { AppointmentStatus } from '@prisma/client';
import { buttonClasses } from '@/components/ui/button';
import { dashboardHref } from './tabs';

type Props = { status: AppointmentStatus; page: number; pageCount: number; total: number; pageSize: number };

// Előző / következő lapozás. Egyetlen oldalnál nem jelenik meg
export function Pagination({ status, page, pageCount, total, pageSize }: Props) {
  if (pageCount <= 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const secondary = buttonClasses({ variant: 'secondary', size: 'sm' });

  return (
    <nav aria-label="Lapozás" className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <p className="text-sm tabular-nums text-slate-600">
        {from}–{to}. jegy, összesen {total}
      </p>
      <div className="flex items-center gap-3">
        {page > 1 ? (
          <Link href={dashboardHref(status, page - 1)} className={secondary}>
            <ChevronLeft size={16} aria-hidden="true" />
            Előző
          </Link>
        ) : (
          <button type="button" disabled className={secondary}>
            <ChevronLeft size={16} aria-hidden="true" />
            Előző
          </button>
        )}
        <span className="text-sm font-semibold tabular-nums text-ink" aria-current="page">
          {page}. oldal / {pageCount}
        </span>
        {page < pageCount ? (
          <Link href={dashboardHref(status, page + 1)} className={secondary}>
            Következő
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" disabled className={secondary}>
            Következő
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </nav>
  );
}
