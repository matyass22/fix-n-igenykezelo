import { COMPANY } from '@/lib/company';

// Kellékszavatossági és jótállási tájékoztató. Egy helyen van, mert a vásárlási feltételek oldal,
// a munkalap és a jótállási jegy tájékoztató oldalai is ugyanezt mutatják — így a három szöveg nem csúszhat szét.
// Címsort nem tartalmaz: azt a hívó adja a saját tipográfiájával.
//
// Hivatkozott jogszabályok:
// - Ptk. 6:158. § (hibás teljesítési vélelem), 6:159. § (kellékszavatossági jogok), 6:163. § (elévülés),
//   6:171–6:173. § (jótállás, mentesülés, a szavatossági jogok mellett)
// - 249/2004. (VIII. 27.) Korm. rendelet az egyes javító-karbantartó szolgáltatásokra vonatkozó kötelező jótállásról
//
// A rendelet díjküszöbét szándékosan nem írjuk ki összegszerűen: a vállalt jótállás a díjtól függetlenül jár,
// így a küszöb a fogyasztó szempontjából közömbös, egy elavult összeg viszont félrevezető lenne

const { legal } = COMPANY;

// Kellékszavatosság: mit kérhet a fogyasztó, meddig, és kit terhel a bizonyítás
export function ImpliedWarrantyNotice() {
  return (
    <>
      <p>
        Hibás teljesítés esetén Önt fogyasztóként kellékszavatossági jog illeti meg. Kérheti a hiba kijavítását – a munka
        jellegéből adódóan kicserélésnek nincs helye –, és ha a kijavítást nem vállaljuk, vagy nem végezzük el megfelelő
        határidőn belül, az Ön érdekeit kímélve, akkor arányos árleszállítást kérhet, a hibát a mi költségünkre maga
        kijavíthatja vagy mással kijavíttathatja, vagy elállhat a szerződéstől. Jelentéktelen hiba miatt elállásnak nincs helye.
      </p>
      <p>
        A teljesítéstől számított hat hónapon belül felismert hiba esetén vélelmezni kell, hogy a hiba már a teljesítés
        időpontjában megvolt, ezért ezen belül Önnek csak a hiba közlését kell igazolnia. Hat hónap után Önnek kell
        bizonyítania, hogy a hiba oka már a teljesítéskor fennállt.
      </p>
      <p>A kellékszavatossági igényt a teljesítéstől számított két éven belül érvényesítheti.</p>
    </>
  );
}

// A jótállás rövid összefoglalása a munkalapra és a vásárlási feltételekre.
// A részletes ismertetés a jótállási jegy tájékoztató oldalán van (GuaranteeDetails)
export function GuaranteeSummary() {
  return (
    <p>
      Az elvégzett munkára és az általunk beszerzett, beépített anyagra az átadás napjától{' '}
      {legal.warrantyMonths} hónap jótállást vállalunk, a munka díjától függetlenül. Ennek egy részét jogszabály írja elő: az
      egyes javító-karbantartó szolgáltatásokra a 249/2004. (VIII. 27.) Korm. rendelet állapít meg kötelező jótállást, amelynek
      hat hónapos határideje jogvesztő. Ahol a jogszabály nem ír elő kötelező jótállást, ott ugyanezt az időtartamot
      szerződéses jótállásként, önként vállaljuk. A munka átadásakor jótállási jegyet adunk át, amely a részleteket is
      tartalmazza. A jótállás nem érinti a jogszabályból eredő jogait: a kellékszavatossági jog a jótállás mellett is megilleti.
    </p>
  );
}

// A jótállás részletes ismertetése a jótállási jegy tájékoztató oldalára
export function GuaranteeDetails() {
  return (
    <>
      <p>
        A jótállás időtartama {legal.warrantyMonths} hónap, amely a munka átadásának (teljesítésének) napján kezdődik. A jótállás
        a munka díjától függetlenül jár, és kiterjed az elvégzett munkára, valamint az általunk beszerzett és beépített anyagra.
      </p>
      <p>
        A jótállás egy részét jogszabály írja elő: az egyes javító-karbantartó szolgáltatásokra a 249/2004. (VIII. 27.) Korm.
        rendelet állapít meg kötelező jótállást, amelynek hat hónapos határideje jogvesztő, vagyis elteltével a jótállásból
        eredő jogok már nem érvényesíthetők. Ahol a jogszabály nem ír elő kötelező jótállást, ott ugyanezt az időtartamot
        szerződéses jótállásként, önként vállaljuk.
      </p>
      <p>
        Hiba esetén elsősorban a hiba kijavítását kérheti, amelyet megfelelő határidőn belül, az Ön érdekeit kímélve, a saját
        költségünkre végzünk el. Ha a kijavítás nem lehetséges, vagy azt nem vállaljuk, illetve nem végezzük el határidőben, a
        díj arányos leszállítását kérheti, a hibát a mi költségünkre maga kijavíthatja vagy mással kijavíttathatja, vagy
        elállhat a szerződéstől. Jelentéktelen hiba miatt elállásnak nincs helye.
      </p>
      <p>
        A jótállás alól csak akkor mentesülünk, ha bizonyítjuk, hogy a hiba oka a teljesítés után keletkezett, például
        rendeltetésellenes használat, rongálás, más általi javítás vagy átalakítás miatt.
      </p>
    </>
  );
}

// A jótállási jegy átadása és a hiánya. A 249/2004. Korm. rendelet szerint a jegy átadásának elmaradása
// nem érinti a jótállási kötelezettség érvényességét
export function GuaranteeCardNote() {
  return (
    <p>
      A jótállási jegyet a munka átadásakor átadjuk Önnek. A jótállási jegy átadásának elmaradása nem érinti a jótállási
      kötelezettségünk érvényességét: a jótállási igény a szerződés megkötését bizonyító munkalappal vagy a számlával is
      érvényesíthető.
    </p>
  );
}
