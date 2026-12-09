import type { ReactNode } from 'react';
import { COMPANY } from '@/lib/company';
import { formatPrice } from '@/lib/constants';
import { WithdrawalExceptions, WithdrawalFormTemplate, WithdrawalNotice } from '@/components/legal/Withdrawal';
import { GuaranteeSummary, ImpliedWarrantyNotice } from '@/components/legal/Warranty';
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
  Signatures,
  cell,
  layoutItemRows,
  type ItemRow,
  type SheetData,
} from './SheetParts';

// Nyomtatható munkalap: három A4 oldal. Az 1. oldal a szerződés (munka, díj, nyilatkozatok, aláírások),
// a 2-3. oldal a tájékoztató: elállási jog, kellékszavatosság, jótállás, panaszkezelés és a nyilatkozatminta.
// Két példányban nyomtatjuk: az aláírt példány egyike az ügyfélé (üzleten kívül kötött szerződésnél kötelező).
// Az előlapra nem férő tételek a tájékoztató után következő pótlapokra kerülnek,
// így a szerződés oldala mindig egyben marad

const EXTRA_WORK_ROWS = 2;

function CheckStatement({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2">
      <CheckBox />
      <span>{children}</span>
    </p>
  );
}

function FrontPage({ data, rows, continuationPages }: { data: SheetData | null; rows: ItemRow[]; continuationPages: number }) {
  const { contact, pricing } = COMPANY;
  const items = data?.items ?? [];
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <Sheet>
      <CompanySheetHeader title="Munkalap" number={data?.number} />

      <section className="mt-3">
        <SheetHeading>Megrendelő</SheetHeading>
        {/* A lakcím a munka helyétől eltérhet; az elállási nyilatkozat és a jótállási jegy is a lakcímet kéri */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
          <LineField label="Név:" value={data?.customer.name} />
          <LineField label="Telefon:" value={data?.customer.phone} />
          <LineField label="A munka helye:" value={data?.customer.address} />
          <LineField label="E-mail:" value={data?.customer.email} />
          <LineField label="Lakcím (ha eltér a munka helyétől):" className="col-span-2" />
        </div>
      </section>

      <section className="mt-3">
        <SheetHeading>Elvégzendő munka</SheetHeading>
        <ItemTable
          rows={rows}
          keyPrefix="elolap"
          totals={{
            extraLabel: 'Kiszállási díj',
            totalLabel: 'Becsült díj összesen',
            // Tétel nélküli jegynél (hibabejelentés) az összeget a helyszínen írják be
            total: items.length > 0 ? formatPrice(total) : undefined,
            continuationPages,
          }}
        />
        <p className="mt-1 text-[8pt] text-slate-700">
          {[pricing.vatNote, pricing.materialNote, pricing.travelNote, pricing.surchargeNote].filter(Boolean).join(' ')}
        </p>
      </section>

      {/* A teljesítési határidő a 45/2014. (II. 26.) Korm. rendelet 11. § (1) bekezdése szerinti
          kötelező tájékoztatás része, ezért a szerződésen szerepelnie kell */}
      <section className="mt-2.5">
        <div className="grid grid-cols-3 items-end gap-x-5">
          <LineField label="Tervezett kezdés:" />
          <LineField label="Teljesítési határidő:" />
          <LineField label="Előleg (ha van):" />
        </div>
        <p className="mt-1 flex items-center gap-3">
          <span className="text-slate-700">Fizetés:</span>
          <span className="flex items-center gap-1"><CheckBox /> készpénz</span>
          <span className="flex items-center gap-1"><CheckBox /> átutalás</span>
        </p>
      </section>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>A megrendelő nyilatkozatai (a megfelelő bejelölendő)</SheetHeading>
        {/* A 45/2014. Korm. rendelet 29. § (1) k) pontjának tényállása a sürgős javítás céljából kért felkeresés,
            és a kivétel csak a kifejezetten kért munkára szól — a többletmunkára nem */}
        <CheckStatement>
          <span className="font-semibold">Kifejezetten kértem, hogy sürgős javítási vagy karbantartási munka elvégzése céljából
          keressenek fel.</span> Tudomásul veszem, hogy az így kifejezetten kért munkára elállási és felmondási jog nem illet meg.
          Az ezen felül nyújtott további szolgáltatásokra és a javításhoz nem szükséges alkatrészekre ez a kizárás nem vonatkozik.
        </CheckStatement>
        <CheckStatement>
          <span className="font-semibold">Kérem, hogy a munkát a 14 napos elállási határidőn belül kezdjék meg.</span> Tudomásul
          veszem, hogy ha ezután felmondom a szerződést, az addig elvégzett munka arányos díját meg kell fizetnem, és a munka teljes
          elvégzése után elállási és felmondási jogomat elveszítem.
        </CheckStatement>
      </section>

      <section className="mt-3">
        <SheetHeading>Többletmunka (csak a megrendelő aláírásával kezdhető meg)</SheetHeading>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className={cell}>A helyszínen felmerült további munka</th>
              <th className={`${cell} w-[28mm] text-right`}>Díja</th>
              <th className={`${cell} w-[40mm]`}>Megrendelő aláírása</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: EXTRA_WORK_ROWS }, (_, index) => (
              <tr key={index} className="h-[7mm]">
                <td className={cell} />
                <td className={cell} />
                <td className={cell} />
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1 text-[8pt] text-slate-700">
          Az itt megrendelt, előzetesen kifejezetten nem kért többletmunkára az elállási és felmondási jog a mellékelt tájékoztató
          szerint fennmarad, akkor is, ha a megrendelő sürgős javítást kért.
        </p>
      </section>

      {/* Az aláírás nem válhat el a nyilatkozattól, ha a lap mégis megtörne */}
      <section className="mt-auto pt-3 break-inside-avoid">
        <p>
          Aláírásommal megrendelem a fenti munkát. A munkalap tájékoztató oldalait (elállási jog, kellékszavatosság, jótállás,
          panasz), a nyilatkozatmintát és az aláírt munkalap egy példányát átvettem.
        </p>
        <p className="mt-1 text-[8pt] text-slate-700">
          Adatait a munka elvégzéséhez, a kapcsolattartáshoz és jogszabályi kötelezettségeink teljesítéséhez kezeljük. A vásárlási
          feltételek és az adatkezelési tájékoztató {contact.website ? <>a {contact.website} oldalon</> : 'a weboldalunkon'} olvasható.
        </p>
        <Signatures />
      </section>
    </Sheet>
  );
}

