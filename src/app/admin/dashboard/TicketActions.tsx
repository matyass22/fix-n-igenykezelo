import Link from 'next/link';
import type { ReactNode } from 'react';
import { CheckCircle, LoaderCircle, Pencil, PlayCircle, RotateCcw, Trash2 } from 'lucide-react';
import type { AppointmentStatus } from '@prisma/client';
import { isTicketEditable } from '@/lib/constants';
import { buttonClasses, type ButtonVariant } from '@/components/ui/button';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { deleteTicket, updateTicketStatus } from './actions';
import { HardDeleteForm } from './HardDeleteForm';

type Props = { id: string; status: AppointmentStatus; guestName: string };

const pendingLabel = (
  <>
    <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />
    Mentés...
  </>
);

// Egy státuszváltó gomb a saját kis űrlapjával. Küldés közben a gomb letiltja magát (lassú kapcsolatnál sincs dupla kattintás)
function StatusForm({ id, status, variant, guestName, children }: Props & { variant: ButtonVariant; children: ReactNode }) {
  return (
    <form action={updateTicketStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <SubmitButton variant={variant} size="sm" pendingLabel={pendingLabel}>
        {children}
        <span className="sr-only">: {guestName}</span>
      </SubmitButton>
    </form>
  );
}

// A jegy műveletei a státusza szerint. A fő lépés (kék gomb) mindig a sor végén van
export function TicketActions({ id, status, guestName }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      {status === 'DELETED' ? (
        <>
          <HardDeleteForm id={id} guestName={guestName} />
          <StatusForm id={id} status="PENDING" guestName={guestName} variant="secondary">
            <RotateCcw size={16} aria-hidden="true" />
            Visszaállítás
          </StatusForm>
        </>
      ) : (
        // A kukába helyezés visszavonható, ezért nem kér megerősítést
        <form action={deleteTicket}>
          <input type="hidden" name="id" value={id} />
          <SubmitButton variant="ghost" size="sm" pendingLabel={pendingLabel}>
            <Trash2 size={16} aria-hidden="true" />
            Kukába
            <span className="sr-only">: {guestName}</span>
          </SubmitButton>
        </form>
      )}

      {isTicketEditable(status) && (
        <Link href={`/admin/jegyek/${id}`} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          <Pencil size={16} aria-hidden="true" />
          Szerkesztés
          <span className="sr-only">: {guestName}</span>
        </Link>
      )}

      {status === 'PENDING' && (
        <StatusForm id={id} status="IN_PROGRESS" guestName={guestName} variant="primary">
          <PlayCircle size={16} aria-hidden="true" />
          Feldolgozás megkezdése
        </StatusForm>
      )}
      {status === 'IN_PROGRESS' && (
        <StatusForm id={id} status="COMPLETED" guestName={guestName} variant="primary">
          <CheckCircle size={16} aria-hidden="true" />
          Munka befejezve
        </StatusForm>
      )}
      {status === 'COMPLETED' && (
        <StatusForm id={id} status="IN_PROGRESS" guestName={guestName} variant="secondary">
          <RotateCcw size={16} aria-hidden="true" />
          Vissza folyamatba
        </StatusForm>
      )}
    </div>
  );
}
