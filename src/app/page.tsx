import Link from 'next/link';
import { Calculator, ArrowRight, MessageSquare } from 'lucide-react';
import ServiceAccordion from './_components/ServiceAccordion';
import { StatsSection, ProjectsSection, CertificatesSection, ContactFooter } from './_components/TrustSections';

// Felépítés: bemutatkozás + vállalt munkák → bizalmi blokkok (számok, munkák, tanúsítványok) → elérhetőség és felhívás
export default function HomePage() {
  return (
    <>
      <main className="flex-1">
        <div className="max-w-[1400px] w-full mx-auto px-6 py-12 md:py-20 grid grid-cols-1 xl:grid-cols-12 gap-10 xl:gap-16 items-start">

          {/* BAL OLDAL: Bemutatkozás */}
          <div className="xl:col-span-4 xl:sticky xl:top-24">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              Fix-N Karbantartás
            </h1>
            <p className="text-lg text-slate-600 mb-10 leading-relaxed">
              Professzionális kivitelezés és karbantartás több szakágban.
              Próbáld ki dinamikus szakértői rendszerünket: add meg a feladat részleteit,
              és azonnali becslést adunk a várható költségekre, illetve a munka időtartamára!
            </p>

            {/* Két egyenrangú belépési pont: aki tudja, mi kell, árat számol; aki nem, hibát jelent be */}
            <div className="flex flex-col sm:flex-row xl:flex-col gap-3">
              <Link
                href="/felmeres"
                className="inline-flex items-center justify-center gap-3 w-full sm:w-auto xl:w-full px-8 py-4 text-lg font-bold text-white bg-brand hover:bg-brand-hover rounded-xl transition-colors"
              >
                <Calculator size={24} aria-hidden="true" />
                Árkalkulátor indítása
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link
                href="/felmeres?mod=hiba"
                className="inline-flex items-center justify-center gap-3 w-full sm:w-auto xl:w-full px-8 py-4 text-lg font-bold text-slate-900 bg-white border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <MessageSquare size={24} aria-hidden="true" />
                Hiba bejelentése
              </Link>
            </div>
            <p className="mt-4 text-slate-600">
              Nem tudod pontosan, milyen munka kell? Írd le a problémát a hibabejelentésben, és felvesszük veled a kapcsolatot.
            </p>
          </div>

          {/* JOBB OLDAL: Kétoszlopos harmonika */}
          <div className="xl:col-span-8 flex flex-col gap-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Vállalt Munkáink</h2>
            <ServiceAccordion />
          </div>

        </div>

        <StatsSection />
        <ProjectsSection />
        <CertificatesSection />
      </main>

      <ContactFooter />
    </>
  );
}
