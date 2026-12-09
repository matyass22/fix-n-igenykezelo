import { z } from 'zod';
import { AppointmentStatus, ServiceCategory } from '@prisma/client';
import { UNITS, type Unit } from '@/lib/constants';

// Az ügyfélnek is megjelenő hibaüzenetek magázók; a csak admin felületen látható üzenetek tegezők maradhatnak

export type FieldErrors = Record<string, string[] | undefined>;

// Server Action eredménye (igénybeküldés, jegyszerkesztés)
export type ActionError = { ok: false; message: string; fieldErrors?: FieldErrors };
export type ActionResult = { ok: true } | ActionError;

// A useActionState-es admin űrlapok állapota. Hibánál a beküldött értékekkel töltjük vissza az űrlapot,
// mert a React az action után a mezőket az alapértékükre állítja
export type FormState<Values> =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string; fieldErrors?: FieldErrors; values: Values };

// FormData mező szövegként (hiányzó mezőnél üres szöveg)
export const formText = (value: FormDataEntryValue | null) => (typeof value === 'string' ? value : '');

// Az üzenet nem ismétli a mező nevét: a mező alatt a címke már ott van, a hibaösszesítő pedig maga írja elé
const text = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `Legalább ${min} karakter szükséges.`)
    .max(max, `Legfeljebb ${max} karakter lehet.`);

export const idSchema = z.string().min(1).max(50);

const guestPhoneSchema = z
  .string()
  .trim()
  .max(30, 'Túl hosszú telefonszám.')
  .refine((value) => value.replace(/\D/g, '').length >= 9, 'Adjon meg egy érvényes telefonszámot.');

// Üres szövegből null lesz
const optionalEmailSchema = z
  .string()
  .trim()
  .max(254)
  .refine((value) => value === '' || z.email().safeParse(value).success, 'Érvénytelen e-mail cím.')
  .transform((value) => value || null);

// Ügyféloldali igénybejelentés
export const appointmentSchema = z
  .object({
    mode: z.enum(['WIZARD', 'SIMPLE']),
    guestName: text(2, 100),
    guestPhone: guestPhoneSchema,
    guestEmail: optionalEmailSchema,
    address: text(5, 200),
    description: z.string().trim().max(2000, 'A leírás legfeljebb 2000 karakter lehet.'),
    category: z.enum(ServiceCategory).nullable(),
    // Ár nincs benne: azt mindig a szerver olvassa ki a katalógusból
    items: z
      .array(
        z.object({
          catalogId: idSchema,
          quantity: z.int().min(1).max(1000),
        }),
      )
      .max(50),
  })
  .superRefine((data, ctx) => {
    if (data.mode === 'SIMPLE' && data.description.length < 10) {
      ctx.addIssue({ code: 'custom', path: ['description'], message: 'Írja le a problémát legalább 10 karakterben.' });
    }

    if (data.mode === 'WIZARD') {
      if (!data.guestEmail) {
        ctx.addIssue({ code: 'custom', path: ['guestEmail'], message: 'Az e-mail cím megadása kötelező.' });
      }
      if (data.items.length === 0) {
        ctx.addIssue({ code: 'custom', path: ['items'], message: 'Válasszon legalább egy munkát.' });
      }
    }

    const ids = data.items.map((item) => item.catalogId);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['items'], message: 'Egy munka csak egyszer szerepelhet a kosárban.' });
    }
  });

export type AppointmentInput = z.input<typeof appointmentSchema>;

// Admin: jegyek és árlista
export const statusSchema = z.object({
  id: idSchema,
  status: z.enum(AppointmentStatus),
});

// Jegy szerkesztése egyeztetés után. Az ügyfél leírása szándékosan nincs benne, az nem írható felül
export const ticketUpdateSchema = z
  .object({
    id: idSchema,
    guestName: text(2, 100),
    guestPhone: guestPhoneSchema,
    guestEmail: optionalEmailSchema,
    address: text(5, 200),
    category: z.enum(ServiceCategory).nullable(),
    adminNote: z
      .string()
      .trim()
      .max(2000, 'A belső megjegyzés legfeljebb 2000 karakter lehet.')
      .transform((value) => value || null),
    // Az egységárat az admin felülírhatja, a katalógusár csak iránymutatás
    items: z
      .array(
        z.object({
          catalogId: idSchema,
          quantity: z
            .int({ error: 'A mennyiség egész szám legyen.' })
            .min(1, 'A mennyiség legalább 1 legyen.')
            .max(1000, 'A mennyiség legfeljebb 1000 lehet.'),
          unitPrice: z
            .int({ error: 'Az egységár egész szám legyen.' })
            .min(0, 'Adj meg érvényes, nem negatív egységárat.')
            .max(10_000_000, 'Az egységár legfeljebb 10 000 000 Ft lehet.'),
        }),
      )
      .max(50, 'Legfeljebb 50 tétel lehet egy jegyen.'),
  })
  .superRefine((data, ctx) => {
    const ids = data.items.map((item) => item.catalogId);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['items'], message: 'Egy szolgáltatás csak egyszer szerepelhet a jegyen.' });
    }
  });

export type TicketUpdateInput = z.input<typeof ticketUpdateSchema>;

const UNIT_VALUES = UNITS.map((unit) => unit.value) as [Unit, ...Unit[]];

// Árlista tétel az admin űrlapról (minden érték szövegként érkezik)
export const serviceSchema = z.object({
  category: z.enum(ServiceCategory, { error: 'Válassz szakágat.' }),
  name: text(2, 150),
  description: z
    .string()
    .trim()
    .max(1000, 'Legfeljebb 1000 karakter lehet.')
    .transform((value) => value || null),
  // Az üres mező ne váljon csendben 0 Ft-tá
  price: z
    .string()
    .trim()
    .min(1, 'Add meg az árat.')
    .transform(Number)
    .pipe(
      z
        .number({ error: 'Az ár szám legyen.' })
        .int('Az ár egész szám legyen.')
        .min(0, 'Az ár nem lehet negatív.')
        .max(10_000_000, 'Az ár legfeljebb 10 000 000 Ft lehet.'),
    ),
  unit: z.enum(UNIT_VALUES, { error: 'Válassz egységet.' }),
});

// Szakág tartalma (főoldal). A munkalista szövegmezőből jön, soronként egy munka; az üres sorokat eldobjuk
export const categoryContentSchema = z.object({
  category: z.enum(ServiceCategory),
  name: text(2, 100),
  description: z
    .string()
    .trim()
    .max(300, 'A rövid leírás legfeljebb 300 karakter lehet.')
    .transform((value) => value || null),
  jobs: z
    .string()
    .max(20_000, 'A munkalista túl hosszú.')
    .transform((value) => value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean))
    .pipe(
      z
        .array(z.string().max(300, 'Egy munka legfeljebb 300 karakter lehet.'))
        .max(40, 'Legfeljebb 40 munka adható meg.'),
    ),
  sortOrder: z.coerce
    .number({ error: 'A sorrend egész szám legyen.' })
    .int('A sorrend egész szám legyen.')
    .min(0, 'A sorrend nem lehet negatív.')
    .max(999, 'A sorrend legfeljebb 999 lehet.'),
  showOnHome: z.boolean(),
});

// Bejelentkezés
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1).max(254),
  password: z.string().min(1).max(200),
});
