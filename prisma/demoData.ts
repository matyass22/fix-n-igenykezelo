import type { AppointmentStatus, PrismaClient, ServiceCategory, TicketLogAction } from '@prisma/client';
import type { LogChange } from '../src/lib/ticketLog';
import { STATUS_NAMES, formatPrice } from '../src/lib/constants';

// Kitalált bemutató adatok: árlista és néhány jegy minden státuszban, módosítási naplóval.
// Az ügyfelek, címek és elérhetőségek kitaláltak. Csak üres adatbázisba kerülnek be (lásd seedDemoData).

type DemoService = {
  category: ServiceCategory;
  name: string;
  price: number;
  unit: string;
  description?: string;
  // Az ügyfél nem látja, csak az admin árlistában szerepel
  isActive?: boolean;
  isArchived?: boolean;
};

const SERVICES: DemoService[] = [
  { category: 'HAZMESTERI_KARBANTARTAS', name: 'Ajtó beállítása', price: 6_000, unit: 'db' },
  { category: 'HAZMESTERI_KARBANTARTAS', name: 'Zárbetét cseréje', price: 8_000, unit: 'db', description: 'A zárbetét árát nem tartalmazza.' },
  { category: 'HAZMESTERI_KARBANTARTAS', name: 'Polc felszerelése', price: 5_000, unit: 'db' },
  { category: 'HAZMESTERI_KARBANTARTAS', name: 'TV falra szerelése', price: 15_000, unit: 'db', description: 'Kész konzollal, betonfalra vagy gipszkartonra.' },
  { category: 'HAZMESTERI_KARBANTARTAS', name: 'Szilikonozás (fürdő, konyha)', price: 2_500, unit: 'fm' },
  { category: 'HAZMESTERI_KARBANTARTAS', name: 'Bútor összeszerelése', price: 8_000, unit: 'óra' },

  { category: 'VILLANYSZERELES', name: 'Konnektor vagy kapcsoló cseréje', price: 4_500, unit: 'db' },
  { category: 'VILLANYSZERELES', name: 'Lámpatest felszerelése', price: 8_000, unit: 'db' },
  { category: 'VILLANYSZERELES', name: 'Fi-relé cseréje', price: 18_000, unit: 'db' },
  { category: 'VILLANYSZERELES', name: 'Villanybojler bekötése', price: 20_000, unit: 'db' },
  { category: 'VILLANYSZERELES', name: 'Elektromos autó töltő kiépítése', price: 85_000, unit: 'db', description: 'Legfeljebb 10 m kábelhosszig.' },
  // Archivált tétel: új igényben nem választható, a régi jegyeken továbbra is olvasható
  { category: 'VILLANYSZERELES', name: 'Hőtárolós kályha bekötése', price: 25_000, unit: 'db', isActive: false, isArchived: true },

  { category: 'GEPESZET_VIZ', name: 'Csaptelep cseréje', price: 12_000, unit: 'db' },
  { category: 'GEPESZET_VIZ', name: 'Sarokszelep cseréje', price: 6_000, unit: 'db' },
  { category: 'GEPESZET_VIZ', name: 'WC-tartály javítása', price: 10_000, unit: 'db' },
  { category: 'GEPESZET_VIZ', name: 'Radiátorszelep cseréje', price: 12_000, unit: 'db' },
  { category: 'GEPESZET_VIZ', name: 'Hibafeltárás', price: 12_000, unit: 'óra' },

  { category: 'ALPINTECHNIKA', name: 'Ereszcsatorna tisztítása', price: 1_500, unit: 'fm' },
  { category: 'ALPINTECHNIKA', name: 'Homlokzati ablaktisztítás kötéltechnikával', price: 1_200, unit: 'm²' },
  { category: 'ALPINTECHNIKA', name: 'Alpin munka', price: 15_000, unit: 'óra' },

  { category: 'SZERKEZETLAKATOLAS', name: 'Hegesztési munka', price: 14_000, unit: 'óra' },
  { category: 'SZERKEZETLAKATOLAS', name: 'Korlát felszerelése', price: 18_000, unit: 'fm' },
  { category: 'SZERKEZETLAKATOLAS', name: 'Kapu javítása', price: 20_000, unit: 'db' },

  { category: 'KLIMATISZTITAS', name: 'Split klíma tisztítása (beltéri egység)', price: 15_000, unit: 'db' },
  { category: 'KLIMATISZTITAS', name: 'Kültéri egység tisztítása', price: 8_000, unit: 'db' },
  // Rejtett tétel: az admin már felvette, de az ügyfél még nem látja
  { category: 'KLIMATISZTITAS', name: 'Multi split rendszer tisztítása', price: 25_000, unit: 'alkalom', isActive: false },

  { category: 'KERTRENDEZES', name: 'Fűnyírás', price: 60, unit: 'm²' },
  { category: 'KERTRENDEZES', name: 'Sövénynyírás', price: 900, unit: 'fm' },
  { category: 'KERTRENDEZES', name: 'Zöldhulladék elszállítása', price: 15_000, unit: 'm³' },

  { category: 'FELUJITAS', name: 'Falfestés (anyag nélkül)', price: 2_200, unit: 'm²' },
  { category: 'FELUJITAS', name: 'Glettelés', price: 2_800, unit: 'm²' },
  { category: 'FELUJITAS', name: 'Csempézés', price: 9_000, unit: 'm²' },

  { category: 'BONTAS', name: 'Csempe bontása', price: 3_000, unit: 'm²' },
  { category: 'BONTAS', name: 'Válaszfal bontása', price: 6_000, unit: 'm²' },
  { category: 'BONTAS', name: 'Sitt elszállítása', price: 25_000, unit: 'm³' },
];

