import { z } from 'zod';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import { appointmentSchema, type AppointmentInput } from '@/lib/validation';

// Az igénybejelentő közös adatai és segédfüggvényei (árkalkulátor és hibabejelentés)

export type RequestMode = 'WIZARD' | 'SIMPLE';

export type RequestForm = {
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  address: string;
  description: string;
  category: ServiceCategory | '';
};

export const EMPTY_FORM: RequestForm = {
  guestName: '',
  guestPhone: '',
  guestEmail: '',
  address: '',
  description: '',
  category: '',
};

export type CartLine = { service: ServiceCatalog; quantity: number };

export type FieldErrors = Record<string, string[] | undefined>;

export type SubmitError = { message: string; fieldErrors?: FieldErrors };

// A hibaösszesítő linkjeinek feliratai
export const FIELD_LABELS: Record<string, string> = {
  guestName: 'Teljes név',
  guestPhone: 'Telefonszám',
  guestEmail: 'E-mail',
  address: 'Pontos cím',
  description: 'Leírás',
  category: 'Szakág',
  items: 'Kiválasztott munkák',
};

// Az elérhetőségi lépés mezői (a tételek hibái nem ide tartoznak)
export const CONTACT_FIELDS = ['guestName', 'guestPhone', 'guestEmail', 'address', 'description'];

// Árat nem küldünk: a szerver a katalógusból számol
export function buildPayload(mode: RequestMode, form: RequestForm, lines: CartLine[]): AppointmentInput {
  return {
    mode,
    guestName: form.guestName,
    guestPhone: form.guestPhone,
    guestEmail: form.guestEmail,
    address: form.address,
    description: form.description,
    category: mode === 'SIMPLE' && form.category ? form.category : null,
    items: mode === 'WIZARD' ? lines.map((line) => ({ catalogId: line.service.id, quantity: line.quantity })) : [],
  };
}

// Ugyanaz a séma, amit a szerver is ellenőriz, így a böngészőben kiírt hiba egyezik a szerverével
export function validatePayload(payload: AppointmentInput): FieldErrors {
  const result = appointmentSchema.safeParse(payload);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

export const pickErrors = (errors: FieldErrors, fields: string[]): FieldErrors =>
  Object.fromEntries(Object.entries(errors).filter(([name, messages]) => fields.includes(name) && messages?.length));
