import { COMPANY } from '@/lib/company';
import { GuaranteeCardNote, GuaranteeDetails, ImpliedWarrantyNotice } from '@/components/legal/Warranty';
import {
  CheckBox,
  CompanySheetHeader,
  ComplaintNotice,
  ContinuationPages,
  ItemTable,
  LineField,
  Sheet,
  SheetHeading,
  SheetTitle,
  SignatureLine,
  cell,
  layoutItemRows,
  type ItemRow,
  type SheetData,
} from './SheetParts';

// Nyomtatható jótállási jegy (249/2004. Korm. rendelet): három A4 oldal, a munka átadásakor adjuk az ügyfélnek.
// Az 1. oldal az átadott munka adatai (munka, felhasznált anyag, díj, teljesítés napja, aláírás, bélyegző),
// a 2-3. oldal a jótállásból eredő jogok, a hibabejelentés menete, a törvényes jogok, a panasz
// és a bejelentések nyilvántartása.
// A végösszeget kézzel írják be, mert a helyszínen többletmunka és kiszállási díj is felmerülhet.
// Az előlapra nem férő tételek a tájékoztató után következő pótlapokra kerülnek, mint a munkalapon

const MATERIAL_ROWS = 5;
const CLAIM_ROWS = 10;

function StampBox() {
  return (
    <div className="flex size-[30mm] shrink-0 items-center justify-center rounded-full border border-dashed border-slate-500 text-slate-500">
      P. H.
    </div>
  );
}

function FrontPage({ data, rows, continuationPages }: { data: SheetData | null; rows: ItemRow[]; continuationPages: number }) {
  const { legal } = COMPANY;

  return (
    <Sheet>
      <CompanySheetHeader title="Jótállási jegy" number={data?.number} />

      <section className="mt-3">
        <SheetHeading>Megrendelő</SheetHeading>
        {/* A 249/2004. Korm. rendelet a fogyasztó nevét ÉS címét is kötelező tartalomként írja elő,
            a lakcím pedig eltérhet a munkavégzés helyétől */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
          <LineField label="Név:" value={data?.customer.name} />
          <LineField label="Telefon:" value={data?.customer.phone} />
          <LineField label="A munka helye:" value={data?.customer.address} className="col-span-2" />
          <LineField label="Lakcím (ha eltér a munka helyétől):" className="col-span-2" />
        </div>
      </section>

      <section className="mt-3">
        <SheetHeading>Elvégzett munka</SheetHeading>
        <ItemTable
          rows={rows}
          keyPrefix="elolap"
          totals={{ extraLabel: 'Többletmunka és kiszállási díj', totalLabel: 'A munka díja összesen', continuationPages }}
        />
      </section>

      <section className="mt-3">
        <SheetHeading>Felhasznált anyagok és alkatrészek</SheetHeading>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className={cell}>Megnevezés, típus</th>
              <th className={`${cell} w-[24mm] text-right`}>Mennyiség</th>
              <th className={`${cell} w-[34mm] text-center`}>A megrendelő hozta</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: MATERIAL_ROWS }, (_, index) => (
              <tr key={index} className="h-[6.5mm]">
                <td className={cell} />
                <td className={cell} />
                <td className={`${cell} text-center`}>
                  <span className="inline-flex"><CheckBox /></span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1 text-[8pt] text-slate-700">A megrendelő által hozott anyag hibájára jótállást nem vállalunk, a beépítés munkájára igen.</p>
      </section>

      <section className="mt-3">
        <SheetHeading>Jótállás</SheetHeading>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
          <LineField label="A teljesítés (átadás) napja:" />
          <LineField label="A jótállás lejár:" />
        </div>
        <p className="mt-1.5">
          A vállalkozó a fenti munkára a teljesítés napjától számított{' '}
          <span className="font-semibold">{legal.warrantyMonths} hónap jótállást</span> vállal. A jótállásból eredő jogokat a
          mellékelt tájékoztató ismerteti.
        </p>
      </section>

      {/* Az aláírás nem válhat el a nyilatkozattól, ha a lap mégis megtörne */}
      <section className="mt-auto pt-3 break-inside-avoid">
        <p>A fenti munkát átvettem, a jótállási jegyet megkaptam.</p>
        <div className="flex items-end gap-8">
          <SignatureLine label="Megrendelő aláírása" />
          <SignatureLine label="Vállalkozó aláírása" />
          <StampBox />
        </div>
      </section>
    </Sheet>
  );
}

// A tájékoztató két oldalra kerül: a jótállás tartalma, a bejelentés menete, a törvényes jogok, a panasz
// és a bejelentések nyilvántartása 9 pontos betűvel nem fér egy A4 oldalra
function InfoPageOne() {
  const { contact, legalName } = COMPANY;

  return (
    <Sheet>
      <SheetTitle>Tájékoztató a jótállásról (1/2)</SheetTitle>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>A jótállás tartalma</SheetHeading>
        <GuaranteeDetails />
        <GuaranteeCardNote />
      </section>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>A hiba bejelentése</SheetHeading>
        <p>
          A hibát a felfedezése után minél előbb jelezze telefonon ({contact.phone}), e-mailben ({contact.email}) vagy levélben
          ({legalName}, {contact.address}). A felfedezéstől számított két hónapon belül jelzett hiba időben jelzettnek számít; a
          késedelmes bejelentésből eredő kárért Ön felel. A bejelentéshez lehetőség szerint mutassa be ezt a jótállási jegyet.
        </p>
        <p>
          A bejelentésről jegyzőkönyvet veszünk fel, amelynek másolatát átadjuk. Ha a bejelentéskor nem tudjuk megmondani, hogy a
          jótállási igényt teljesítjük-e, az álláspontunkról öt munkanapon belül értesítjük.
        </p>
      </section>
    </Sheet>
  );
}

function InfoPageTwo() {
  return (
    <Sheet>
      <SheetTitle>Tájékoztató a jótállásról (2/2)</SheetTitle>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Törvényes jogai</SheetHeading>
        <p>A jótállás nem érinti a jogszabályból eredő jogait: a kellékszavatossági jog a jótállás mellett is megilleti.</p>
        <ImpliedWarrantyNotice />
      </section>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Panasz</SheetHeading>
        <ComplaintNotice />
      </section>

      <section className="mt-auto pt-4">
        <SheetHeading>Hibabejelentések (a vállalkozó tölti ki)</SheetHeading>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className={`${cell} w-[24mm]`}>Bejelentés napja</th>
              <th className={cell}>A hiba leírása</th>
              <th className={cell}>Intézkedés, kijavítás napja</th>
              <th className={`${cell} w-[32mm]`}>Aláírás</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: CLAIM_ROWS }, (_, index) => (
              <tr key={index} className="h-[9mm]">
                <td className={cell} />
                <td className={cell} />
                <td className={cell} />
                <td className={cell} />
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Sheet>
  );
}

// rows: az üres jegyen kért tételsorok száma. Jegyből nyomtatva a tételek száma is növelheti
export function WarrantyCard({ data, rows }: { data: SheetData | null; rows?: number }) {
  const layout = layoutItemRows(data?.items ?? [], rows);

  return (
    <div className="space-y-8 print:space-y-0">
      <FrontPage data={data} rows={layout.front} continuationPages={layout.pages.length} />
      <InfoPageOne />
      <InfoPageTwo />
      <ContinuationPages
        pages={layout.pages}
        subtitle="A jótállási jegy része, azzal együtt érvényes."
        heading="Elvégzett munka (folytatás)"
        number={data?.number}
      />
    </div>
  );
}
