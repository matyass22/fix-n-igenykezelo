import type { Metadata } from 'next';

// Az admin felület ne kerüljön keresőbe. A közös admin fejléc a következő fázisban kerül ide;
// a jogosultságot továbbra is minden oldal a requireAdmin()-nal ellenőrzi, a layout navigáláskor nem fut újra
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return children;
}
