import { History } from 'lucide-react';
import type { TicketEditLog } from '@prisma/client';
import { formatDateTime } from '@/lib/constants';
import { parseLogChanges, type LogChange } from '@/lib/ticketLog';
import { Card } from '@/components/ui/Card';

// Ennél hosszabb (vagy többsoros) értéket lenyitható részletekben mutatunk, hogy ne nyújtsa meg a listát
const LONG_VALUE = 80;

const isLong = (value: string | null) => !!value && (value.length > LONG_VALUE || value.includes('\n'));
const shown = (value: string | null) => value ?? '(üres)';

function ChangeLine({ change }: { change: LogChange }) {
  if (change.kind === 'added' || change.kind === 'removed') {
    return (
      <>
        <span className="font-semibold text-ink">{change.label}:</span>{' '}
        {change.kind === 'added' ? change.to : change.from}
      </>
    );
  }

  if (isLong(change.from) || isLong(change.to)) {
    return (
      <details>
        <summary className="cursor-pointer">
          <span className="font-semibold text-ink">{change.label}</span> módosult
        </summary>
        <dl className="mt-2 grid gap-2">
          <div>
            <dt className="text-sm font-semibold text-slate-600">Előtte</dt>
            <dd className="mt-1 whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-3">{shown(change.from)}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-slate-600">Utána</dt>
            <dd className="mt-1 whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-3">{shown(change.to)}</dd>
          </div>
        </dl>
      </details>
    );
  }

  return (
    <>
      <span className="font-semibold text-ink">{change.label}:</span>{' '}
      <span className="text-slate-600">{shown(change.from)}</span>{' '}
      <span aria-hidden="true">→</span>
      <span className="sr-only">módosítva erre:</span>{' '}
      <span className="font-medium text-ink">{shown(change.to)}</span>
    </>
  );
}

// A jegy naplója egyetlen panelben, bejegyzésenként elválasztott sorokkal
export default function TicketHistory({ logs }: { logs: TicketEditLog[] }) {
  return (
    <section id="elozmenyek" aria-labelledby="elozmenyek-cim" className="mt-10 scroll-mt-8">
      <h2 id="elozmenyek-cim" className="mb-4 flex items-center gap-2 font-sans text-xl font-semibold">
        <History size={22} aria-hidden="true" />
        Módosítási előzmények
      </h2>

      {logs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-slate-600">
          Ezen a jegyen még nem történt módosítás.
        </p>
      ) : (
        <Card>
          <ol className="divide-y divide-slate-200">
            {logs.map((log) => (
              <li key={log.id} className="p-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span
                    className={`rounded-md px-2 py-0.5 font-semibold text-slate-700 ${
                      log.action === 'STATUS' ? 'bg-slate-100' : 'border border-slate-300'
                    }`}
                  >
                    {log.action === 'STATUS' ? 'Státuszváltás' : 'Szerkesztés'}
                  </span>
                  <time dateTime={log.createdAt.toISOString()} className="font-semibold text-ink">
                    {formatDateTime(log.createdAt)}
                  </time>
                  <span className="text-slate-600">{log.userEmail}</span>
                </div>

                <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                  {parseLogChanges(log.changes).map((change, index) => (
                    <li key={index}>
                      <ChangeLine change={change} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </section>
  );
}
