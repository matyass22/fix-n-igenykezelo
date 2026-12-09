import { ChevronDown } from 'lucide-react';
import type { CategoryContent } from '@/lib/categories';
import { CATEGORY_ICONS } from './categoryIcons';

// A főoldali szakáglista. A tartalmat (név, leírás, munkák, sorrend) az admin szerkeszti a Szakágak oldalon.
// Natív lenyitható sorok: JavaScript nélkül működik, billentyűzettel és képernyőolvasóval is.
// Két független oszlop, nem közös rács: rácsban a lenyitott elem az egész sort megnyújtaná,
// és a szomszéd oszlop elemei is lejjebb ugranának. Mobilon a két oszlop egymás alá kerül, így a sorrend megmarad
export function ServiceList({ trades }: { trades: CategoryContent[] }) {
  const half = Math.ceil(trades.length / 2);
  const columns = [trades.slice(0, half), trades.slice(half)];

  return (
    <div className="grid items-start gap-x-10 md:grid-cols-2">
      {columns.map((column, columnIndex) => (
        <ul key={columnIndex} className="flex flex-col">
          {column.map(({ category, name, description, jobs }) => {
            const Icon = CATEGORY_ICONS[category];
            const heading = (
              <>
                {/* Semleges ikon: a márkakék csak műveletre, linkre és kiválasztott állapotra jár */}
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-ink">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold leading-snug text-ink">{name}</span>
                  <span className="block text-sm text-slate-600">
                    {description ?? `${jobs.length} munkatípus`}
                  </span>
                </span>
              </>
            );

            return (
              <li key={category} className="border-b border-slate-200">
                {jobs.length > 0 ? (
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-4 rounded-lg py-4 [&::-webkit-details-marker]:hidden">
                      {heading}
                      <ChevronDown size={20} className="shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <ul className="mb-5 ml-15 list-disc space-y-1.5 text-slate-700 marker:text-slate-400">
                      {jobs.map((job) => (
                        <li key={job} className="leading-relaxed">{job}</li>
                      ))}
                    </ul>
                  </details>
                ) : (
                  // Munkalista nélkül nincs mit lenyitni
                  <div className="flex items-center gap-4 py-4">{heading}</div>
                )}
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
