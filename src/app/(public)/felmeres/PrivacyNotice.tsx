import Link from 'next/link';

// Rövid tájékoztatás a beküldés helyén. A részletek a tájékoztató oldalon vannak
export function PrivacyNotice({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm text-slate-600 ${className}`}>
      Az adatait az ajánlatadáshoz és a munka egyeztetéséhez kezeljük. Részletek az{' '}
      <Link href="/adatkezeles" className="font-semibold text-brand hover:underline">adatkezelési tájékoztatóban</Link>.
    </p>
  );
}
