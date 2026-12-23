/**
 * Feldbelegung: Zwei Figuren stehen nie auf einem Feld, und wer sich zu jemandem stellt, stellt sich
 * lieber daneben als direkt darüber oder darunter.
 *
 * Warum (Spieltest Akt 2 aus Kindersicht, 8.12.2026, Bündel D „Figuren auf einem Feld“): Priya
 * stellte sich bei Big Joe direkt unter ihn und deckte ihn zu, Mama trat an der Haltestelle in
 * Ironwood unter den Helden auf die Fahrbahn, Ambrose erschien unter Juno, Juno stand unter dem
 * Helden und verdeckte seine Beine. Figuren sind etwa zwei Kacheln hoch: Wer eine Kachel tiefer
 * steht, wird davor gezeichnet und verdeckt den Körper dessen, der darüber steht. Seitlich
 * nebeneinander sieht man beide ganz.
 * Rolle im Gesamtbild: reine Regeln ohne Phaser für oberwelt/fuehrungsschicht.ts (Zielfelder neben
 * einer Figur), oberwelt/feldfrei.ts (der Held tritt von einem besetzten Feld), regeln/begleiter.ts
 * (Ambrose) und regeln/gefolgeplatz.ts (Juno, Mama). Dieselbe Regel prüft die Pipeline
 * (pipeline/abenteuer/feldbelegung.py) in Szenen, Tagesabläufen und nach `#gehe`.
 * Abhängigkeiten: keine.
 */

/** Ein Feld der Karte in Kacheln. */
export interface Belegfeld {
  readonly x: number;
  readonly y: number;
}

/** Fragt, ob auf einem Feld jemand steht. */
export type Besetztfrage = (x: number, y: number) => boolean;

/**
 * Steht direkt über oder unter dem Feld jemand? Dann deckten sich die Bilder.
 * Beispiel: Big Joe auf (33, 6) → (33, 7) und (33, 5) ja, (32, 6) nein.
 */
export function senkrechtBesetzt(feld: Belegfeld, besetzt: Besetztfrage): boolean {
  return besetzt(feld.x, feld.y - 1) || besetzt(feld.x, feld.y + 1);
}

/**
 * Die Felder in ihrer Reihenfolge, aber die ohne Nachbarn darüber und darunter zuerst (stabil).
 * Beispiel: [unter Big Joe, links von ihm] → [links von ihm, unter Big Joe].
 */
export function seitlichZuerst<F extends Belegfeld>(
  felder: readonly F[],
  besetzt: Besetztfrage,
): F[] {
  const frei = felder.filter((f) => !senkrechtBesetzt(f, besetzt));
  return [...frei, ...felder.filter((f) => senkrechtBesetzt(f, besetzt))];
}

/**
 * Zielfelder neben einer Figur in drei Stufen: seitlich (niemand darüber oder darunter), dann
 * darüber, zuletzt darunter. Warum: Unter dem Helden deckt eine Figur ihn halb zu (Slick im
 * Wohnwagen, Probelauf Akt 2, 23.12.2026); darüber bleibt der Held ganz zu sehen.
 * Beispiel: Held auf (5, 4), Felder darunter, darüber, rechts → [[rechts], [darüber], [darunter]].
 */
export function stufenNeben<F extends Belegfeld>(
  felder: readonly F[],
  besetzt: Besetztfrage,
): [F[], F[], F[]] {
  const darunter = felder.filter((f) => besetzt(f.x, f.y - 1));
  const uebrig = felder.filter((f) => !darunter.includes(f));
  const darueber = uebrig.filter((f) => besetzt(f.x, f.y + 1));
  return [uebrig.filter((f) => !darueber.includes(f)), darueber, darunter];
}

/** Gerade Nachbarn und der zweite Ring, in dieser Reihenfolge (seitlich vor oben und unten). */
const UMGEBUNG: readonly Belegfeld[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: 1, y: -1 },
  { x: -1, y: -1 },
  { x: 2, y: 0 },
  { x: -2, y: 0 },
  { x: 0, y: 2 },
  { x: 0, y: -2 },
];

/**
 * Das nächste freie Feld bei `feld`, wenn `feld` selbst besetzt ist: zuerst die geraden Nachbarn,
 * dann schräg, dann zwei weit; seitlich vor oben und unten. Ist `feld` frei, `feld` selbst.
 * Eingaben: `frei` (begehbar und von niemandem besetzt). Ausgabe: das Feld, oder null.
 * Beispiel: `#stelle:mama>5,4`, auf (5, 4) steht Slick, (6, 4) ist frei → (6, 4).
 */
export function freiesFeldBei(
  feld: Belegfeld,
  frei: (x: number, y: number) => boolean,
  besetzt: Besetztfrage = () => false,
): Belegfeld | null {
  if (frei(feld.x, feld.y)) return feld;
  const kandidaten = UMGEBUNG.map((d) => ({ x: feld.x + d.x, y: feld.y + d.y })).filter((f) =>
    frei(f.x, f.y),
  );
  return seitlichZuerst(kandidaten, besetzt)[0] ?? null;
}
