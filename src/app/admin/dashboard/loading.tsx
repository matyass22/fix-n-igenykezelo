// Betöltés közben a pult vázát mutatjuk (cím, fülek, jegykártyák), így nem ugrik az elrendezés
export default function DashboardLoading() {
  return (
    <div role="status" aria-label="A diszpécser pult betöltése" className="animate-pulse">
      <div className="mb-8 space-y-3">
        <div className="h-9 w-64 rounded-lg bg-slate-200" />
        <div className="h-5 w-80 max-w-full rounded-lg bg-slate-200" />
      </div>
      <div className="mb-8 h-14 rounded-xl bg-slate-200" />
      <div className="grid gap-6">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-48 rounded-xl border border-slate-200 bg-white" />
        ))}
      </div>
    </div>
  );
}
