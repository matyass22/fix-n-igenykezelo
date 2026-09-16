import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY, phoneHref } from '@/lib/company';
import { LegalPage, LegalSection, Missing } from '../_components/LegalText';

export const metadata: Metadata = {
  title: 'Panaszkezelés',
  description: 'Hogyan jelezheti a panaszát, mennyi időn belül válaszolunk, és hova fordulhat, ha nem elégedett a válasszal.',
};

export default function PanaszkezelesPage() {
  const { legalName, contact, complaints } = COMPANY;
  const board = complaints.arbitrationBoard;

  return (
    <LegalPage
      title="Panaszkezelés"
      lead="Ha nem elégedett a munkával vagy az ügyintézéssel, itt írjuk le, hogyan jelezheti, és mi mit teszünk."
    >
      <LegalSection title="Hova írhat">
        <ul className="space-y-2">
          <li>
            <span className="text-slate-600">E-mail: </span>
            <a href={`mailto:${complaints.email}`} className="font-medium text-brand hover:underline">{complaints.email}</a>
          </li>
          <li>
            <span className="text-slate-600">Telefon vagy SMS: </span>
            <a href={phoneHref(contact.phone)} className="font-medium text-brand hover:underline">{contact.phone}</a>
            <span className="text-slate-600"> ({contact.availability})</span>
          </li>
          {contact.facebook && (
            <li>
              <span className="text-slate-600">Facebook: </span>
              <a href={contact.facebook} target="_blank" rel="noopener noreferrer" className="font-medium text-brand hover:underline">
                Fix-N Karbantartás
              </a>
            </li>
          )}
          <li>
            <span className="text-slate-600">Levélben: </span>
            <span className="font-medium text-ink">{legalName}, {contact.address}</span>
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Mit írjon meg">
        <ul className="ml-5 list-disc space-y-1">
          <li>a nevét és egy elérhetőségét, amin visszakereshetjük;</li>
          <li>a munka helyét és időpontját;</li>
          <li>mi a panasz, és mit szeretne megoldásként.</li>
        </ul>
        <p>Fénykép sokat segít, ha a munka minőségéről van szó.</p>
      </LegalSection>

      <LegalSection title="Mennyi időn belül válaszolunk">
        {complaints.responseTime ? (
          <p>{complaints.responseTime}</p>
        ) : (
          <Missing label="mennyi időn belül válaszolunk írásbeli panaszra" field="complaints.responseTime" />
        )}
        <p>A szóbeli panaszt igyekszünk azonnal orvosolni. Ha ez nem lehetséges, írásban válaszolunk.</p>
      </LegalSection>

      <LegalSection title="Ha nem elégedett a válaszunkkal">
        <p>
          Fogyasztóként a lakóhelye vagy a vállalkozás székhelye szerinti békéltető testülethez fordulhat. A testület
          eljárása ingyenes.
        </p>
        {board.name ? (
          <ul className="space-y-1">
            <li><span className="font-medium text-ink">{board.name}</span></li>
            {board.address && <li>{board.address}</li>}
            {board.email && (
              <li>
                <a href={`mailto:${board.email}`} className="text-brand hover:underline">{board.email}</a>
              </li>
            )}
            {board.phone && <li>{board.phone}</li>}
            {board.web && (
              <li>
                <a href={board.web} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                  {board.web.replace('https://', '')}
                </a>
              </li>
            )}
          </ul>
        ) : (
          <Missing
            label="a székhely szerint illetékes békéltető testület neve, címe, e-mail címe és telefonszáma"
            field="complaints.arbitrationBoard"
          />
        )}
        <p>
          Fogyasztóvédelmi panasszal a lakóhelye szerinti vármegyei kormányhivatal fogyasztóvédelmi osztályához is fordulhat.
        </p>
      </LegalSection>

      <LegalSection title="Adatkezelési panasz">
        <p>
          Ha a panasza az adatai kezelésére vonatkozik, az{' '}
          <Link href="/adatkezeles" className="font-semibold text-brand hover:underline">adatkezelési tájékoztatóban</Link> leírt
          módon jelezheti. Ott található a hatóság elérhetősége is.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
