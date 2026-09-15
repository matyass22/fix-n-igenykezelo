// Betöltés közben az igénybejelentő oldal vázát mutatjuk (cím, módváltó, űrlappanel)
export default function FelmeresLoading() {
  return (
    <div role="status" aria-label="Az árkalkulátor betöltése" className="mx-auto max-w-4xl animate-pulse px-4 py-12 sm:px-6">
      <div className="mx-auto mb-10 flex flex-col items-center gap-3">
        <div className="h-10 w-72 max-w-full rounded-lg bg-slate-200" />
        <div className="h-5 w-96 max-w-full rounded-lg bg-slate-200" />
      </div>
      <div className="mx-auto mb-8 h-14 w-full max-w-md rounded-xl bg-slate-200" />
      <div className="h-96 rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}
