// Egyszerű, külső szolgáltatás nélküli szűrők a nyilvános űrlapokhoz.
// Nem véd célzott támadás ellen, a tömeges botokat viszont kifogja.

export type SubmitGuard = {
  // Rejtett csapdamező: ember nem látja, az automata kitölti
  trap?: string;
  // Az űrlap megnyitása óta eltelt idő a böngészőben mérve (így az eltérő órabeállítás nem számít)
  elapsedMs?: number;
};

// Ennél gyorsabban ember nem tölt ki egy űrlapot
const MIN_FILL_MS = 3000;

// Ugyanaz a telefonszám és leírás ezen belül ismétlésnek számít (dupla kattintás, újraküldés)
export const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

// Egy telefonszámról naponta ennyi igény jöhet
export const MAX_PER_PHONE_PER_DAY = 5;

export function looksAutomated(guard: SubmitGuard | undefined) {
  // Saját űrlapunk mindig küld kíséretet; ha nincs, a beküldés nem az oldalról jött
  if (!guard) return true;
  if (guard.trap && guard.trap.trim() !== '') return true;

  const elapsed = guard.elapsedMs;
  if (typeof elapsed !== 'number' || !Number.isFinite(elapsed)) return true;
  return elapsed < MIN_FILL_MS;
}