// A tájékoztató két oldalra kerül: a kötelező tartalom (elállás, szavatosság, jótállás, panasz,
// nyilatkozatminta) 9 pontos betűvel nem fér egy A4 oldalra, kisebb betű pedig a "világos és közérthető"
// tájékoztatás követelményébe ütközne
function InfoPageOne() {
  return (
    <Sheet>
      <SheetTitle>Tájékoztató a megrendelő részére (1/2)</SheetTitle>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Elállási és felmondási jog</SheetHeading>
        <WithdrawalNotice />
        <p className="font-semibold">Mikor nem illeti meg ez a jog:</p>
        <WithdrawalExceptions />
      </section>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Kellékszavatosság</SheetHeading>
        <ImpliedWarrantyNotice />
      </section>
    </Sheet>
  );
}

function InfoPageTwo() {
  return (
    <Sheet>
      <SheetTitle>Tájékoztató a megrendelő részére (2/2)</SheetTitle>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Jótállás</SheetHeading>
        <GuaranteeSummary />
      </section>

      <section className="mt-3 space-y-1.5">
        <SheetHeading>Panasz</SheetHeading>
        <ComplaintNotice />
      </section>

      <section className="mt-auto pt-4">
        <p className="mb-2 flex items-center gap-2 text-[8pt] text-slate-600">
          <span className="flex-1 border-t border-dashed border-slate-500" aria-hidden="true" />
          itt levágható
          <span className="flex-1 border-t border-dashed border-slate-500" aria-hidden="true" />
        </p>
        <SheetHeading>Elállási/felmondási nyilatkozatminta</SheetHeading>
        <WithdrawalFormTemplate />
      </section>
    </Sheet>
  );
}

// rows: az üres munkalapon kért tételsorok száma. Jegyből nyomtatva a tételek száma is növelheti
export function WorkSheet({ data, rows }: { data: SheetData | null; rows?: number }) {
  const layout = layoutItemRows(data?.items ?? [], rows);

  return (
    <div className="space-y-8 print:space-y-0">
      <FrontPage data={data} rows={layout.front} continuationPages={layout.pages.length} />
      <InfoPageOne />
      <InfoPageTwo />
      <ContinuationPages
        pages={layout.pages}
        subtitle="A munkalap része, azzal együtt érvényes."
        heading="Elvégzendő munka (folytatás)"
        number={data?.number}
      />
    </div>
  );
}
