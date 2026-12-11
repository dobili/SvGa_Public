/**
 * Ablenkung beim Gehen im Spieler-Durchlauf: Der Held läuft frei auf Pixeln, nicht auf
 * Kachelmitten (acht Richtungen seit 26.11.2026). Streift er mit dem Fuß ein Hindernis der
 * Nachbarreihe, das das Kachelwissen nicht kennt (feine Kollision: Geländerpfosten an der
 * Dachbodentreppe in Maple Falls), gleitet er seitlich ab und verlässt den geplanten Weg.
 *
 * Warum: Bisher hielt der Durchlauf jedes Verlassen des Wegs für einen Kartenwechsel und plante
 * dieselbe Strecke neu; nach der ersten Partie lief er so immer wieder von rechts gegen die
 * Dachbodentreppe und meldete „kein Ziel mehr“ (Durchlauf 1.12.2026).
 * Dazu der Einzelschritt durch Tippen (feinschritt), weil der Held nach dem Loslassen ausrollt.
 * Abhängigkeiten: eingabe.ts, lage.ts, oberwelt/uebergangslauf.ts (Kachelort).
 * Beispiel: Weg 7,8 → 2,8 nach links, Held auf 3,9: erst zurück in Reihe 8 bis zur Mitte, beim
 * zweiten Mal Kachel 3,8 sperren (dann über 2,9 hinauf).
 */
import type { Kachelort } from "../../src/abenteuer/oberwelt/uebergangslauf";
import { halteRichtung, lasseRichtung, type Lauf, type Richtung } from "./eingabe";
import { ausgerollt, feldAus, liesLage } from "./lage";

/** Versatz je Richtung (wie VERSATZ in laufen.ts). */
const SCHRITT: Readonly<Record<Richtung, Kachelort>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};
/** So lange geht der Held nach dem Zurücktreten noch weiter, um mitten in die Reihe zu kommen (ms). */
const MITTE_MS = 180;
/** So lange tritt er höchstens zurück, und so oft sieht er dabei nach der Kachel (ms). */
const ZURUECK_MS = 1500;
const TAKT_MS = 30;

/** Abstand zweier Kacheln in Schritten (ohne Schrägen). */
function abstand(a: Kachelort, b: Kachelort): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Der Held sollte geradeaus über `weg` laufen, steht aber auf `seitlich` daneben. Gesucht ist die
 * Kachel, die der nächste Plan meiden soll: die Kachel vor dem Hindernis, wenn sie ein Ziel ist
 * (sonst wäre das Ziel selbst gesperrt), sonst die Kachel des Hindernisses.
 * Ausgabe: „x,y“ oder null (nicht abgelenkt: kein Wegfeld neben `seitlich`).
 * Beispiel: Weg 7,8 → 2,8 nach links, Held auf 3,9, Ziel 2,8 → „3,8“.
 */
export function abgelenktVor(
  weg: readonly Kachelort[],
  seitlich: Kachelort | null,
  richtung: Richtung,
  ziele: readonly Kachelort[],
): string | null {
  if (!seitlich) return null;
  const gleich = (a: Kachelort, b: Kachelort) => a.x === b.x && a.y === b.y;
  if (weg.some((k) => gleich(k, seitlich))) return null;
  const von = weg.find((k) => abstand(k, seitlich) === 1);
  if (!von) return null;
  const vor = { x: von.x + SCHRITT[richtung].x, y: von.y + SCHRITT[richtung].y };
  const sperre = ziele.some((z) => gleich(z, vor)) ? von : vor;
  return `${sperre.x},${sperre.y}`;
}

/** Tritt von `seitlich` zurück auf `von` und geht noch ein Stück weiter bis zur Mitte der Reihe. */
async function trittZurueck(lauf: Lauf, seitlich: Kachelort, von: Kachelort): Promise<void> {
  const richtung = (Object.keys(SCHRITT) as Richtung[]).find(
    (r) => seitlich.x + SCHRITT[r].x === von.x && seitlich.y + SCHRITT[r].y === von.y,
  );
  if (!richtung || !(await halteRichtung(lauf, richtung))) return;
  for (let ms = 0; ms < ZURUECK_MS; ms += TAKT_MS) {
    if ((await liesLage(lauf.seite)).kachel === `${von.x},${von.y}`) break;
    await lauf.seite.waitForTimeout(TAKT_MS);
  }
  await lauf.seite.waitForTimeout(MITTE_MS);
  await lasseRichtung(lauf);
}

