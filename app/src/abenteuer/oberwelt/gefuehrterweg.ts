/**
 * Geführte Wege (Wunsch des Autors, 20.11.2026): Figuren, auch der Held, gehen einen Weg, den der
 * Dialog vorgibt, ohne dass der Spieler eingreift. Aus Ink gesteuert:
 *
 * - `#gehe:held>ambrose`: Der Held geht neben Ambrose und schaut ihn an.
 * - `#gehe:mutterAussen>haustuer`: Mama geht zum Auslöser „haustuer“ der Karte.
 * - `#gehe:held>3,21`: zu einem Feld (Kachelkoordinaten).
 * - Mehrere Wege in einer Zeile laufen zugleich; die Zeile wartet, bis alle angekommen sind.
 * - `#stelle:held>13,8>liegt`: sofort dorthin, liegend (etwa im Bett); `>steht` hebt das auf.
 *
 * Warum `>` und nicht `->`: Ink liest `->` auch in einem Tag als Sprung; die Übersetzung scheitert.
 * Rolle im Gesamtbild: reine Funktionen ohne Phaser für fuehrungsschicht.ts (Szene) und
 * useBuehne.ts (Dialog). Der Weg folgt den Kacheln (vier Richtungen, kürzester Weg), wie Statisten
 * und Tiere (belebungsbewegung.ts); Wände und Möbel kommen aus der Sperrkarte der Szene.
 * Abhängigkeiten: ruhigerweg.ts, standlage.ts (nur der Typ der Abfrage mit Schritten).
 */
import { ruhigerWeg } from "./ruhigerweg";
import type { Begehbar } from "./standlage";

/** Ein Feld in Kachelkoordinaten. */
export interface Feld {
  readonly x: number;
  readonly y: number;
}

/** Blickrichtung wie in der Szene. */
export type Blick = "oben" | "unten" | "links" | "rechts";

/**
 * Wohin: ein Feld (mit dem Blick dort, etwa zur Figur, vor die sich der Held stellt) oder ein Name
 * (Figur oder Auslöser der Karte).
 */
export type Wegziel = { readonly feld: Feld; readonly blick?: Blick } | { readonly name: string };

/** Ein Weg aus einem `#gehe`-Tag. */
export interface Wegauftrag {
  readonly wer: string;
  readonly ziel: Wegziel;
  /** `#gehe:wer>ziel>rennt`: schneller, mit der Rennanimation (21.11.2026). */
  readonly rennt?: boolean;
  /**
   * `#gehe:wer>ziel>rennt>nebenbei` (28.11.2026): Der Dialog wartet nicht auf diesen Weg (Tessa
   * läuft nach dem Gespräch weiter zum Kartenrand, während der Held schon wieder geht).
   */
  readonly nebenbei?: boolean;
}

/** Ein Versetzen aus einem `#stelle`-Tag. */
export interface Stellauftrag {
  readonly wer: string;
  readonly feld: Feld;
  readonly liegt: boolean;
  /**
   * `#stelle:held>13,8>sitzt:links` (Spieltest S5, 9.12.2026): sitzend, mit Blick; auf dem
   * Sitzmöbel des Felds, ohne Möbel am Boden (Gehsteigkante). `>sitzt` allein: Blick nach unten.
   */
  readonly sitzt?: Blick;
}

/** Trenner zwischen Figur, Ziel und Haltung im Tag. */
const PFEIL = ">";
/** Trenner zwischen mehreren Wegen einer Zeile (tagsAus fügt doppelte `gehe` so zusammen). */
export const WEGTRENNER = ";";
const FELD = /^(\d+),(\d+)$/;
/** Höchstens so viele Felder besucht die Wegsuche (eine große Außenkarte hat gut 3000). */
const SUCHGRENZE = 8192;

/** Die vier Nachbarn in fester Reihenfolge (waagerecht zuerst, wie die Laufwege). */
const NACHBARN: readonly { readonly d: Feld; readonly blick: Blick }[] = [
  { d: { x: 1, y: 0 }, blick: "rechts" },
  { d: { x: -1, y: 0 }, blick: "links" },
  { d: { x: 0, y: 1 }, blick: "unten" },
  { d: { x: 0, y: -1 }, blick: "oben" },
];

/** Weitere Teile eines `#gehe`: Die Figur rennt; der Dialog wartet nicht auf den Weg. */
const RENNT = "rennt";
const NEBENBEI = "nebenbei";
/** Haltung „sitzt“ im `#stelle`-Tag und die erlaubten Blicke danach. */
const SITZT = "sitzt";
const BLICKE: readonly Blick[] = ["oben", "unten", "links", "rechts"];

