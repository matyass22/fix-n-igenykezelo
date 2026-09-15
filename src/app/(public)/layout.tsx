import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';

// A nyilvános oldalak közös kerete: fejléc, tartalom, lábléc
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#tartalom"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-ink focus:shadow-card"
      >
        Ugrás a tartalomra
      </a>
      <SiteHeader />
      <main id="tartalom" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
