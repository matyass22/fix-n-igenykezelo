import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY } from '@/lib/company';
import { LegalPage, LegalSection, Missing } from '../_components/LegalText';

export const metadata: Metadata = {
  title: 'Vásárlási feltételek',
  description: 'Hogyan jön létre a megállapodás, mit tartalmaz az ár, hogyan lehet fizetni, lemondani és elállni.',
};

export default function VasarlasiFeltetelekPage() {
  const { legalName, guarantee, pricing, terms, legal } = COMPANY;

  return (
    <LegalPage
      title="Vásárlási feltételek"
      lead="Hogyan jön létre a megállapodás, mit tartalmaz a becslés, és mire számíthat a munka előtt és után."
    >
      <LegalSection title="Kire vonatkozik">
        <p>
          Ezek a feltételek a {legalName} által vállalt karbantartási, javítási és felújítási munkákra vonatkoznak,
          ha az igény ezen a weboldalon indult.
        </p>
      </LegalSection>

      <LegalSection title="Hogyan jön létre a megállapodás">
        <p>
          A weboldalon beküldött igény <span className="font-medium text-ink">ajánlatkérés, nem megrendelés</span>. A beküldés
          után munkatársunk felveszi Önnel a kapcsolatot, és egyeztetjük a munka tartalmát, időpontját és árát.
        </p>
        <p>
          A megállapodás ekkor, a telefonos vagy helyszíni egyeztetéskor jön létre. Az árkalkulátorban látott összeg
          becslés, nem végleges ár.
        </p>
      </LegalSection>

      <LegalSection title="Árak">
        <ul className="ml-5 list-disc space-y-1">
          <li>{pricing.vatNote}</li>
          <li>{pricing.materialNote}</li>
          <li>{pricing.travelNote}</li>
          <li>{pricing.surchargeNote}</li>
        </ul>
        <p>
          Ha a helyszínen kiderül, hogy a tervezettnél több munka szükséges, új becslést adunk. A többletmunkát csak az Ön
          jóváhagyása után kezdjük el.
        </p>
      </LegalSection>

      <LegalSection title="Fizetés és számla">
        {terms.payment ? <p>{terms.payment}</p> : <Missing label="mikor és hogyan kell fizetni, mikor készül a számla" field="terms.payment" />}
      </LegalSection>

      <LegalSection title="Lemondás, átütemezés">
        {terms.cancellation ? <p>{terms.cancellation}</p> : <Missing label="lemondás és átütemezés feltételei" field="terms.cancellation" />}
      </LegalSection>

      <LegalSection title="Elállási jog">
        <p>
          Ha Ön fogyasztó, és a megállapodás telefonon vagy más módon, a vállalkozó üzlethelyiségén kívül jött létre,
          a szerződéstől <span className="font-medium text-ink">14 napon belül</span> indokolás nélkül elállhat.
        </p>
        <p>
          Ha azt kéri, hogy a munkát a 14 napon belül kezdjük el, ezt kifejezetten kérnie kell. Ilyenkor a már elvégzett
          munka arányos díja akkor is megilleti a vállalkozót, ha később eláll, és a teljesen elvégzett munka után az
          elállási jog megszűnik.
        </p>
        {terms.earlyStart ? <p>{terms.earlyStart}</p> : <Missing label="hogyan rögzítjük a 14 napon belüli kezdésre vonatkozó kérést" field="terms.earlyStart" />}
      </LegalSection>

      <LegalSection title="Garancia">
        <p>{guarantee}.</p>
        {legal.warrantyDetails ? <p>{legal.warrantyDetails}</p> : <Missing label="a garancia időtartama és tárgya (munkadíj, beépített anyag)" field="legal.warrantyDetails" />}
      </LegalSection>

      <LegalSection title="Az Ön által biztosított anyag">
        {terms.customerMaterial ? <p>{terms.customerMaterial}</p> : <Missing label="beépítünk-e ügyfél által hozott anyagot, és arra milyen garancia jár" field="terms.customerMaterial" />}
      </LegalSection>

      <LegalSection title="Panasz és adatkezelés">
        <p>
          Panaszát a{' '}
          <Link href="/panaszkezeles" className="font-semibold text-brand hover:underline">panaszkezelés</Link> oldalon leírt módon
          teheti meg. Az adatairól az{' '}
          <Link href="/adatkezeles" className="font-semibold text-brand hover:underline">adatkezelési tájékoztató</Link> szól,
          a vállalkozás adatai pedig az{' '}
          <Link href="/impresszum" className="font-semibold text-brand hover:underline">impresszumban</Link> találhatók.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
