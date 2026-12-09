import Link from 'next/link';
import { Building2, Calculator, CalendarClock, Clock, Mail, MapPin, MessageSquare, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY, phoneHref } from '@/lib/company';
import { getCategories } from '@/lib/categories';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';
import { ServiceList } from '@/components/site/ServiceList';
import { StatsSection, ProjectsSection, CertificatesSection } from './_components/TrustSections';

// Felépítés: bemutatkozás és elérhetőség → szakágak → bizalmi blokkok (csak valós adattal) → záró felhívás
export default async function HomePage() {
  const { tagline, guarantee, legalName, contact } = COMPANY;
  const trades = (await getCategories()).filter((trade) => trade.showOnHome);

  return (
    <>
      <section aria-labelledby="hero-cim" className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div>
            <h1 id="hero-cim" className="text-5xl font-bold leading-[1.05] md:text-6xl">
              {tagline}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-700 md:text-xl">
              Karbantartás, javítás és kisebb felújítás Kecskeméten és 100 km-es körzetében, egy kézből.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/felmeres" className={buttonClasses({ size: 'lg' })}>
                <Calculator size={20} aria-hidden="true" />
                Árkalkulátor
              </Link>
              <Link href="/felmeres?mod=hiba" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
                <MessageSquare size={20} aria-hidden="true" />
                Hiba bejelentése
              </Link>
            </div>
          </div>

          {/* Az ikonok semlegesek: a márkakék csak a műveleteknek és linkeknek jár */}
          <Card className="p-6 md:p-8">
            <h2 className="font-sans text-xl font-semibold">Hívjon minket</h2>
            {contact.phone && (
              <a
                href={phoneHref(contact.phone)}
                className="mt-2 inline-flex items-center gap-3 font-heading text-4xl font-bold tabular-nums text-ink transition-colors hover:text-brand"
              >
                <Phone size={28} className="shrink-0" aria-hidden="true" />
                {contact.phone}
              </a>
            )}
            <p className="mt-2 text-slate-600">Ha nem tudja pontosan, milyen munka kell, telefonon is segítünk.</p>

            <ul className="mt-6 space-y-3 border-t border-slate-200 pt-6">
              {guarantee && (
                <li className="flex items-center gap-3 font-semibold text-ink">
                  <ShieldCheck size={22} className="shrink-0 text-slate-600" aria-hidden="true" />
                  {guarantee}
                </li>
              )}
              {legalName && (
                <li className="flex items-center gap-3 text-slate-700">
                  <Building2 size={22} className="shrink-0 text-slate-600" aria-hidden="true" />
                  {legalName}
                </li>
              )}
              {contact.serviceArea && (
                <li className="flex items-center gap-3 text-slate-700">
                  <MapPin size={22} className="shrink-0 text-slate-600" aria-hidden="true" />
                  {contact.serviceArea}
                </li>
              )}
              {contact.availability && (
                <li className="flex items-center gap-3 text-slate-700">
                  <Clock size={22} className="shrink-0 text-slate-600" aria-hidden="true" />
                  Hívható: {contact.availability}
                </li>
              )}
              {contact.workAvailability && (
                <li className="flex items-center gap-3 text-slate-700">
                  <CalendarClock size={22} className="shrink-0 text-slate-600" aria-hidden="true" />
                  Munkavégzés: {contact.workAvailability.toLowerCase()}
                </li>
              )}
              {contact.email && (
                <li className="flex items-center gap-3 text-slate-700">
                  <Mail size={22} className="shrink-0 text-slate-600" aria-hidden="true" />
                  <a href={`mailto:${contact.email}`} className="hover:text-ink hover:underline">{contact.email}</a>
                </li>
              )}
            </ul>
          </Card>
        </div>
      </section>

      {trades.length > 0 && (
        <section id="szakagak" aria-labelledby="szakagak-cim" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
            <h2 id="szakagak-cim" className="text-4xl font-bold">Szakágaink</h2>
            <p className="mt-3 max-w-2xl text-lg text-slate-700">
              Nyissa le a szakágat, és nézze meg, milyen munkákat vállalunk. A pontos árakat az árkalkulátorban látja.
            </p>
            <div className="mt-10">
              <ServiceList trades={trades} />
            </div>
          </div>
        </section>
      )}

      <StatsSection />
      <ProjectsSection />
      <CertificatesSection />

      <section aria-labelledby="zaro-cim" className="bg-brand-soft">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="zaro-cim" className="text-3xl font-bold md:text-4xl">Mennyibe kerülne a munka?</h2>
            <p className="mt-2 max-w-xl text-lg text-slate-700">
              Válassza ki a munkákat, és azonnal látja a becsült árat. A végleges árat egyeztetés után rögzítjük.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link href="/felmeres" className={buttonClasses({ size: 'lg' })}>
              <Calculator size={20} aria-hidden="true" />
              Árkalkulátor
            </Link>
            <Link href="/felmeres?mod=hiba" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
              <MessageSquare size={20} aria-hidden="true" />
              Hiba bejelentése
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
