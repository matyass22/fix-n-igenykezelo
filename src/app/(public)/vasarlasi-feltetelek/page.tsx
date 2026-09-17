import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY } from '@/lib/company';
import { WithdrawalExceptions, WithdrawalFormTemplate, WithdrawalNotice } from '@/components/legal/Withdrawal';
import { LegalPage, LegalSection, Missing } from '../_components/LegalText';

export const metadata: Metadata = {
  title: 'Vásárlási feltételek',
  description: 'Hogyan jön létre a megállapodás, mit tartalmaz a becslés, hogyan lehet fizetni, lemondani és elállni, és milyen szavatosság jár.',
};

export default function VasarlasiFeltetelekPage() {
  const { name, legalName, taxNumber, registrationNumber, contact, guarantee, pricing, terms, legal } = COMPANY;

  return (
    <LegalPage
      title="Vásárlási feltételek"
      lead="Hogyan jön létre a megállapodás, mit tartalmaz a becslés, és mire számíthat a munka előtt és után."
    >
      <LegalSection title="A szolgáltató">
        <p>
          {name} ({legalName}), nyilvántartási szám: {registrationNumber}, adószám: {taxNumber}, székhely: {contact.address}.
          Elérhetőség: {contact.phone}, {contact.email}. További adatok az{' '}
          <Link href="/impresszum" className="font-semibold text-brand hover:underline">impresszumban</Link>.
        </p>
        <p>
          A weboldalt a {legalName} üzemelteti. A tárhely- és adatbázis-szolgáltatókat az impresszum sorolja fel.
        </p>
      </LegalSection>

      <LegalSection title="Kire vonatkozik">
        <p>
          Ezek a feltételek a {legalName} által vállalt karbantartási, javítási és felújítási munkákra vonatkoznak, ha az igény
          ezen a weboldalon vagy telefonon indult.
        </p>
      </LegalSection>

      <LegalSection title="Hogyan jön létre a megállapodás">
        <p>
          A weboldalon beküldött igény <span className="font-medium text-ink">ajánlatkérés, nem megrendelés</span>. A beküldés
          után telefonon felvesszük Önnel a kapcsolatot, és egyeztetjük a munkát. Szükség esetén helyszíni felmérést tartunk, és
          ott adunk árat.
        </p>
        <p>
          A szerződés a <span className="font-medium text-ink">munkalap aláírásával</span> jön létre, magyar nyelven. A munkalapon
          szerepel az elvégzendő munka, a díja és a fizetés módja; az aláírt munkalap egy példányát, az elállási tájékoztatóval
          és a nyilatkozatmintával együtt, átadjuk Önnek. A weboldalon beküldött igényt nem iktatjuk szerződésként, de a
          beküldött adatokat megőrizzük.
        </p>
        <p>
          Az adatait a küldés előtt ellenőrizheti: az áttekintés lépésben a „Módosítás” gombbal visszaléphet, és javíthatja a
          kiválasztott munkákat vagy az elérhetőségét.
        </p>
        {terms.acknowledgement ? (
          <p>{terms.acknowledgement}</p>
        ) : (
          <Missing label="mennyi időn belül jelentkezünk a beküldött igényre" field="terms.acknowledgement" />
        )}
      </LegalSection>

      <LegalSection title="Árak">
        <ul className="ml-5 list-disc space-y-1">
          <li>{pricing.vatNote}</li>
          <li>{pricing.materialNote}</li>
          <li>{pricing.travelNote}</li>
          <li>{pricing.surchargeNote}</li>
        </ul>
        <p>
          Az árkalkulátorban látott összeg becslés, nem végleges ár. Ha a helyszínen kiderül, hogy a tervezettnél több munka
          szükséges, új becslést adunk. A többletmunkát csak azután kezdjük el, hogy Ön a munkalapon aláírásával jóváhagyta.
        </p>
      </LegalSection>

      <LegalSection title="Fizetés és számla">
        {terms.payment ? <p>{terms.payment}</p> : <Missing label="mikor és hogyan kell fizetni, mikor készül a számla" field="terms.payment" />}
      </LegalSection>

      <LegalSection title="Lemondás, átütemezés">
        {terms.cancellation ? <p>{terms.cancellation}</p> : <Missing label="lemondás és átütemezés feltételei" field="terms.cancellation" />}
      </LegalSection>

      <LegalSection title="Elállási és felmondási jog" id="elallasi-jog">
        <WithdrawalNotice />
        <p className="font-medium text-ink">Mikor nem illeti meg ez a jog:</p>
        <WithdrawalExceptions />
        {terms.earlyStart ? <p>{terms.earlyStart}</p> : <Missing label="hogyan rögzítjük a 14 napon belüli kezdésre vonatkozó kérést" field="terms.earlyStart" />}
      </LegalSection>

      <LegalSection title="Elállási/felmondási nyilatkozatminta" id="elallasi-nyilatkozat">
        <p>A mintát a munkalappal együtt papíron is átadjuk. Ha elveszett, innen kinyomtathatja.</p>
        <div className="rounded-lg border border-slate-200 p-4 sm:p-5">
          <WithdrawalFormTemplate />
        </div>
      </LegalSection>

      <LegalSection title="Szavatosság és jótállás">
        <p>
          Hibás teljesítés esetén Önt fogyasztóként <span className="font-medium text-ink">kellékszavatossági jog</span> illeti
          meg: kérheti a hiba kijavítását, és ha ez nem lehetséges vagy aránytalan, árleszállítást vagy a díj visszatérítését. Ezt
          az igényt a teljesítéstől számított két éven belül érvényesítheti.
        </p>
        <p>{guarantee}.</p>
        {legal.warrantyDetails ? (
          <p>{legal.warrantyDetails}</p>
        ) : (
          <Missing label="a vállalt jótállás időtartama és tárgya (munkadíj, beépített anyag)" field="legal.warrantyDetails" />
        )}
      </LegalSection>

      <LegalSection title="Az Ön által biztosított anyag">
        {terms.customerMaterial ? (
          <p>{terms.customerMaterial}</p>
        ) : (
          <Missing label="beépítünk-e ügyfél által hozott anyagot, és arra milyen garancia jár" field="terms.customerMaterial" />
        )}
      </LegalSection>

      <LegalSection title="Felelősség">
        <p>
          A munkát a szakma szabályai szerint végezzük. Nem vállalunk felelősséget az Ön által biztosított anyag hibájából eredő
          károkért, és azokért a hibákért sem, amelyek a munka megkezdése előtt már fennálltak, de a helyszínen nem voltak
          láthatók. Ezekről a felmérés vagy a munka során tájékoztatjuk.
        </p>
        <p>
          A fogyasztót a jogszabály alapján megillető jogokat ez a szakasz nem korlátozza.
        </p>
      </LegalSection>

      <LegalSection title="A weboldal tartalma">
        <p>
          A weboldalon szereplő szövegek, árak és képek a {legalName} tulajdonát képezik. Másolásuk és más célra való
          felhasználásuk előzetes engedély nélkül nem megengedett.
        </p>
      </LegalSection>

      <LegalSection title="Panasz és adatkezelés">
        <p>
          Panaszát a{' '}
          <Link href="/panaszkezeles" className="font-semibold text-brand hover:underline">panaszkezelés</Link> oldalon leírt módon
          teheti meg. Az adatairól az{' '}
          <Link href="/adatkezeles" className="font-semibold text-brand hover:underline">adatkezelési tájékoztató</Link> szól.
        </p>
      </LegalSection>

      <LegalSection title="A feltételek hatálya és módosítása">
        {legal.effectiveDate ? (
          <p>Hatályos: {legal.effectiveDate}.</p>
        ) : (
          <Missing label="a feltételek hatálybalépésének dátuma" field="legal.effectiveDate" />
        )}
        <p>
          A feltételeket módosíthatjuk. A módosítás a közzétételtől hatályos, és a már létrejött megállapodásokat nem érinti.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
