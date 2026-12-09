// Betöltés közben az árlista vázát mutatjuk (cím, űrlap, szakágcsoportok), így nem ugrik az elrendezés
export default function CatalogLoading() {
  return (
    <div role="status" aria-label="Az árlista betöltése" className="motion-safe:animate-pulse">
      <div className="mb-8 space-y-3">
        <div className="h-10 w-40 rounded-lg bg-slate-200" />
        <div className="h-5 w-full max-w-xl rounded-lg bg-slate-200" />
      </div>
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="h-96 rounded-xl border border-slate-200 bg-white" />
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="h-9 w-28 rounded-lg bg-slate-200" />
            ))}
          </div>
          {[0, 1].map((index) => (
            <div key={index} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="h-6 w-48 rounded-md bg-slate-200" />
              <div className="mt-5 space-y-4">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="h-12 rounded-md bg-slate-100" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
