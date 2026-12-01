/**
 * Wegsuche des Spieler-Durchlaufs über die Kacheln einer Karte: kürzester Weg in drei Stufen und die
 * Kacheln, in die der Held trotz freier Kartendaten nicht hineinkam.
 *
 * Warum: Aus laufen.ts herausgelöst, damit beide Dateien unter 400 Zeilen bleiben (Regel 4).
 * Abhängigkeiten: welt.ts (Kartenwissen), oberwelt/uebergangslauf.ts (kürzester Weg).
 * Beispiel: sucheWeg(wissen, { x: 7, y: 8 }, [{ x: 2, y: 8 }], new Set()) → Kacheln von 7,8 bis 2,8.
 */
import { kuerzesterWeg, type Kachelort } from "../../src/abenteuer/oberwelt/uebergangslauf";
import type { Kartenwissen } from "./welt";

/**
 * Kacheln je Kartendatei, in die der Held trotz freier Kartendaten nicht hineinkam (Kollision fein);
 * für den Rest des Laufs einen Umweg wert. Felder von Statisten und Tieren zählen nicht dazu.
 */
export const harteKacheln = new Map<string, Set<string>>();

/**
 * Sucht den Weg in drei Stufen: nur ganz freie Kacheln ohne Übergangsfelder und harte Kacheln;
 * dann mit Kollision fein; zuletzt auch über Übergangsfelder (manche Wege nur über eine Schwelle).
 */
export function sucheWeg(
  wissen: Kartenwissen,
  hier: Kachelort,
  ziele: readonly Kachelort[],
  gesperrt: ReadonlySet<string>,
): Kachelort[] | null {
  const hart = harteKacheln.get(wissen.datei) ?? new Set<string>();
  const offen = (x: number, y: number) => !gesperrt.has(`${x},${y}`);
  const ohneTuer = (x: number, y: number) => !wissen.uebergangsfelder.has(`${x},${y}`);
  const stufen: ((x: number, y: number) => boolean)[] = [
    (x, y) => wissen.freiStreng(x, y) && offen(x, y) && ohneTuer(x, y) && !hart.has(`${x},${y}`),
    (x, y) => wissen.frei(x, y) && offen(x, y) && ohneTuer(x, y),
    (x, y) => wissen.frei(x, y) && offen(x, y),
  ];
  // Zielfelder zählen in jeder Stufe als frei (ein Übergang ist selbst ein Übergangsfeld); sonst
  // fände erst die letzte Stufe den Weg zur Tür und liefe dabei quer über fremde Türschwellen.
  const zielfelder = new Set(ziele.map((z) => `${z.x},${z.y}`));
  for (const stufe of stufen) {
    const frei = (x: number, y: number) =>
      (zielfelder.has(`${x},${y}`) && offen(x, y)) || stufe(x, y);
    const weg = kuerzesterWeg(frei, hier, ziele);
    if (weg) return weg;
  }
  return null;
}