/**
 * Der Held hat den Weg verlassen. War es eine Ablenkung (dieselbe Szene, Held neben dem Weg),
 * tritt er beim ersten Mal je Wegfeld und Richtung zurück in die Reihe, beim zweiten Mal sperrt er
 * den Zugang in `gesperrt` (die gesperrten Kacheln des Gangs); dann plant der Gang neu.
 * Ausgabe: "karte", wenn die Karte wechselte oder ein Fenster aufging (der Gang endet), sonst
 * "weiter" (neu planen, auch wenn der Held nur über das Ziel hinausrollte).
 */
export async function abgelenkt(
  lauf: Lauf,
  gang: {
    readonly szene: string | undefined;
    readonly weg: readonly Kachelort[];
    readonly richtung: Richtung;
    readonly ziele: readonly Kachelort[];
  },
  gesperrt: Set<string>,
): Promise<"karte" | "weiter"> {
  const steht = await ausgerollt(lauf.seite, gang.szene);
  const seitlich = steht === null ? null : feldAus(steht);
  const sperre = abgelenktVor(gang.weg, seitlich, gang.richtung, gang.ziele);
  const von = seitlich ? gang.weg.find((k) => abstand(k, seitlich) === 1) : undefined;
  // Steuerkreuz weg oder neue Szene: Die Karte wechselt, der Gang soll neu planen lassen.
  if (!seitlich) return "karte";
  // Weiter weg vom Weg (über das Ziel hinausgerollt): von dort neu planen. Mit Protokollzeile:
  // Ohne sie stand der Held in Ironwood 2,5 Minuten „aufgehalten“ vor der Kantine, und kein
  // Eintrag zeigte, wohin er rollte (Spieler-Durchlauf S1, 11.12.2026).
  if (!sperre || !von) {
    lauf.messung.log(`vom Weg ab auf ${steht}, plane neu`);
    return "weiter";
  }
  // Seitlich auf ein Ziel geglitten (Treppe neben dem Weg): angekommen, der Gang prüft es.
  if (gang.ziele.some((z) => z.x === seitlich.x && z.y === seitlich.y)) return "weiter";
  // Das erste Mal je Wegfeld und Richtung steht als Merker mit in `gesperrt` (keine Kachel).
  const schluessel = `abgelenkt|${von.x},${von.y}|${gang.richtung}`;
  if (gesperrt.has(schluessel)) {
    gesperrt.add(sperre);
    lauf.messung.log(`abgelenkt auf ${steht}, sperre ${sperre}, plane um`);
    return "weiter";
  }
  gesperrt.add(schluessel);
  await trittZurueck(lauf, seitlich, von);
  lauf.messung.log(`abgelenkt auf ${steht}, zurück in die Reihe von ${von.x},${von.y}`);
  return "weiter";
}

/** So lange drückt der Held für einen einzelnen Schritt, so oft höchstens, so lange rollt er aus (ms). */
const TIPP_MS = 110;
const TIPPS = 4;
const AUSROLLEN_MS = 160;

/**
 * Ein einzelner Schritt auf die Nachbarkachel `ziel` durch kurzes Tippen statt gehaltenem Kreuz.
 * Warum: Der Held läuft frei auf Pixeln und rollt nach dem Loslassen weiter; ein gehaltener
 * Einzelschritt landete oft eine Kachel zu weit, und der nächste Plan schickte ihn zurück
 * (Ghost Town, Akt 4: achtmal zwischen 20,19 und 20,21, Durchlauf 1.12.2026).
 * Ausgabe wie ein gehaltenes Stück: "ziel", "steht" (nach TIPPS Versuchen nicht da), "fenster"
 * (Dialog oder Kartenwechsel), "abseits" (auf einer anderen Kachel).
 */
export async function feinschritt(
  lauf: Lauf,
  richtung: Richtung,
  ziel: Kachelort,
): Promise<"ziel" | "steht" | "fenster" | "abseits"> {
  const start = (await liesLage(lauf.seite)).kachel;
  for (let i = 0; i < TIPPS; i++) {
    if (!(await halteRichtung(lauf, richtung))) return "fenster";
    await lauf.seite.waitForTimeout(TIPP_MS);
    await lasseRichtung(lauf);
    lauf.messung.jetzt.laufMs += TIPP_MS;
    await lauf.seite.waitForTimeout(AUSROLLEN_MS);
    const lage = await liesLage(lauf.seite);
    if (lage.dialog || !lage.kreuz) return "fenster";
    if (lage.kachel === `${ziel.x},${ziel.y}`) return "ziel";
    if (lage.kachel !== start) return "abseits";
  }
  return "steht";
}
