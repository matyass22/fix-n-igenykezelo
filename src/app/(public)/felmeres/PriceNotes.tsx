import { COMPANY } from '@/lib/company';

// Az árra vonatkozó tények, amiket a becslés nem tartalmaz. A szöveg a company.ts-ből jön
export function PriceNotes({ className = '' }: { className?: string }) {
  const { vatNote, materialNote, travelNote, surchargeNote } = COMPANY.pricing;

  return (
    <ul className={`space-y-1 text-sm text-slate-600 ${className}`}>
      <li>{vatNote}</li>
      <li>{materialNote}</li>
      <li>{travelNote}</li>
      <li>{surchargeNote}</li>
    </ul>
  );
}
