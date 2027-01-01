/**
 * Warteplätze der Begleiter beim Lebendschach (Wunsch des Autors, 28.12.2026: „Beim Lebendschach
 * sollten Juno und Mama an der Seite warten“). Bisher folgten sie dem Helden auf das Rasenbrett und
 * standen zwischen den Figuren, oft auf dem Feld, auf das er als Nächstes sollte.
 *
 * Regel: ein freies Feld links oder rechts neben dem Brett, so nah wie möglich; nicht in einer Reihe,
 * durch die ein Geschlagener vom Brett geht; nicht direkt über, unter oder auf einer anderen Figur;
 * nicht vor oder hinter einem Möbel (Fahne). Gibt es kein solches Feld, zählt nur „frei“.
 * Rolle im Gesamtbild: reine Regeln ohne Phaser; oberwelt/lebendschachbegleiter.ts führt sie hin.
 * Abhängigkeiten: regeln/lebendschach.ts.
 * Beispiel: Lichtung (Brett 9 bis 16), geschlagen wird auf h7 und f6 → rechts sind die Reihen 89 und
 * 90 Laufweg; Juno wartet auf (17, 91).
 */
import {
  feldAufKarte,
  quadratAuf,
  type Ablauf,
  type Auffuehrung,
  type Kartenfeld,
} from "./lebendschach";

/** So weit neben dem Brett darf ein Begleiter warten (Felder). */
export const WARTE_ABSTAND = 2;
/** So viel weiter (Felder) darf ein Platz sein, bevor die zweite Spalte besser ist als die erste. */
const SPALTE_WIEGT = 0.5;

type Brett = Pick<Auffuehrung, "a1" | "h8">;
type Seite = "links" | "rechts";

/** Linke und rechte Randspalte des Bretts. */
function spalten(a: Brett): { readonly links: number; readonly rechts: number } {
  return { links: Math.min(a.a1.x, a.h8.x), rechts: Math.max(a.a1.x, a.h8.x) };
}

/**
 * Zu welcher Seite ein Geschlagener vom Brett geht: zum näheren Rand.
 * Beispiel: Lichtung, Dame auf h7 (Spalte 16) → „rechts“.
 */
export function abgangsseite(a: Brett, x: number): Seite {
  const { links, rechts } = spalten(a);
  return x - links < rechts - x ? "links" : "rechts";
}

/** Reihen je Seite, durch die Geschlagene gehen („rechts,89“). */
export function abgangsreihen(a: Brett, ablauf: Ablauf): ReadonlySet<string> {
  const reihen = new Set<string>();
  const lage = new Map(ablauf.aufstellung.map((f) => [f.id, f.quadrat]));
  for (const z of ablauf.zuege) {
    const quadrat = z.geschlagen === null ? undefined : lage.get(z.geschlagen);
    if (quadrat) {
      const feld = feldAufKarte(a, quadrat);
      reihen.add(`${abgangsseite(a, feld.x)},${feld.y}`);
    }
    lage.set(z.figur, z.nach);
    if (z.turm) lage.set(z.turm.figur, z.turm.nach);
  }
  return reihen;
}

/** Was die Wahl von der Karte wissen muss. */
export interface Warteumgebung {
  /** Begehbar und von niemandem besetzt. */
  readonly frei: (f: Kartenfeld) => boolean;
  /** Steht auf diesem Feld eine Figur (auch der Held)? */
  readonly besetzt: (f: Kartenfeld) => boolean;
  /** Überschnitte das Bild einer Figur auf diesem Feld ein stehendes Möbel? */
  readonly amMoebel: (f: Kartenfeld) => boolean;
}

/** Alle Felder neben dem Brett in seinen Reihen, außer den Laufwegen der Geschlagenen. */
function randfelder(a: Brett, ablauf: Ablauf): Kartenfeld[] {
  const { links, rechts } = spalten(a);
  const oben = Math.min(a.a1.y, a.h8.y);
  const unten = Math.max(a.a1.y, a.h8.y);
  const gesperrt = abgangsreihen(a, ablauf);
  const felder: Kartenfeld[] = [];
  for (let y = oben; y <= unten; y++)
    for (let n = 1; n <= WARTE_ABSTAND; n++) {
      if (!gesperrt.has(`rechts,${y}`)) felder.push({ x: rechts + n, y });
      if (!gesperrt.has(`links,${y}`)) felder.push({ x: links - n, y });
    }
  return felder;
}

/**
 * Ein Warteplatz je Begleiter. Eingaben: Brett, Ablauf, wo die Begleiter jetzt stehen, die Karte.
 * Ausgabe: je Begleiter ein Feld oder null (nichts frei: er bleibt, wo er ist). Zwei Begleiter stehen
 * nie auf einem Feld und nicht direkt übereinander.
 */
export function warteplaetze(
  a: Brett,
  ablauf: Ablauf,
  begleiter: readonly Kartenfeld[],
  karte: Warteumgebung,
): (Kartenfeld | null)[] {
  const vergeben: Kartenfeld[] = [];
  const steht = (f: Kartenfeld) =>
    karte.besetzt(f) || vergeben.some((v) => v.x === f.x && v.y === f.y);
  const schoen = (f: Kartenfeld) =>
    !steht({ x: f.x, y: f.y - 1 }) && !steht({ x: f.x, y: f.y + 1 }) && !karte.amMoebel(f);
  const { links, rechts } = spalten(a);
  const rand = randfelder(a, ablauf);
  return begleiter.map((von) => {
    const kosten = (f: Kartenfeld) =>
      Math.hypot(f.x - von.x, f.y - von.y) +
      SPALTE_WIEGT * (f.x > rechts ? f.x - rechts : links - f.x);
    const frei = rand.filter((f) => karte.frei(f) && !steht(f));
    const gute = frei.filter(schoen);
    const wahl = (gute.length > 0 ? gute : frei).sort((p, q) => kosten(p) - kosten(q))[0] ?? null;
    if (wahl) vergeben.push(wahl);
    return wahl;
  });
}

/** Blick vom Warteplatz zum Brett. Beispiel: rechts daneben → „links“. */
export function blickZumBrett(a: Brett, f: Kartenfeld): "links" | "rechts" {
  return f.x > spalten(a).rechts ? "links" : "rechts";
}

/** Liegt das Feld auf dem Brett oder höchstens `rand` Felder daneben? */
export function aufDemBrett(a: Brett, f: Kartenfeld, rand = 0): boolean {
  if (rand === 0) return quadratAuf(a, f) !== null;
  const { links, rechts } = spalten(a);
  const oben = Math.min(a.a1.y, a.h8.y) - rand;
  const unten = Math.max(a.a1.y, a.h8.y) + rand;
  return f.x >= links - rand && f.x <= rechts + rand && f.y >= oben && f.y <= unten;
}