type DemoTicket = {
  guestName: string;
  guestEmail: string | null;
  guestPhone: string;
  address: string;
  description: string;
  category: ServiceCategory | null;
  status: AppointmentStatus;
  createdAt: Date;
  // priceAtBooking: ha üres, a mostani katalógusár (régebbi jegynél eltérhet, mert az ár a foglaláskor rögzül)
  items: { service: string; quantity: number; priceAtBooking?: number }[];
  adminNote?: string;
  originalTotal?: number;
  editedAt?: Date;
  logs: { action: TicketLogAction; at: Date; changes: LogChange[] }[];
};

const HOUR = 60 * 60 * 1000;
const ago = (days: number, hours = 0) => new Date(Date.now() - (days * 24 + hours) * HOUR);

// Ugyanaz az alak, mint a ticketLog.ts statusChange-é (az a modul server-only, ide nem importálható)
const statusChange = (from: AppointmentStatus, to: AppointmentStatus): LogChange => ({
  kind: 'field',
  label: 'Státusz',
  from: STATUS_NAMES[from],
  to: STATUS_NAMES[to],
});

const EDITED_NOTE = 'Helyszíni felmérés után: a folyosó is kell, a mennyezet repedt, ezért több glett kell. Kezdés hétfőn 8:00-kor.';