/** Liest „3,21“ als Feld, sonst null. */
function feldAus(text: string): Feld | null {
  const treffer = FELD.exec(text.trim());
  return treffer ? { x: Number(treffer[1]), y: Number(treffer[2]) } : null;
}

/**
 * Die Wege eines `#gehe`-Werts. Beispiel: „held>ambrose;mutter>3,21“ → zwei Aufträge;
 * „juno>held>rennt“ → Juno rennt zum Helden.
 * Sonderfall: Teile ohne `>` oder ohne Ziel werden übergangen.
 */
export function wegauftraege(wert: string | undefined): Wegauftrag[] {
  if (!wert) return [];
  return wert.split(WEGTRENNER).flatMap((teil) => {
    const [wer, ziel, ...zusatz] = teil.split(PFEIL).map((s) => s.trim());
    if (!wer || !ziel) return [];
    const feld = feldAus(ziel);
    const rennt = zusatz.includes(RENNT) ? { rennt: true } : {};
    const nebenbei = zusatz.includes(NEBENBEI) ? { nebenbei: true } : {};
    return [{ wer, ziel: feld ? { feld } : { name: ziel }, ...rennt, ...nebenbei }];
  });
}

/** Der Auftrag eines `#stelle`-Werts („held>13,8>liegt“, „lily>4,6>sitzt:links“), oder null. */
export function stellauftrag(wert: string | undefined): Stellauftrag | null {
  if (!wert) return null;
  const [wer, ziel, haltung] = wert.split(PFEIL).map((s) => s.trim());
  const feld = feldAus(ziel ?? "");
  if (!wer || !feld) return null;
  const [art, blick] = (haltung ?? "").split(":");
  if (art !== SITZT) return { wer, feld, liegt: haltung === "liegt" };
  return { wer, feld, liegt: false, sitzt: BLICKE.find((b) => b === blick) ?? "unten" };
}

/**
 * Kürzester Weg in vier Richtungen vom Start zu einem der Ziele, unter gleich langen der mit den
 * wenigsten Richtungswechseln (ruhigerweg.ts, seit 7.12.2026: keine Treppen, kein Drehen auf jedem
 * Feld). Ausgabe: die Felder nach dem Start bis zum erreichten Ziel; [] wenn der Start schon ein
 * Ziel ist; null ohne Weg.
 * Der Start selbst darf gesperrt sein (der Held steht im Bett); die Ziele müssen frei sein.
 * Hängt an `frei` eine Schrittabfrage (standlage.ts), gilt sie zwischen Nachbarfeldern: Über ein
 * Steggeländer führt kein Weg, auch wenn Wiese und Deck beide frei sind. Vom gesperrten Start
 * (Bett) gilt sie nicht: Dort gibt es keine Standlage, also auch keinen Schritt hinaus.
 */
export function wegZu(
  start: Feld,
  ziele: readonly Feld[],
  frei: Begehbar,
  grenze = SUCHGRENZE,
): Feld[] | null {
  return ruhigerWeg(start, ziele, frei, grenze);
}

/**
 * Felder, auf denen ein Weg zu `ziel` enden darf: neben einer Figur (sie steht selbst im Weg) die
 * freien Nachbarn; sonst das Feld selbst, wenn es frei ist, und andernfalls seine Nachbarn.
 */
export function endfelder(
  ziel: Feld,
  nebenan: boolean,
  frei: (x: number, y: number) => boolean,
): Feld[] {
  if (!nebenan && frei(ziel.x, ziel.y)) return [ziel];
  return NACHBARN.map(({ d }) => ({ x: ziel.x + d.x, y: ziel.y + d.y })).filter((f) =>
    frei(f.x, f.y),
  );
}

/** So viele Schritte länger darf der Weg neben die Figur sein, bevor über die Theke gilt. */
const THEKENUMWEG = 3;

/**
 * Über eine Theke ansprechen (Spieltest 8.12.2026: Okoro im Antiquariat, Darlene in der Raststätte,
 * Ticketschalter): Steht zwischen dem Gehenden und der Figur ein gesperrtes Feld (Theke, Tresen,
 * Schalter), endet der Weg zwei Felder vor der Figur in gerader Linie, statt um die Theke herum
 * auf die Verkäuferseite zu führen. Begleiter folgen dem Helden und bleiben so davor.
 * Eingaben: Startfeld, Feld der Figur, ihre freien Nachbarfelder, Begehbarkeit.
 * Ausgabe: das Feld vor der Theke, wenn der Weg dorthin um mehr als THEKENUMWEG Schritte kürzer
 * ist als der Weg neben die Figur (oder dieser fehlt); sonst die Nachbarfelder unverändert.
 * Beispiel: Theke auf (3, 2), Figur auf (3, 1), Held auf (3, 5) → [(3, 3)].
 */
