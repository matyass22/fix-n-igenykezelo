import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY, phoneHref } from '@/lib/company';
import { LegalPage, LegalRow, LegalSection } from '../_components/LegalText';

export const metadata: Metadata = {
  title: 'Impresszum',
  description: 'A Fix-N Karbantartás üzemeltetőjének hivatalos adatai.',
};

export default function ImpresszumPage() {
  const { name, legalName, taxNumber, registrationNumber, contact, processors } = COMPANY;

  return (
    <LegalPage title="Impresszum" lead="A weboldal üzemeltetőjének hivatalos adatai.">
      <LegalSection title="A szolgáltató">
        <dl className="space-y-3">
          <LegalRow label="Weboldal neve" value={name} field="name" />
          <LegalRow label="Vállalkozás" value={legalName} field="legalName" />
          <LegalRow label="Nyilvántartási szám" value={registrationNumber} field="registrationNumber" />
          <LegalRow label="Adószám" value={taxNumber} field="taxNumber" />
          <LegalRow label="Székhely" value={contact.address} field="contact.address" />
          <LegalRow label="Szolgáltatási terület" value={contact.serviceArea} field="contact.serviceArea" />
        </dl>
      </LegalSection>

      <LegalSection title="Elérhetőség">
        <dl className="space-y-3">
          <LegalRow label="Telefon" value={contact.phone} field="contact.phone" href={phoneHref(contact.phone)} />
          <LegalRow label="E-mail" value={contact.email} field="contact.email" href={`mailto:${contact.email}`} />
          <LegalRow label="Telefonos elérhetőség" value={contact.availability} field="contact.availability" />
        </dl>
      </LegalSection>

      <LegalSection title="Tárhely és adatbázis">
        <ul className="space-y-2">
          {processors.map((processor) => (
            <li key={processor.name}>
              <span className="font-medium text-ink">{processor.name}</span> — {processor.role} ({processor.location})
            </li>
          ))}
        </ul>
      </LegalSection>

      <LegalSection title="Adatkezelés">
        <p>
          Az igénybejelentéskor megadott adatok kezeléséről az{' '}
          <Link href="/adatkezeles" className="font-semibold text-brand hover:underline">adatkezelési tájékoztató</Link> szól.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
