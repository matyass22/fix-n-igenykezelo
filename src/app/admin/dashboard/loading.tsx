// Betöltés közben a pult vázát mutatjuk (cím, fülek, jegykártyák), így nem ugrik az elrendezés
export default function DashboardLoading() {
  return (
    <div role="status" aria-label="A diszpécser pult betöltése" className="motion-safe:animate-pulse">
      <div className="mb-8 space-y-3">
        <div className="h-10 w-64 rounded-lg bg-slate-200" />
        <div className="h-5 w-80 max-w-full rounded-lg bg-slate-200" />
      </div>
      <div className="mb-6 flex gap-6 border-b border-slate-200 pb-3">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-6 w-24 rounded-md bg-slate-200" />
        ))}
      </div>
      <div className="space-y-4">
        {[0, 1, 2].map((index) => (
          <div key={index} className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="h-5 w-40 rounded-md bg-slate-200" />
            <div className="mt-3 h-6 w-56 rounded-md bg-slate-200" />
            <div className="mt-2 h-4 w-72 max-w-full rounded-md bg-slate-100" />
            <div className="mt-6 h-16 rounded-lg bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
