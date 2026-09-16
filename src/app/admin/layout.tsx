import type { Metadata } from 'next';
import Link from 'next/link';
import { Wordmark } from '@/components/ui/Wordmark';
import { AdminNav } from './AdminNav';
import LogoutButton from './LogoutButton';

// Az admin felület ne kerüljön keresőbe
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Közös admin keret. A jogosultságot továbbra is minden oldal és Server Action a requireAdmin()-nal
// ellenőrzi: a layout navigáláskor nem fut újra, ezért nem védelmi réteg. A fejléc nem mutat érzékeny adatot.
// Nyomtatáskor (munkalap) a fejléc, a háttér és a margók eltűnnek, csak a lap tartalma marad
export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <>
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6 md:h-16 md:flex-nowrap md:py-0">
          <Link href="/admin/dashboard" className="flex shrink-0 items-center gap-2 rounded-sm">
            <Wordmark size="sm" />
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-sm font-semibold text-slate-700">Admin</span>
          </Link>
          <AdminNav />
          <div className="ml-auto">
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="flex-1 bg-slate-50 print:bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 md:py-10 print:max-w-none print:p-0">{children}</div>
      </div>
    </>
  );
}
