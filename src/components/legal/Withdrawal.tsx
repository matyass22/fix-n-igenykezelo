import { COMPANY } from '@/lib/company';

// Elállási tájékoztató és nyilatkozatminta a 45/2014. (II. 26.) Korm. rendelet 1. és 2. melléklete alapján,
// szolgáltatásra szabva (a termékvisszaküldésről szóló részek nélkül).
// Egy helyen van, mert a vásárlási feltételek oldal és a nyomtatott munkalap tájékoztató oldala is ezt mutatja.
// Címsort nem tartalmaz: azt a hívó adja a saját tipográfiájával

const { legalName, contact } = COMPANY;

// A címzett adatai egy sorban, üres mező nélkül
const recipient = [legalName, contact.address, contact.phone, contact.email].filter(Boolean).join(', ');

export function WithdrawalNotice() {
  return (
    <>
      <p>
        Ha Ön fogyasztó, és a szerződést a vállalkozó üzlethelyiségén kívül (például az Ön otthonában) kötöttük, 14 napon belül
        jogosult indokolás nélkül elállni a szerződéstől, illetve ha a munka már megkezdődött, felmondani azt. A határidő a
        szerződés megkötésének, azaz a munkalap aláírásának napjától számított 14 nap elteltével jár le.
      </p>
      <p>
        Ha élni kíván ezzel a jogával, egyértelmű nyilatkozatát juttassa el hozzánk (postán, e-mailben vagy személyesen) a
        következő címre: {recipient}. Ehhez felhasználhatja a nyilatkozatmintát is, de ez nem kötelező. Határidőben gyakorolja a
        jogát, ha a nyilatkozatot a határidő lejárta előtt elküldi.
      </p>
      <p>
        Elállás esetén haladéktalanul, de legkésőbb a nyilatkozat kézhezvételétől számított 14 napon belül visszatérítjük az Ön
        által kifizetett összeget, ugyanazzal a fizetési móddal, amellyel fizetett, hacsak Ön más módhoz kifejezetten hozzá nem
        járul. A visszatérítés Önnek többletköltséggel nem jár.
      </p>
      <p>
        Ha Ön kifejezetten kérte, hogy a munkát a 14 napos határidőn belül kezdjük meg, és ezt követően felmondja a szerződést,
        a felmondásról szóló értesítésig elvégzett munka arányos díját meg kell fizetnie.
      </p>
    </>
  );
}

export function WithdrawalExceptions() {
  return (
    <ul className="ml-5 list-disc space-y-1">
      <li>
        Nem illeti meg elállási vagy felmondási jog, ha a munkát teljesen elvégeztük, és azt az Ön kifejezett, előzetes
        beleegyezésével kezdtük meg, és Ön tudomásul vette, hogy a teljes elvégzés után ezt a jogát elveszíti.
      </li>
      <li>
        Nem illeti meg elállási vagy felmondási jog, ha Ön kifejezetten sürgős javítás vagy karbantartás elvégzésére kért minket.
        Ez nem vonatkozik azokra a további munkákra, amelyeket nem kért kifejezetten, és azokra az alkatrészekre, amelyek a
        javításhoz nem szükségesek.
      </li>
    </ul>
  );
}

// A kitöltendő sor: címke és utána egy vonal, amire kézzel lehet írni
function BlankLine({ label }: { label: string }) {
  return (
    <p className="flex items-end gap-2">
      <span>{label}</span>
      <span className="mb-1 min-w-12 flex-1 border-b border-slate-400" aria-hidden="true" />
    </p>
  );
}

export function WithdrawalFormTemplate() {
  return (
    <div className="space-y-2.5">
      <p className="italic">(Csak akkor töltse ki és juttassa vissza, ha el kíván állni a szerződéstől, vagy fel kívánja mondani azt.)</p>
      <p>
        <span className="font-semibold">Címzett:</span> {recipient}
      </p>
      <p>
        Alulírott kijelentem, hogy gyakorlom elállási/felmondási jogomat az alábbi szolgáltatás nyújtására irányuló szerződés
        tekintetében:
      </p>
      <BlankLine label="A munka megnevezése, munkalap száma:" />
      <BlankLine label="Szerződéskötés időpontja:" />
      <BlankLine label="A fogyasztó neve:" />
      <BlankLine label="A fogyasztó címe:" />
      <BlankLine label="A fogyasztó aláírása (csak papíron tett nyilatkozat esetén):" />
      <BlankLine label="Kelt:" />
    </div>
  );
}