const TICKETS: DemoTicket[] = [
  {
    guestName: 'Kiss Gábor',
    guestEmail: 'kiss.gabor@example.com',
    guestPhone: '+36 30 123 4501',
    address: '6000 Kecskemét, Példa utca 12.',
    description: 'A nappaliban két konnektor nem működik, és egy új lámpát is fel kellene szerelni.',
    category: 'VILLANYSZERELES',
    status: 'PENDING',
    createdAt: ago(0, 2),
    items: [
      { service: 'Konnektor vagy kapcsoló cseréje', quantity: 2 },
      { service: 'Lámpatest felszerelése', quantity: 1 },
    ],
    logs: [],
  },
  {
    // Általános hibabejelentés: nincs kosár, az e-mail nem kötelező
    guestName: 'Nagy Eszter',
    guestEmail: null,
    guestPhone: '+36 20 123 4502',
    address: '6000 Kecskemét, Minta tér 3. 2/5.',
    description: 'A fürdőszobai csaptelep alól csöpög a víz, a szekrény alja már ázik. Délutánonként vagyok otthon.',
    category: 'GEPESZET_VIZ',
    status: 'PENDING',
    createdAt: ago(1, 3),
    items: [],
    logs: [],
  },
  {
    // Több szakág egy kosárban: a jegynek nincs egyértelmű szakága
    guestName: 'Tóth Bence',
    guestEmail: 'toth.bence@example.com',
    guestPhone: '+36 70 123 4503',
    address: '6060 Tiszakécske, Próba utca 7.',
    description: 'Tavaszi kertrendezés, az ereszt is ki kellene takarítani.',
    category: null,
    status: 'PENDING',
    createdAt: ago(2, 5),
    items: [
      { service: 'Fűnyírás', quantity: 400 },
      { service: 'Sövénynyírás', quantity: 25 },
      { service: 'Ereszcsatorna tisztítása', quantity: 30 },
    ],
    logs: [],
  },
  {
    // Egyeztetés után szerkesztett jegy: módosított mennyiség és egységár, belső megjegyzés, napló
    guestName: 'Szabó Anna',
    guestEmail: 'szabo.anna@example.com',
    guestPhone: '+36 30 123 4504',
    address: '6000 Kecskemét, Teszt köz 5.',
    description: 'Két szoba festése, az egyikben kisebb repedések vannak a falon.',
    category: 'FELUJITAS',
    status: 'IN_PROGRESS',
    createdAt: ago(5, 4),
    items: [
      { service: 'Falfestés (anyag nélkül)', quantity: 52 },
      { service: 'Glettelés', quantity: 10, priceAtBooking: 3_200 },
    ],
    adminNote: EDITED_NOTE,
    originalTotal: 40 * 2_200 + 10 * 2_800,
    editedAt: ago(4, 2),
    logs: [
      { action: 'STATUS', at: ago(4, 3), changes: [statusChange('PENDING', 'IN_PROGRESS')] },
      {
        action: 'EDIT',
        at: ago(4, 2),
        changes: [
          { kind: 'field', label: 'Falfestés (anyag nélkül): mennyiség', from: '40', to: '52' },
          { kind: 'field', label: 'Glettelés: egységár', from: formatPrice(2_800), to: formatPrice(3_200) },
          { kind: 'field', label: 'Belső megjegyzés', from: null, to: EDITED_NOTE },
          { kind: 'field', label: 'Végösszeg', from: formatPrice(40 * 2_200 + 10 * 2_800), to: formatPrice(52 * 2_200 + 10 * 3_200) },
        ],
      },
    ],
  },
  {
    guestName: 'Horváth Péter',
    guestEmail: 'horvath.peter@example.com',
    guestPhone: '+36 30 123 4505',
    address: '6000 Kecskemét, Minta utca 21.',
    description: 'Három beltéri egység és a kültéri egység éves tisztítása.',
    category: 'KLIMATISZTITAS',
    status: 'IN_PROGRESS',
    createdAt: ago(3, 6),
    items: [
      { service: 'Split klíma tisztítása (beltéri egység)', quantity: 3 },
      { service: 'Kültéri egység tisztítása', quantity: 1 },
    ],
    logs: [{ action: 'STATUS', at: ago(2, 8), changes: [statusChange('PENDING', 'IN_PROGRESS')] }],
  },
  {
    guestName: 'Varga Zsófia',
    guestEmail: 'varga.zsofia@example.com',
    guestPhone: '+36 20 123 4506',
    address: '6000 Kecskemét, Példa utca 4.',
    description: 'A konyhai csaptelepet és a két sarokszelepet cserélni kellene.',
    category: 'GEPESZET_VIZ',
    status: 'COMPLETED',
    createdAt: ago(14, 2),
    items: [
      { service: 'Csaptelep cseréje', quantity: 1 },
      { service: 'Sarokszelep cseréje', quantity: 2 },
    ],
    logs: [
      { action: 'STATUS', at: ago(13, 5), changes: [statusChange('PENDING', 'IN_PROGRESS')] },
      { action: 'STATUS', at: ago(11, 1), changes: [statusChange('IN_PROGRESS', 'COMPLETED')] },
    ],
  },
  {
    // Régi jegy: azóta archivált tételt és régebbi árakat tartalmaz (a foglaláskori ár megmarad)
    guestName: 'Molnár István',
    guestEmail: 'molnar.istvan@example.com',
    guestPhone: '+36 30 123 4507',
    address: '6000 Kecskemét, Próba utca 15.',
    description: 'Hőtárolós kályha bekötése és a régi Fi-relé cseréje.',
    category: 'VILLANYSZERELES',
    status: 'COMPLETED',
    createdAt: ago(30, 1),
    items: [
      { service: 'Hőtárolós kályha bekötése', quantity: 1, priceAtBooking: 22_000 },
      { service: 'Fi-relé cseréje', quantity: 1, priceAtBooking: 16_000 },
    ],
    logs: [
      { action: 'STATUS', at: ago(29, 4), changes: [statusChange('PENDING', 'IN_PROGRESS')] },
      { action: 'STATUS', at: ago(27, 2), changes: [statusChange('IN_PROGRESS', 'COMPLETED')] },
    ],
  },
  {
    guestName: 'Fekete Dániel',
    guestEmail: null,
    guestPhone: '+36 30 123 4508',
    address: '6000 Kecskemét, Teszt köz 9.',
    description: 'A bejárati ajtó nehezen záródik, be kellene állítani. (Az ügyfél később lemondta.)',
    category: 'HAZMESTERI_KARBANTARTAS',
    status: 'DELETED',
    createdAt: ago(8, 3),
    items: [],
    logs: [{ action: 'STATUS', at: ago(7, 6), changes: [statusChange('PENDING', 'DELETED')] }],
  },
];

