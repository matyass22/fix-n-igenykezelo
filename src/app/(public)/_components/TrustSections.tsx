import Image from 'next/image';
import { BadgeCheck } from 'lucide-react';
import { COMPANY } from '@/lib/company';

// A főoldal bizalmi blokkjai (számok, munkák, tanúsítványok). Csak valós adat kerülhet beléjük.
// Élesben (Production) az üres blokkok rejtve maradnak; helyben és a dev előnézeten helyőrző mutatja a helyüket
const SHOW_PLACEHOLDERS = process.env.VERCEL_ENV !== 'production';

function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-slate-300 p-6 text-sm text-slate-600">
      <span className="font-bold">Helyőrző: </span>
      {children}
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  const headingId = `${id}-cim`;

  return (
    <section id={id} aria-labelledby={headingId} className="border-t border-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <h2 id={headingId} className="text-4xl font-bold">{title}</h2>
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
    <section aria-label="Tapasztalat számokban" className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {stats.length > 0 ? (
          <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-slate-600">{stat.label}</dt>
                <dd className="font-heading text-4xl font-bold tabular-nums text-ink">{stat.value}</dd>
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
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project.title} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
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
              {/* A szakág a cím alatt, semleges színnel: címke a cím fölé nem kerül */}
              <div className="p-5">
                <h3 className="text-lg font-semibold">{project.title}</h3>
                <p className="mt-0.5 text-sm text-slate-600">{project.category}</p>
                <p className="mt-2 leading-relaxed text-slate-600">{project.description}</p>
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
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((certificate) => (
            <li key={certificate.name} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <BadgeCheck size={24} className="shrink-0 text-slate-600" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">{certificate.name}</p>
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
