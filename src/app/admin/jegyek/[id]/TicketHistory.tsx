import { History } from 'lucide-react';
import type { TicketEditLog } from '@prisma/client';
import { formatDateTime } from '@/lib/constants';
import { parseLogChanges, type LogChange } from '@/lib/ticketLog';

// Ennél hosszabb (vagy többsoros) értéket lenyitható részletekben mutatunk, hogy ne nyújtsa meg a listát
const LONG_VALUE = 80;

const isLong = (value: string | null) => !!value && (value.length > LONG_VALUE || value.includes('\n'));
const shown = (value: string | null) => value ?? '(üres)';

function ChangeLine({ change }: { change: LogChange }) {
  if (change.kind === 'added' || change.kind === 'removed') {
    return (
      <>
        <span className="font-semibold text-slate-900">{change.label}:</span>{' '}
        {change.kind === 'added' ? change.to : change.from}
      </>
    );
  }

  if (isLong(change.from) || isLong(change.to)) {
    return (
      <details>
        <summary className="cursor-pointer">
          <span className="font-semibold text-slate-900">{change.label}</span> módosult
        </summary>
        <dl className="mt-2 grid gap-2">
          <div>
            <dt className="text-xs font-bold uppercase text-slate-500">Előtte</dt>
            <dd className="whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-200">{shown(change.from)}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase text-slate-500">Utána</dt>
            <dd className="whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-200">{shown(change.to)}</dd>
          </div>
        </dl>
      </details>
    );
  }

  return (
    <>
      <span className="font-semibold text-slate-900">{change.label}:</span>{' '}
      <span className="text-slate-600">{shown(change.from)}</span>{' '}
      <span aria-hidden="true">→</span>
      <span className="sr-only">módosítva erre:</span>{' '}
      <span className="font-medium text-slate-900">{shown(change.to)}</span>
    </>
  );
}

export default function TicketHistory({ logs }: { logs: TicketEditLog[] }) {
  return (
    <section id="elozmenyek" aria-labelledby="elozmenyek-cim" className="mt-10 scroll-mt-8">
      <h2 id="elozmenyek-cim" className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
        <History size={22} className="text-brand" aria-hidden="true" />
        Módosítási előzmények
      </h2>

      {logs.length === 0 ? (
        <p className="bg-white p-6 rounded-2xl border border-dashed border-slate-300 text-center text-slate-500">
          Ezen a jegyen még nem történt módosítás.
        </p>
      ) : (
        <ol className="flex flex-col gap-4">
          {logs.map((log) => (
            <li key={log.id} className="bg-white p-5 rounded-2xl border border-slate-200">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    log.action === 'STATUS' ? 'bg-slate-100 text-slate-700' : 'bg-brand-soft text-brand'
                  }`}
                >
                  {log.action === 'STATUS' ? 'Státuszváltás' : 'Szerkesztés'}
                </span>
                <time dateTime={log.createdAt.toISOString()} className="font-semibold text-slate-900">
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
      )}
    </section>
  );
}
