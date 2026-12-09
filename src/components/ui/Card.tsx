import type { HTMLAttributes } from 'react';

// Fehér panel vékony kerettel és a közös árnyékkal. Csak valódi csoportosításra; kártyába kártya nem kerül
export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`rounded-xl border border-slate-200 bg-white shadow-card ${className}`} />;
}
