import Link from 'next/link';
import { ExternalLink, History, Mail, MapPin, Phone, Printer, ShieldCheck, StickyNote } from 'lucide-react';
import type { ServiceCategory } from '@prisma/client';
import { formatDateTime, formatPrice } from '@/lib/constants';
import { phoneHref } from '@/lib/company';
import type { DashboardTicket } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { TicketActions } from './TicketActions';

const mapsHref = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

const chipClasses = 'rounded-md px-2 py-0.5 text-sm font-semibold';

export function TicketCard({ ticket, categoryNames }: { ticket: DashboardTicket; categoryNames: Record<ServiceCategory, string> }) {
  const titleId = `jegy-${ticket.id}`;
  // Tétel nélküli jegy: szabad szöveges hibabejelentés
  const isReport = ticket.items.length === 0;

  const total = ticket.items.reduce((sum, item) => sum + item.priceAtBooking * item.quantity, 0);
  // Az egyeztetés során változott-e a végösszeg az ügyfél által beküldötthöz képest
  const totalChanged = ticket.originalTotal !== null && ticket.originalTotal !== total;

  // Ha az adminnál be van állítva a szakág (a szerkesztőben megadható), az a mérvadó; egyébként a tételekből olvassuk ki
  const categories = ticket.category
    ? [ticket.category]
    : Array.from(new Set(ticket.items.map((item) => item.serviceCatalog.category)));

  const hasNotes = !!ticket.description || !!ticket.adminNote;

  return (
    <Card className="p-5 sm:p-6">
      <article aria-labelledby={titleId}>
        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${chipClasses} border border-slate-300 text-slate-700`}>
                {isReport ? 'Hibabejelentés' : 'Árkalkuláció'}
              </span>
              {categories.map((category) => (
                <span key={category} className={`${chipClasses} bg-slate-100 text-slate-700`}>
                  {categoryNames[category]}
                </span>
              ))}
            </div>
            <h3 id={titleId} className="mt-2 text-xl font-semibold text-ink">
              {ticket.guestName}
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Beküldve: <time dateTime={ticket.createdAt.toISOString()}>{formatDateTime(ticket.createdAt)}</time>
              {ticket.editedAt && (
                <>
                  {' · '}Módosítva: <time dateTime={ticket.editedAt.toISOString()}>{formatDateTime(ticket.editedAt)}</time>
                </>
              )}
            </p>
          </div>

          {!isReport && (
            <div className="shrink-0 sm:text-right">
              <p className="text-sm text-slate-600">{totalChanged ? 'Egyeztetett végösszeg' : 'Becsült végösszeg'}</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-ink">{formatPrice(total)}</p>
              {totalChanged && (
                <p className="text-sm tabular-nums text-slate-600">Ügyfél becslése: {formatPrice(ticket.originalTotal!)}</p>
              )}
            </div>
          )}
        </header>

        {/* A diszpécser telefonról dolgozik: a szám hívható, a cím térképen nyílik meg */}
        <ul className="mt-3 flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-1">
          <li>
            <a href={phoneHref(ticket.guestPhone)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline sm:min-h-9">
              <Phone size={18} aria-hidden="true" />
              <span className="tabular-nums">{ticket.guestPhone}</span>
            </a>
          </li>
          {ticket.guestEmail && (
            <li className="min-w-0">
              <a href={`mailto:${ticket.guestEmail}`} className="inline-flex min-h-11 max-w-full items-center gap-2 text-brand hover:underline sm:min-h-9">
                <Mail size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{ticket.guestEmail}</span>
              </a>
            </li>
          )}
          <li className="min-w-0">
            <a
              href={mapsHref(ticket.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-brand hover:underline sm:min-h-9"
            >
              <MapPin size={18} className="shrink-0" aria-hidden="true" />
              <span>{ticket.address}</span>
              <ExternalLink size={14} className="shrink-0" aria-hidden="true" />
              <span className="sr-only">(térkép, új lapon)</span>
            </a>
          </li>
        </ul>

        {(!isReport || hasNotes) && (
          <div className={`mt-4 grid gap-5 border-t border-slate-200 pt-4 ${!isReport && hasNotes ? 'lg:grid-cols-2 lg:gap-8' : ''}`}>
            {!isReport && (
              <div>
                <h4 className="text-sm font-semibold text-slate-600">Tételek</h4>
                <ul className="mt-1 divide-y divide-slate-100">
                  {ticket.items.map((item) => (
                    <li key={item.id} className="flex items-baseline justify-between gap-4 py-2">
                      <span className="min-w-0">
                        <span className="block font-medium text-ink">{item.serviceCatalog.name}</span>
                        <span className="block text-sm tabular-nums text-slate-600">
                          {item.quantity} {item.serviceCatalog.unit} × {formatPrice(item.priceAtBooking)}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-ink">{formatPrice(item.priceAtBooking * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {hasNotes && (
              <div className="space-y-4">
                {ticket.description && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-600">{isReport ? 'Hiba leírása' : 'Ügyfél megjegyzése'}</h4>
                    <p className="mt-1 whitespace-pre-line text-slate-800">{ticket.description}</p>
                  </div>
                )}
                {ticket.adminNote && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <h4 className="flex items-center gap-1.5 text-sm font-semibold text-slate-600">
                      <StickyNote size={16} aria-hidden="true" />
                      Belső megjegyzés
                    </h4>
                    <p className="mt-1 whitespace-pre-line text-slate-800">{ticket.adminNote}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <footer className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-x-5">
            <Link
              href={`/admin/jegyek/${ticket.id}/munkalap`}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline sm:min-h-0"
            >
              <Printer size={16} aria-hidden="true" />
              Munkalap
              <span className="sr-only">: {ticket.guestName}</span>
            </Link>
            <Link
              href={`/admin/jegyek/${ticket.id}/jotallas`}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline sm:min-h-0"
            >
              <ShieldCheck size={16} aria-hidden="true" />
              Jótállási jegy
              <span className="sr-only">: {ticket.guestName}</span>
            </Link>
            {ticket._count.logs > 0 && (
              <Link
                href={`/admin/jegyek/${ticket.id}#elozmenyek`}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline sm:min-h-0"
              >
                <History size={16} aria-hidden="true" />
                Előzmények ({ticket._count.logs})
                <span className="sr-only">: {ticket.guestName}</span>
              </Link>
            )}
          </div>
          <TicketActions id={ticket.id} status={ticket.status} guestName={ticket.guestName} />
        </footer>
      </article>
    </Card>
  );
}
