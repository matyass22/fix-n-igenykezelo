import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight, BadgeCheck, Building2, Calculator, Clock, Mail, MapPin, MessageSquare, Phone, type LucideIcon
} from 'lucide-react';
import { COMPANY } from '@/lib/company';

// Élesben (Production) az üres blokkok rejtve maradnak; helyben és a dev előnézeten helyőrző mutatja a helyüket
const SHOW_PLACEHOLDERS = process.env.VERCEL_ENV !== 'production';

function Placeholder({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <div className={`rounded-xl border-2 border-dashed p-6 text-sm ${dark ? 'border-slate-600 text-slate-300' : 'border-slate-300 text-slate-600'}`}>
      <span className="font-bold">Helyőrző: </span>
      {children}
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  const headingId = `${id}-cim`;

  return (
    <section id={id} aria-labelledby={headingId} className="py-16 md:py-20">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 id={headingId} className="text-2xl md:text-3xl font-bold text-slate-900">{title}</h2>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

// Tapasztalat számokban
export function StatsSection() {
  const { stats } = COMPANY;
  if (stats.length === 0 && !SHOW_PLACEHOLDERS) return null;

  return (
    <section aria-label="Tapasztalat számokban" className="bg-white border-y border-slate-200">
      <div className="max-w-[1400px] mx-auto px-6 py-10">
        {stats.length > 0 ? (
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-slate-600">{stat.label}</dt>
                <dd className="font-heading text-3xl md:text-4xl font-bold text-slate-900">{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <Placeholder>
            tapasztalat számokban (pl. működési évek, elvégzett munkák száma). Kitöltés: <code>src/lib/company.ts</code> → <code>stats</code>
          </Placeholder>
        )}
      </div>
    </section>
  );
}

// Referenciamunkák
export function ProjectsSection() {
  const { projects } = COMPANY;
  if (projects.length === 0 && !SHOW_PLACEHOLDERS) return null;

  return (
    <Section id="munkaink" title="Elvégzett munkáink">
      {projects.length > 0 ? (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <li key={project.title} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {project.image && (
                <div className="relative aspect-[4/3] bg-slate-100">
                  <Image
                    src={project.image.src}
                    alt={project.image.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-brand">{project.category}</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">{project.title}</h3>
                <p className="mt-2 text-slate-600 leading-relaxed">{project.description}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Placeholder>
          referenciamunkák képpel, szakággal és rövid leírással. Kitöltés: <code>src/lib/company.ts</code> → <code>projects</code>
        </Placeholder>
      )}
    </Section>
  );
}

// Képesítések, tanúsítványok
export function CertificatesSection() {
  const { certificates } = COMPANY;
  if (certificates.length === 0 && !SHOW_PLACEHOLDERS) return null;

  return (
    <Section id="tanusitvanyok" title="Képesítések és tanúsítványok">
      {certificates.length > 0 ? (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {certificates.map((certificate) => (
            <li key={certificate.name} className="flex items-start gap-3 bg-white rounded-xl border border-slate-200 p-4">
              <BadgeCheck size={24} className="flex-shrink-0 text-brand" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-900">{certificate.name}</p>
                {certificate.issuer && <p className="text-sm text-slate-600">{certificate.issuer}</p>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Placeholder>
          szakmai képesítések, engedélyek, tanúsítványok (és a kiállítójuk). Kitöltés: <code>src/lib/company.ts</code> → <code>certificates</code>
        </Placeholder>
      )}
    </Section>
  );
}

type ContactItem = {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
};

// Elérhetőség + záró felhívás
export function ContactFooter() {
  const { contact } = COMPANY;

  const items = [
    contact.phone && { icon: Phone, label: 'Telefon', value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}` },
    contact.email && { icon: Mail, label: 'E-mail', value: contact.email, href: `mailto:${contact.email}` },
    contact.serviceArea && { icon: MapPin, label: 'Szolgáltatási terület', value: contact.serviceArea },
    contact.address && { icon: Building2, label: 'Cím', value: contact.address },
    contact.availability && { icon: Clock, label: 'Elérhetőség ideje', value: contact.availability },
  ].filter((item): item is ContactItem => typeof item === 'object');

  return (
    <footer id="elerhetoseg" aria-labelledby="elerhetoseg-cim" className="bg-slate-900 text-slate-300">
      <div className="max-w-[1400px] mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        <div>
          <h2 id="elerhetoseg-cim" className="text-2xl md:text-3xl font-bold text-white">Elérhetőség</h2>

          {items.length > 0 ? (
            <ul className="mt-8 space-y-4">
              {items.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-3">
                  <Icon size={22} className="flex-shrink-0 mt-0.5 text-orange-400" aria-hidden="true" />
                  <div>
                    <p className="text-sm text-slate-400">{label}</p>
                    {href ? (
                      <a href={href} className="text-lg font-semibold text-white underline-offset-4 hover:underline">{value}</a>
                    ) : (
                      <p className="text-lg font-semibold text-white">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : SHOW_PLACEHOLDERS ? (
            <div className="mt-8">
              <Placeholder dark>
                telefon, e-mail, szolgáltatási terület, cím, elérhetőség ideje. Kitöltés: <code>src/lib/company.ts</code> → <code>contact</code>
              </Placeholder>
            </div>
          ) : null}
        </div>

        <div className="rounded-xl bg-slate-800 border border-slate-700 p-8">
          <h3 className="text-xl font-semibold text-white">Mennyibe kerülne a munka?</h3>
          <p className="mt-2 text-slate-300 leading-relaxed">
            Válaszd ki a szükséges munkákat az árkalkulátorban, vagy küldj általános hibabejelentést.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <Link
              href="/felmeres"
              className="inline-flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-3.5 font-bold text-white bg-brand hover:bg-brand-hover rounded-xl transition-colors"
            >
              <Calculator size={20} aria-hidden="true" />
              Árkalkulátor indítása
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/felmeres?mod=hiba"
              className="inline-flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-3.5 font-bold text-white border-2 border-slate-600 hover:border-slate-500 hover:bg-slate-700 rounded-xl transition-colors"
            >
              <MessageSquare size={20} aria-hidden="true" />
              Hiba bejelentése
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <p className="max-w-[1400px] mx-auto px-6 py-6 text-sm text-slate-400">© {COMPANY.name}</p>
      </div>
    </footer>
  );
}
