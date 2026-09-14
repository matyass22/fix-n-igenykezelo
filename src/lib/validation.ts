import { z } from 'zod';
import { AppointmentStatus, ServiceCategory } from '@prisma/client';
import { UNITS, type Unit } from '@/lib/constants';

const text = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `${label}: legalább ${min} karakter szükséges.`)
    .max(max, `${label}: legfeljebb ${max} karakter lehet.`);

export const idSchema = z.string().min(1).max(50);

const guestPhoneSchema = z
  .string()
  .trim()
  .max(30, 'Túl hosszú telefonszám.')
  .refine((value) => value.replace(/\D/g, '').length >= 9, 'Adj meg egy érvényes telefonszámot.');

// Üres szövegből null lesz
const optionalEmailSchema = z
  .string()
  .trim()
  .max(254)
  .refine((value) => value === '' || z.email().safeParse(value).success, 'Érvénytelen e-mail cím.')
  .transform((value) => value || null);

// -------------------------------------------------------------
// Ügyféloldali igénybejelentés
// -------------------------------------------------------------
export const appointmentSchema = z
  .object({
    mode: z.enum(['WIZARD', 'SIMPLE']),
    guestName: text('Név', 2, 100),
    guestPhone: guestPhoneSchema,
    guestEmail: optionalEmailSchema,
    address: text('Cím', 5, 200),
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
      ctx.addIssue({ code: 'custom', path: ['description'], message: 'Írd le a problémát legalább 10 karakterben.' });
    }

    if (data.mode === 'WIZARD') {
      if (!data.guestEmail) {
        ctx.addIssue({ code: 'custom', path: ['guestEmail'], message: 'Az e-mail cím megadása kötelező.' });
      }
      if (data.items.length === 0) {
        ctx.addIssue({ code: 'custom', path: ['items'], message: 'Válassz legalább egy szolgáltatást.' });
      }
    }

    const ids = data.items.map((item) => item.catalogId);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['items'], message: 'Egy szolgáltatás csak egyszer szerepelhet a kosárban.' });
    }
  });

export type AppointmentInput = z.input<typeof appointmentSchema>;

// -------------------------------------------------------------
// Admin: jegyek és árlista
// -------------------------------------------------------------
export const statusSchema = z.object({
  id: idSchema,
  status: z.enum(AppointmentStatus),
});

// Jegy szerkesztése egyeztetés után. Az ügyfél leírása szándékosan nincs benne, az nem írható felül
export const ticketUpdateSchema = z
  .object({
    id: idSchema,
    guestName: text('Név', 2, 100),
    guestPhone: guestPhoneSchema,
    guestEmail: optionalEmailSchema,
    address: text('Cím', 5, 200),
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

export const serviceSchema = z.object({
  category: z.enum(ServiceCategory),
  name: text('Megnevezés', 2, 150),
  description: z
    .string()
    .trim()
    .max(1000)
    .transform((value) => value || null),
  price: z.coerce.number().int().min(0).max(10_000_000),
  unit: z.enum(UNIT_VALUES),
});

// -------------------------------------------------------------
// Bejelentkezés
// -------------------------------------------------------------
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1).max(254),
  password: z.string().min(1).max(200),
});
