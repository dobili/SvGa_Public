/**
 * Wie weit der Held jemanden anspricht, und von welchen Feldern aus.
 *
 * Rolle im Gesamtbild: Maße für ausloeserebene.ts (triffAusloeser) und dieselbe Regel rückwärts für die
 * Prüfungen der Erreichbarkeit (uebergangslauf.test.ts, zielpfeil.test.ts). Ausgelagert aus
 * ausloeserebene.ts (Größengrenze, 1.1.2027).
 * Abhängigkeiten: ausloeserebene.ts (nur Typ).
 */
import type { Ausloeser } from "./ausloeserebene";

/** So viele Felder weit spricht der Held jemanden über eine Theke an. */
export const THEKENWEITE = 2;
/** So viele Felder weit Sitzende: Bank, Tisch (zwei Felder), Platz dahinter. */
export const TISCHWEITE = 4;

/** Versatz der Kachel vor dem Helden je Blickrichtung. */
export const KACHEL_VOR: Readonly<Record<string, { readonly x: number; readonly y: number }>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};

/**
 * Die Felder, von denen aus der Held ein Ziel anspricht oder ansieht: die vier Nachbarn (bei einem
 * Ding alle acht, seit dem Umkreis vom 10.12.2026), bei einer
 * Figur oder einem Statisten dazu die Felder zwei weiter, wenn dazwischen gesperrt ist (über die
 * Theke, wie triffAusloeser). Warum: Prüfungen der Erreichbarkeit (uebergangslauf.test.ts) sollen
 * dieselbe Regel nutzen wie das Spiel. Beispiel: Okoro (16, 6), Theke (16, 7) → auch (16, 8).
 * Sitzende erreicht er bis TISCHWEITE Felder über gesperrte Felder (ueberDenTisch).
 */
export function ansprechfelder(
  ziel: Pick<Ausloeser, "x" | "y" | "typ" | "sitzt">,
  frei: (x: number, y: number) => boolean,
): { readonly x: number; readonly y: number }[] {
  const richtungen = Object.values(KACHEL_VOR);
  const nah = richtungen.map((r) => ({ x: ziel.x + r.x, y: ziel.y + r.y }));
  // Dinge auch schräg (Umkreis, dingInDerNaehe): von allen acht Nachbarfeldern.
  const schraeg = [-1, 1].flatMap((dx) =>
    [-1, 1].map((dy) => ({ x: ziel.x + dx, y: ziel.y + dy })),
  );
  if (ziel.typ === "ausloeser") return [...nah, ...schraeg];
  const weit = ziel.sitzt ? TISCHWEITE : THEKENWEITE;
  const fern = richtungen.flatMap((r) =>
    (ziel.sitzt ? [0, -1, 1] : [0]).flatMap((seite) => {
      const felder: { x: number; y: number }[] = [];
      const feld = (n: number) => ({
        x: ziel.x + n * r.x + seite * r.y,
        y: ziel.y + n * r.y + seite * r.x,
      });
      for (let n = 1; n < weit; n++) {
        const { x, y } = feld(n);
        const koerper = ziel.sitzt !== undefined && x === ziel.x && y === ziel.y - 1;
        if (frei(x, y) && !koerper) break;
        felder.push(feld(n + 1));
      }
      return felder;
    }),
  );
  return [...nah, ...fern];
}
