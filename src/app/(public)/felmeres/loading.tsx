// Betöltés közben az igénybejelentő oldal vázát mutatjuk (cím, módváltó, munkalista és kosár)
export default function FelmeresLoading() {
  return (
    <div className="bg-slate-50">
      <div role="status" aria-label="Az árkalkulátor betöltése" className="mx-auto max-w-6xl animate-pulse px-4 py-10 sm:px-6 md:py-14">
        <div className="mb-8 space-y-3">
          <div className="h-11 w-72 max-w-full rounded-lg bg-slate-200" />
          <div className="h-6 w-96 max-w-full rounded-lg bg-slate-200" />
          <div className="h-12 w-80 max-w-full rounded-lg bg-slate-200" />
        </div>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="h-96 rounded-xl border border-slate-200 bg-white" />
          <div className="hidden h-64 rounded-xl border border-slate-200 bg-white lg:block" />
        </div>
      </div>
    </div>
  );
}
