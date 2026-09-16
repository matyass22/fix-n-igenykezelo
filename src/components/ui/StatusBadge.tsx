import type { AppointmentStatus } from '@prisma/client';
import { STATUS_NAMES } from '@/lib/constants';

// A státusz szövege mindig a STATUS_NAMES-ből jön, így a pult, a napló és a szerkesztő ugyanazt mondja
const tones: Record<AppointmentStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-900',
  IN_PROGRESS: 'bg-sky-100 text-sky-900',
  COMPLETED: 'bg-emerald-100 text-emerald-900',
  DELETED: 'bg-slate-200 text-slate-700',
};

export function StatusBadge({ status, className = '' }: { status: AppointmentStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold ${tones[status]} ${className}`}>
      {STATUS_NAMES[status]}
    </span>
  );
}
