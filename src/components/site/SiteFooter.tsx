import Link from 'next/link';
import { Building2, CalendarClock, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck, type LucideIcon } from 'lucide-react';
import { COMPANY, phoneHref } from '@/lib/company';
import { Wordmark } from '@/components/ui/Wordmark';
import { NAV_LINKS } from './navLinks';

type ContactItem = {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
};

// Nyilvános lábléc: a cég adatai a company.ts-ből. Üres adat nem jelenik meg.
// Az ikonok semlegesek: a márkakék a műveleteknek és a kiválasztott állapotnak jár
export function SiteFooter() {
  const { name, legalName, tagline, guarantee, contact } = COMPANY;

  const contactItems = [
    contact.phone && { icon: Phone, label: 'Telefon', value: contact.phone, href: phoneHref(contact.phone) },
    contact.email && { icon: Mail, label: 'E-mail', value: contact.email, href: `mailto:${contact.email}` },
    contact.serviceArea && { icon: MapPin, label: 'Szolgáltatási terület', value: contact.serviceArea },
    contact.address && { icon: Building2, label: 'Székhely', value: contact.address },
    contact.availability && { icon: Clock, label: 'Telefonos elérhetőség', value: contact.availability },
    contact.workAvailability && { icon: CalendarClock, label: 'Munkavégzés', value: contact.workAvailability },
    contact.facebook && { icon: MessageCircle, label: 'Facebook', value: 'Facebook oldal', href: contact.facebook },
  ].filter((item): item is ContactItem => typeof item === 'object');

  return (
    <footer id="kapcsolat" aria-labelledby="kapcsolat-cim" className="scroll-mt-20 bg-ink text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_1fr_0.8fr]">
        <div>
          <Wordmark tone="inverted" />
          <p className="mt-3">{tagline}</p>
          {guarantee && (
            <p className="mt-5 flex items-center gap-2 font-semibold text-white">
              <ShieldCheck size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
              {guarantee}
            </p>
          )}
        </div>

        <div>
          <h2 id="kapcsolat-cim" className="font-sans text-lg font-semibold text-white">Kapcsolat</h2>
          <ul className="mt-4 space-y-3">
            {contactItems.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex items-start gap-3">
                <Icon size={20} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span>
                  <span className="sr-only">{label}: </span>
                  {href ? (
                    <a href={href} className="font-semibold text-white hover:underline">{value}</a>
                  ) : (
                    <span className="text-white">{value}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-labelledby="lablec-menu-cim">
          <h2 id="lablec-menu-cim" className="font-sans text-lg font-semibold text-white">Oldalak</h2>
          <ul className="mt-4 space-y-2">
            {[...NAV_LINKS.filter((link) => link.href !== '#kapcsolat'), { href: '/vasarlasi-feltetelek', label: 'Vásárlási feltételek' }, { href: '/panaszkezeles', label: 'Panaszkezelés' }, { href: '/impresszum', label: 'Impresszum' }, { href: '/adatkezeles', label: 'Adatkezelési tájékoztató' }].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white hover:underline">{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-slate-400 sm:px-6">
          © {new Date().getFullYear()} {name} · {legalName}
        </p>
      </div>
    </footer>
  );
}
