import type { LucideIcon } from 'lucide-react';

// Üres lista helyén: ikon, cím és rövid útmutatás
export function EmptyState({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
        <Icon size={24} aria-hidden="true" />
      </span>
      <p className="text-lg font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-md text-slate-600">{text}</p>
    </div>
  );
}
