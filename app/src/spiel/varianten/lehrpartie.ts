/**
 * Lehrpartie: Bei der ersten Begegnung mit einer Variante schont der Gegner den Leser, „weil du ja
 * noch lernen musst“ (Idee des Autors, 27.12.2026).
 *
 * Warum kein bloß schwacher Bot: Die unterste Stufe zieht fast nur zufällig
 * (variantenstaerke.ts). Das sieht sinnlos aus, nimmt aber trotzdem mal eine Dame und gewinnt
 * einzelne Partien. Der Lehrgegner sucht stattdessen Züge, mit denen die Stellung nach Plan zum Leser
 * kippt: am Anfang ausgeglichen und ohne grobe Einsteller, dann nachgiebiger, am Ende läuft er in
 * den Verlust. Große Fehler des Lesers straft er nicht, denn das führte vom Plan weg.
 * Es gilt für alle Varianten gleich, weil die Bewertung der Engine deren Regeln schon enthält
 * (im Räuberschach heißt „Leser im Vorteil“, dass er seine Figuren loswird).
 * Aus Ink gestartet mit `beginneLehrpartie` (abenteuer/regeln/lehrpartie.ts).
 * Abhängigkeiten: variantenstaerke.ts (inBauern), variantenengine.ts (Kandidaten der Engine).
 */
import type { Variantenkandidat } from "./variantenengine";
import { ALLE_ZUEGE, inBauern } from "./variantenstaerke";

/**
 * Suche des Lehrgegners. Tiefe 6, damit er erzwungene Schläge kommen sieht: Im Räuberschach gewann
 * er mit Tiefe 2 noch 12 von 48 Partien, mit Tiefe 6 noch 5 von 96
 * (docs/MESSUNG_VARIANTENBOTS.md).
 */
export const LEHRSUCHE = { tiefe: 6, breite: ALLE_ZUEGE } as const;

/** Werte darüber zählen gleich; auch ein Matt ist dann nur „ganz verloren“ oder „ganz gewonnen“. */
const KAPPE_BAUERN = 20;
/** Züge, die dem Plan bis auf so viel gleich nahe kommen, sind gleich gut (Abwechslung). */
const SPIELRAUM_BAUERN = 0.5;
/** Plan: [Halbzug, Wert in Bauern aus Sicht des Lehrgegners], dazwischen geradlinig. */
const PLAN: readonly (readonly [number, number])[] = [
  [0, 0],
  [8, 0],
  [30, -4],
  [60, -KAPPE_BAUERN],
];

/**
 * Der Wert (Bauern, Sicht des Lehrgegners), den der Plan nach so vielen Halbzügen vorsieht.
 * Beispiel: Halbzug 4 → 0 (ausgeglichen), 30 → −4, ab 60 → −20 (er lässt sich mattsetzen).
 */
export function lehrziel(halbzug: number): number {
  const oben = PLAN.findIndex(([h]) => h >= halbzug);
  if (oben < 0) return -KAPPE_BAUERN;
  const [hb, wb] = PLAN[oben] ?? [0, 0];
  const [ha, wa] = PLAN[Math.max(0, oben - 1)] ?? [0, 0];
  return hb === ha ? wb : wa + ((wb - wa) * (halbzug - ha)) / (hb - ha);
}

/**
 * Wählt den Zug, nach dem die Stellung dem Plan am nächsten kommt; unter fast gleich nahen zufällig.
 *
 * Eingaben: bewertete Züge der Engine, bisher gespielte Halbzüge, Zufall. Ausgabe: UCI oder null
 * ohne Kandidaten.
 * Beispiel: Halbzug 2, der Leser hat die Dame eingestellt → der Lehrgegner schlägt sie nicht.
 * Sonderfall: Hat er nur gewinnende Züge, nimmt er den, der am wenigsten gewinnt.
 */
export function waehleLehrzug(
  kandidaten: readonly Variantenkandidat[],
  halbzug: number,
  zufall: () => number,
): string | null {
  if (kandidaten.length === 0) return null;
  const ziel = lehrziel(halbzug);
  const abstaende = kandidaten.map((k) => {
    const wert = Math.max(-KAPPE_BAUERN, Math.min(KAPPE_BAUERN, inBauern(k)));
    return { zug: k.zug, abstand: Math.abs(wert - ziel) };
  });
  const naechster = Math.min(...abstaende.map((a) => a.abstand));
  const wahl = abstaende.filter((a) => a.abstand <= naechster + SPIELRAUM_BAUERN);
  return wahl[Math.floor(zufall() * wahl.length)]?.zug ?? null;
}
