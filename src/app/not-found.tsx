import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { buttonClasses } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Az oldal nem található',
};

// A gyökér layout alatt fut (a nyilvános keret nélkül), ezért a fejlécet és a láblécet itt adjuk hozzá
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="tartalom" className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
          {/* Semleges, de nagy szövegként is legalább 3:1 kontrasztú (slate-500 fehéren kb. 4,8:1) */}
          <p className="font-heading text-6xl font-extrabold text-slate-500">404</p>
          <h1 className="mt-2 text-4xl font-bold">Ez az oldal nem található</h1>
          <p className="mt-3 text-lg text-slate-700">
            Lehet, hogy elírták a címet, vagy az oldal már nem létezik. A főoldalról mindent elér.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className={buttonClasses({ size: 'lg' })}>Vissza a főoldalra</Link>
            <Link href="/felmeres" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>Árkalkulátor</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