export function ueberDieTheke(
  start: Feld,
  figur: Feld,
  nebenan: readonly Feld[],
  frei: Begehbar,
): Feld[] {
  const vorDerTheke = NACHBARN.flatMap(({ d }) => {
    const theke = { x: figur.x + d.x, y: figur.y + d.y };
    const davor = { x: figur.x + 2 * d.x, y: figur.y + 2 * d.y };
    return !frei(theke.x, theke.y) && frei(davor.x, davor.y) ? [davor] : [];
  });
  if (vorDerTheke.length === 0) return [...nebenan];
  const ueber = wegZu(start, vorDerTheke, frei);
  if (!ueber) return [...nebenan];
  const herum = wegZu(start, nebenan, frei);
  if (herum && herum.length <= ueber.length + THEKENUMWEG) return [...nebenan];
  return [ueber.at(-1) ?? start];
}

/** Blick von einem Feld auf ein anderes (waagerecht zuerst); gleiche Felder: null. */
export function blickZu(von: Feld, zu: Feld): Blick | null {
  const dx = zu.x - von.x;
  const dy = zu.y - von.y;
  if (dx === 0 && dy === 0) return null;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? "rechts" : "links";
  return dy > 0 ? "unten" : "oben";
}

/** So viele Schritte weit geht der Held höchstens zur Seite. */
const AUSWEICHEN_SCHRITTE = 5;

/**
 * Wohin der Held zur Seite geht, damit eine Figur an ihm vorbeikommt („Held macht Platz“, Befund
 * des Autors 7.12.2026, Spieltest P7: Im Clubraum kam Hale nicht aus der Ecke am Plakat, weil der
 * Held davor stand, und blieb stehen). Eingaben: Feld des Helden, Startfeld der Figur,
 * `freiMitHeld(h)`: begehbar für die Figur, wenn der Held auf `h` steht (null: nirgends; gilt auch
 * für den Helden selbst), `zieleBei(h, frei)`: ihre Zielfelder, wenn der Held auf `h` steht.
 * Ausgabe: der kürzeste Weg des Helden (höchstens AUSWEICHEN_SCHRITTE Felder, nicht über das Feld
 * der Figur) zu einem Feld, von dem aus die Figur ihr Ziel erreicht; sonst null.
 */
export function ausweichweg(
  held: Feld,
  start: Feld,
  freiMitHeld: (h: Feld | null) => Begehbar,
  zieleBei: (h: Feld, frei: Begehbar) => readonly Feld[],
): Feld[] | null {
  const ohneHeld = freiMitHeld(null);
  const frei = (x: number, y: number) => !(x === start.x && y === start.y) && ohneHeld(x, y);
  const begehbar: Begehbar = ohneHeld.schritt
    ? Object.assign(frei, { schritt: ohneHeld.schritt })
    : frei;
  const vorher = new Map<string, Feld[]>([[`${held.x},${held.y}`, []]]);
  let rand: Feld[] = [held];
  for (let schritt = 0; schritt < AUSWEICHEN_SCHRITTE; schritt++) {
    const neu: Feld[] = [];
    for (const f of rand) {
      for (const { d } of NACHBARN) {
        const n = { x: f.x + d.x, y: f.y + d.y };
        const k = `${n.x},${n.y}`;
        if (vorher.has(k) || !begehbar(n.x, n.y) || !(begehbar.schritt?.(f, n) ?? true)) continue;
        const weg = [...(vorher.get(`${f.x},${f.y}`) ?? []), n];
        vorher.set(k, weg);
        const mitHeld = freiMitHeld(n);
        if (wegZu(start, zieleBei(n, mitHeld), mitHeld)) return weg;
        neu.push(n);
      }
    }
    rand = neu;
  }
  return null;
}

/**
 * Freie Felder im Abstand zwei (Manhattan) um eine Figur: wohin sich jemand stellt, wenn neben ihr
 * kein Feld mehr frei oder erreichbar ist („stellt sich dazu“; Befund 7.12.2026, Spieltest P7: Im
 * Musikhaus kommen vier Musiker zum Helden, neben ihm sind nur drei Felder frei, Henri blieb in der
 * Tür stehen). Reihenfolge: gerade Richtungen zuerst, dann die schrägen Nachbarn.
 */
export function zweiterRing(ziel: Feld, frei: (x: number, y: number) => boolean): Feld[] {
  const versatz = [
    [2, 0],
    [-2, 0],
    [0, 2],
    [0, -2],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ] as const;
  return versatz
    .map(([dx, dy]) => ({ x: ziel.x + dx, y: ziel.y + dy }))
    .filter((f) => frei(f.x, f.y));
}
