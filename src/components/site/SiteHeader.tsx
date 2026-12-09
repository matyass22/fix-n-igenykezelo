import Link from 'next/link';
import { Phone } from 'lucide-react';
import { COMPANY, phoneHref } from '@/lib/company';
import { buttonClasses } from '@/components/ui/button';
import { Wordmark } from '@/components/ui/Wordmark';
import { MobileMenu } from './MobileMenu';
import { NAV_LINKS } from './navLinks';

// Nyilvános fejléc: felirat, menü, és mindig elérhető telefonszám (mobilon ikon gomb)
export function SiteHeader() {
  const { phone } = COMPANY.contact;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="Fix-N Karbantartás, főoldal" className="shrink-0 rounded-sm">
          <Wordmark size="sm" />
        </Link>

        <nav aria-label="Főmenü" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-lg px-3 py-2 font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {phone && (
            <>
              <a href={phoneHref(phone)} className={buttonClasses({ variant: 'secondary', size: 'sm', display: 'hidden sm:inline-flex' })}>
                <Phone size={16} aria-hidden="true" />
                {phone}
              </a>
              <a
                href={phoneHref(phone)}
                aria-label={`Hívás: ${phone}`}
                className={buttonClasses({ variant: 'secondary', size: 'icon', display: 'inline-flex sm:hidden' })}
              >
                <Phone size={20} aria-hidden="true" />
              </a>
            </>
          )}
          <div className="md:hidden">
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
