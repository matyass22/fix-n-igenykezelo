import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY, phoneHref } from '@/lib/company';
import { LegalPage, LegalRow, LegalSection, Missing } from '../_components/LegalText';

export const metadata: Metadata = {
  title: 'Adatkezelési tájékoztató',
  description: 'Milyen adatokat kérünk az igénybejelentéskor, mire használjuk, meddig őrizzük, és milyen jogai vannak.',
};

export default function AdatkezelesPage() {
  const { legalName, taxNumber, registrationNumber, contact, processors, legal } = COMPANY;

  return (
    <LegalPage
      title="Adatkezelési tájékoztató"
      lead="Ez a tájékoztató arról szól, milyen adatokat kérünk az igénybejelentéskor, mire használjuk, meddig őrizzük, és milyen jogai vannak."
    >
      <LegalSection title="Ki kezeli az adatait">
        <dl className="space-y-3">
          <LegalRow label="Adatkezelő" value={legalName} field="legalName" />
          <LegalRow label="Nyilvántartási szám" value={registrationNumber} field="registrationNumber" />
          <LegalRow label="Adószám" value={taxNumber} field="taxNumber" />
          <LegalRow label="Székhely" value={contact.address} field="contact.address" />
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="shrink-0 text-slate-600 sm:w-56">Adatvédelmi ügyek</dt>
            <dd className="font-medium">
              <a href={`mailto:${contact.privacyEmail}`} className="text-brand hover:underline">{contact.privacyEmail}</a>
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="shrink-0 text-slate-600 sm:w-56">Telefon</dt>
            <dd className="font-medium">
              <a href={phoneHref(contact.phone)} className="text-brand hover:underline">{contact.phone}</a>
            </dd>
          </div>
        </dl>
        <p>Adatvédelmi tisztviselőt nem alkalmazunk, mert a tevékenység ezt nem teszi kötelezővé.</p>
      </LegalSection>

      <LegalSection title="Milyen adatokat kérünk, és miért">
        <p>Az árkalkulátorban és a hibabejelentő űrlapon a következő adatokat adja meg:</p>
        <ul className="ml-5 list-disc space-y-1">
          <li><span className="font-medium text-ink">Név:</span> hogy tudjuk, kit keresünk.</li>
          <li><span className="font-medium text-ink">Telefonszám:</span> ezen egyeztetjük a munkát.</li>
          <li><span className="font-medium text-ink">E-mail cím:</span> az árkalkulátornál kötelező, a hibabejelentésnél nem.</li>
          <li><span className="font-medium text-ink">Cím:</span> a munkavégzés helye, ez alapján számoljuk a kiszállást is.</li>
          <li><span className="font-medium text-ink">A munka vagy a hiba leírása:</span> amit Ön ír le nekünk.</li>
        </ul>
        <p>
          Ezeket az adatokat az ajánlatadáshoz, a munka egyeztetéséhez és elvégzéséhez használjuk. Az adatkezelés jogalapja a
          szerződéskötést megelőző lépések megtétele az Ön kérésére. Az adatokat nem adjuk el, és hirdetési célra nem használjuk.
        </p>
        <p>
          A munka egyeztetése után belső megjegyzést fűzhetünk a jegyhez, és naplózzuk, ki és mikor módosította. Ezt csak mi látjuk.
        </p>
        <p>
          Ezek megadása nem kötelező, de elérhetőség nélkül nem tudjuk felvenni Önnel a kapcsolatot, és ajánlatot sem tudunk adni.
          Más célra nem kérünk adatot, és automatizált döntéshozatalt vagy profilalkotást nem végzünk.
        </p>
      </LegalSection>

      <LegalSection title="Meddig őrizzük">
        <dl className="space-y-3">
          <LegalRow
            label="Ha nem lett a munkából megrendelés"
            value={legal.retentionUnrealized}
            field="legal.retentionUnrealized"
          />
          <LegalRow
            label="Elvégzett munka esetén"
            value={legal.retentionCompleted}
            field="legal.retentionCompleted"
          />
        </dl>
        <p>A határidő letelte után a jegyet a benne lévő adatokkal együtt véglegesen töröljük.</p>
        <p>
          A kiállított számlákra külön szabály vonatkozik: azokat a számviteli előírások szerint 8 évig meg kell őrizni. A számlák nem
          ezen a weboldalon készülnek.
        </p>
      </LegalSection>

      <LegalSection title="Ki fér hozzá az adataihoz">
        <p>Az adatokat a vállalkozó kezeli. Technikai szolgáltatóink, akik az adatot tárolják vagy továbbítják:</p>
        <ul className="ml-5 list-disc space-y-1">
          {processors.map((processor) => (
            <li key={processor.name}>
              <span className="font-medium text-ink">{processor.name}</span> — {processor.role} ({processor.location})
            </li>
          ))}
        </ul>
        <p>
          A weboldal és az adatbázis szervere az Európai Unióban, Frankfurtban van. A fenti szolgáltatók amerikai hátterű cégek,
          ezért előfordulhat, hogy egyes műveletekhez az Európai Unión kívülről is hozzáférnek.
        </p>
      </LegalSection>

      <LegalSection title="Sütik és a böngészőben tárolt adat">
        <p>
          Az oldal nem használ mérési vagy hirdetési sütit. Egyetlen süti működik rajta: a bejelentkezett adminisztrátor
          munkamenete, ami a működéshez szükséges.
        </p>
        <p>
          Az árkalkulátorban kiválasztott munkák a böngészőben maradnak a fül bezárásáig, hogy frissítés után se vesszenek el.
          Ez nem hagyja el a böngészőjét, és személyes adatot nem tartalmaz.
        </p>
      </LegalSection>

      <LegalSection title="Hogyan védjük az adatait">
        <ul className="ml-5 list-disc space-y-1">
          <li>A weboldal titkosított kapcsolaton keresztül érhető el.</li>
          <li>Az admin felülethez belépés kell; a jelszót nem tároljuk visszafejthető formában.</li>
          <li>Az adatbázis jelszóval védett, és csak a weboldal éri el.</li>
          <li>Minden jegymódosítás naplózva van: ki, mikor, mit változtatott.</li>
          <li>Az adatokhoz csak a vállalkozó fér hozzá, a technikai szolgáltatókon kívül.</li>
        </ul>
        <p>
          Ha mégis adatvédelmi incidens történik, a szükséges intézkedéseket megtesszük, és ha az Önre nézve kockázattal jár,
          tájékoztatjuk róla.
        </p>
      </LegalSection>

      <LegalSection title="Gyermekek adatai">
        <p>
          A szolgáltatás felnőtteknek szól. Tudatosan nem kérünk és nem kezelünk 16 év alatti személyek adatait. Ha ilyen adat mégis
          hozzánk kerül, töröljük.
        </p>
      </LegalSection>

      <LegalSection title="Milyen jogai vannak">
        <ul className="ml-5 list-disc space-y-1">
          <li>Kérheti, hogy tájékoztassuk, milyen adatot tárolunk Önről, és másolatot kérhet róla.</li>
          <li>Kérheti a hibás adat javítását.</li>
          <li>Kérheti az adatai törlését vagy a kezelés korlátozását.</li>
          <li>Tiltakozhat az adatkezelés ellen.</li>
          <li>Kérheti, hogy az adatait géppel olvasható formában adjuk ki.</li>
        </ul>
        <p>
          A kéréseket a fenti adatvédelmi e-mail címre várjuk, és legfeljebb 30 napon belül válaszolunk.
        </p>
      </LegalSection>

      <LegalSection title="Panasz">
        <p>
          Ha az adatkezeléssel kapcsolatban panasza van, először minket keressen a{' '}
          <a href={`mailto:${contact.privacyEmail}`} className="text-brand hover:underline">{contact.privacyEmail}</a> címen.
        </p>
        <p>
          Panaszával a hatósághoz is fordulhat: Nemzeti Adatvédelmi és Információszabadság Hatóság (NAIH), 1055 Budapest,
          Falk Miksa utca 9–11.,{' '}
          <a href="mailto:ugyfelszolgalat@naih.hu" className="text-brand hover:underline">ugyfelszolgalat@naih.hu</a>,{' '}
          <a href="https://naih.hu" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">naih.hu</a>.
        </p>
        <p>
          Jogai megsértése esetén bírósághoz is fordulhat. A pert a lakóhelye szerinti törvényszék előtt is megindíthatja.
        </p>
      </LegalSection>

      <LegalSection title="A tájékoztató hatálya">
        {legal.effectiveDate ? (
          <p>Hatályos: {legal.effectiveDate}. Ha változik az adatkezelés, ezt az oldalt frissítjük.</p>
        ) : (
          <Missing label="a tájékoztató hatálybalépésének dátuma" field="legal.effectiveDate" />
        )}
        <p>
          A tájékoztatót módosíthatjuk, ha az adatkezelés megváltozik. A módosítás a közzétételtől hatályos, és a már megkezdett
          adatkezeléseket nem érinti hátrányosan.
        </p>
        <p>
          A vállalkozás adatai az{' '}
          <Link href="/impresszum" className="font-semibold text-brand hover:underline">impresszumban</Link> találhatók.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
