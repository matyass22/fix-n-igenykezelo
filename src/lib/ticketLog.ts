import 'server-only';
import type { AppointmentStatus, Prisma, ServiceCategory, TicketLogAction } from '@prisma/client';
import { CATEGORY_NAMES, STATUS_NAMES, formatPrice } from '@/lib/constants';

// Egy naplósor. Megjelenítésre kész szövegeket tárolunk, így a napló akkor is olvasható marad,
// ha az árlistában később átnevezik vagy törlik a tételt.
export type LogChange = {
  kind: 'field' | 'added' | 'removed';
  label: string;
  from: string | null;
  to: string | null;
};

type SnapshotItem = {
  catalogId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type TicketSnapshot = {
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
  address: string;
  category: ServiceCategory | null;
  adminNote: string | null;
  items: SnapshotItem[];
};

const itemSummary = (item: SnapshotItem) => `${item.name} (${item.quantity} × ${formatPrice(item.unitPrice)})`;
const itemsTotal = (items: SnapshotItem[]) => items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
// Csak a ténylegesen megváltozott adatok kerülnek a listába.
// A szakág nevét az admin által megadott névvel írjuk a naplóba (a CATEGORY_NAMES csak tartalék)
export function diffTicket(
  before: TicketSnapshot,
  after: TicketSnapshot,
  categoryNames: Record<ServiceCategory, string> = CATEGORY_NAMES,
): LogChange[] {
  const categoryName = (category: ServiceCategory | null) => (category ? categoryNames[category] : null);
  const changes: LogChange[] = [];

  const field = (label: string, from: string | null, to: string | null) => {
    if ((from ?? '') !== (to ?? '')) {
      changes.push({ kind: 'field', label, from: from || null, to: to || null });
    }
  };

  field('Név', before.guestName, after.guestName);
  field('Telefonszám', before.guestPhone, after.guestPhone);
  field('E-mail', before.guestEmail, after.guestEmail);
  field('Cím', before.address, after.address);
  field('Szakág', categoryName(before.category), categoryName(after.category));

  const beforeIds = new Set(before.items.map((item) => item.catalogId));
  const afterById = new Map(after.items.map((item) => [item.catalogId, item]));

  for (const item of before.items) {
    const next = afterById.get(item.catalogId);
    if (!next) {
      changes.push({ kind: 'removed', label: 'Tétel eltávolítva', from: itemSummary(item), to: null });
      continue;
    }
    if (next.quantity !== item.quantity) {
      changes.push({ kind: 'field', label: `${item.name}: mennyiség`, from: String(item.quantity), to: String(next.quantity) });
    }
    if (next.unitPrice !== item.unitPrice) {
      changes.push({ kind: 'field', label: `${item.name}: egységár`, from: formatPrice(item.unitPrice), to: formatPrice(next.unitPrice) });
    }
  }

  for (const item of after.items) {
    if (!beforeIds.has(item.catalogId)) {
      changes.push({ kind: 'added', label: 'Tétel hozzáadva', from: null, to: itemSummary(item) });
    }
  }

  field('Belső megjegyzés', before.adminNote, after.adminNote);

  const beforeTotal = itemsTotal(before.items);
  const afterTotal = itemsTotal(after.items);
  if (beforeTotal !== afterTotal) {
    changes.push({ kind: 'field', label: 'Végösszeg', from: formatPrice(beforeTotal), to: formatPrice(afterTotal) });
  }

  return changes;
}

export function statusChange(from: AppointmentStatus, to: AppointmentStatus): LogChange {
  return { kind: 'field', label: 'Státusz', from: STATUS_NAMES[from], to: STATUS_NAMES[to] };
}

export function ticketLogEntry(
  appointmentId: string,
  admin: { id: string; email: string },
  action: TicketLogAction,
  changes: LogChange[],
): Prisma.TicketEditLogUncheckedCreateInput {
  return {
    appointmentId,
    userId: admin.id,
    userEmail: admin.email,
    action,
    changes: changes as unknown as Prisma.InputJsonValue,
  };
}

// Az adatbázisból olvasott JSON-t csak a várt alakú elemekre szűrjük
export function parseLogChanges(value: Prisma.JsonValue): LogChange[] {
  if (!Array.isArray(value)) return [];

  return value.filter((entry): entry is LogChange =>
    typeof entry === 'object'
    && entry !== null
    && !Array.isArray(entry)
    && typeof (entry as Record<string, unknown>).label === 'string',
  );
}