// Betölti az árlistát és a jegyeket, ha az adatbázisban még nincs se árlista, se jegy.
// Így a seed újrafuttatása (például admin jelszócserénél) nem duplikál, és meglévő adatot nem ír felül
export async function seedDemoData(prisma: PrismaClient, admin: { id: string; email: string }) {
  const [serviceCount, ticketCount] = await Promise.all([prisma.serviceCatalog.count(), prisma.appointment.count()]);
  if (serviceCount > 0 || ticketCount > 0) {
    console.log('Az adatbázisban már van árlista vagy jegy, a mintaadatok kimaradnak.');
    return;
  }

  await prisma.$transaction(
    async (tx) => {
      await tx.serviceCatalog.createMany({
        data: SERVICES.map((service) => ({
          category: service.category,
          name: service.name,
          description: service.description ?? null,
          price: service.price,
          unit: service.unit,
          isActive: service.isActive ?? true,
          isArchived: service.isArchived ?? false,
        })),
      });

      const catalog = await tx.serviceCatalog.findMany({ select: { id: true, name: true, price: true } });
      const serviceByName = new Map(catalog.map((service) => [service.name, service]));
      const findService = (name: string) => {
        const service = serviceByName.get(name);
        if (!service) throw new Error(`Ismeretlen mintatétel: ${name}`);
        return service;
      };

      for (const ticket of TICKETS) {
        await tx.appointment.create({
          data: {
            guestName: ticket.guestName,
            guestEmail: ticket.guestEmail,
            guestPhone: ticket.guestPhone,
            address: ticket.address,
            description: ticket.description,
            category: ticket.category,
            status: ticket.status,
            createdAt: ticket.createdAt,
            adminNote: ticket.adminNote ?? null,
            originalTotal: ticket.originalTotal ?? null,
            editedAt: ticket.editedAt ?? null,
            items: {
              create: ticket.items.map((item) => {
                const service = findService(item.service);
                return {
                  quantity: item.quantity,
                  priceAtBooking: item.priceAtBooking ?? service.price,
                  serviceItemId: service.id,
                };
              }),
            },
            logs: {
              create: ticket.logs.map((log) => ({
                action: log.action,
                createdAt: log.at,
                userId: admin.id,
                userEmail: admin.email,
                changes: log.changes,
              })),
            },
          },
        });
      }
    },
    { timeout: 60_000 },
  );

  console.log(`Mintaadatok kész: ${SERVICES.length} árlistatétel, ${TICKETS.length} jegy.`);
}
