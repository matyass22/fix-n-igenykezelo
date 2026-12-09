import { ChevronRight } from 'lucide-react';
import { formatPrice } from '@/lib/constants';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';
import type { CartLine } from './requestForm';
import { PriceNotes } from './PriceNotes';

type ContinueProps = {
  total: number;
  error: string | null;
  onContinue: () => void;
};

// A kiválasztott munkák listája (kosár és áttekintés)
export function CartLines({ lines, className = '' }: { lines: CartLine[]; className?: string }) {
  return (
    <ul className={`divide-y divide-slate-100 ${className}`}>
      {lines.map(({ service, quantity }) => (
        <li key={service.id} className="flex justify-between gap-3 py-2.5 text-sm">
          <span className="text-slate-700">
            <span className="font-semibold tabular-nums text-ink">{quantity} ×</span> {service.name}
          </span>
          <span className="shrink-0 font-semibold tabular-nums text-ink">{formatPrice(service.price * quantity)}</span>
        </li>
      ))}
    </ul>
  );
}

export function CartTotal({ total, className = '' }: { total: number; className?: string }) {
  return (
    <div className={`border-t border-slate-200 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-ink">Becsült végösszeg</span>
        <span className="font-heading text-3xl font-bold tabular-nums text-ink">{formatPrice(total)}</span>
      </div>
      <p className="mt-1 text-sm text-slate-600">A végleges árat egyeztetés után rögzítjük.</p>
      <PriceNotes className="mt-3" />
    </div>
  );
}

// Asztali nézet: a munkalista mellett ragadó kosár
export function CartPanel({ lines, total, error, onContinue }: ContinueProps & { lines: CartLine[] }) {
  return (
    <Card className="p-5">
      <h2 className="font-sans text-lg font-semibold">Kiválasztott munkák</h2>

      {lines.length === 0 ? (
        <p className="mt-3 text-slate-600">Még nem választott munkát. Nyissa le a szakágat, és adja hozzá, amire szüksége van.</p>
      ) : (
        <CartLines lines={lines} className="mt-3 max-h-80 overflow-y-auto" />
      )}

      <CartTotal total={total} className="mt-4 pt-4" />

      {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}

      <button type="button" onClick={onContinue} className={buttonClasses({ size: 'lg', className: 'mt-4 w-full' })}>
        Tovább az adatokhoz
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </Card>
  );
}

// Mobil nézet: a képernyő alján rögzített sáv az összeggel és a továbblépéssel
export function MobileCartBar({ count, total, error, onContinue }: ContinueProps & { count: number }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_12px_rgb(15_36_71/0.08)] lg:hidden">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-600">{count} munka, becsült ár</p>
          <p className="font-heading text-2xl font-bold tabular-nums text-ink">{formatPrice(total)}</p>
        </div>
        <button type="button" onClick={onContinue} className={buttonClasses()}>
          Tovább
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
