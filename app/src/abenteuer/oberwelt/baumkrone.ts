/**
 * Die Krone eines Laubbaums finden: Kronenmaske und Laubfarben (Herbst, Schneekappe).
 *
 * Warum: Im Herbst wird nur die Krone bunt, der Schatten am Boden gilbt wie das Gras
 * (jahreszeitfarben.ts); im Schnee zählt das Laub eines Herbstbaums zur Kappe (winter.ts). Bis
 * 22.12.2026 rechnete diese Datei (kahlbaum.ts) im Winter ohne Schnee aus einem grünen Baum einen
 * kahlen; der Autor möchte diesen Baum nicht mehr sehen. Kahle Bäume sind seither gezeichnet
 * (Katalogfeld `kahl`; Dauertest pipeline/tests/test_abenteuer_kahle_baeume.py).
 *
 * Dieselbe Regel steht in pipeline/abenteuer/baumkrone.py (Ablauf dort im Dateikopf; Änderungen
 * gehören in beide).
 *
 * Rolle im Gesamtbild: reine Logik auf RGBA-Bilddaten.
 */
import { hls, inTextur } from "./winter";

const KANAELE = 4;
const GRUEN = [0.17, 0.5] as const;
const GRUEN_SAETTIGUNG = 0.15;
const DUNKELGRUEN = [0.17, 0.6] as const;
const DUNKEL_SAETTIGUNG = 0.05;
const DUNKEL_HELLIGKEIT = 0.35;
const WARM_BIS = 0.17;
const WARM_AB = 0.9;
const WARM_SAETTIGUNG = 0.35;
const WARM_HELLIGKEIT = 0.3;
const BRAUN_BIS = 0.13;
const BRAUN_AB = 0.95;
const BRAUN_SAETTIGUNG = 0.12;
const BRAUN_HELLIGKEIT = 0.78;
const HOLZ_AB = 0.45;
const FUSS_ABSTAND = 3;

type Farbe = readonly [number, number, number];

/** Die Farbe von Pixel i (r, g, b) und ob es deckend ist. */
function farbeBei(d: Uint8ClampedArray, i: number): Farbe {
  const k = i * KANAELE;
  return [d[k] ?? 0, d[k + 1] ?? 0, d[k + 2] ?? 0];
}

function deckend(d: Uint8ClampedArray, i: number): boolean {
  return (d[i * KANAELE + 3] ?? 0) > 0;
}

/** Grünes Laub oder dunkler, blaugrüner Kronenrand. */
export function istGruen([r, g, b]: Farbe): boolean {
  const [h, l, s] = hls(r, g, b);
  if (h > GRUEN[0] && h < GRUEN[1] && s > GRUEN_SAETTIGUNG) return true;
  return h > DUNKELGRUEN[0] && h < DUNKELGRUEN[1] && s > DUNKEL_SAETTIGUNG && l < DUNKEL_HELLIGKEIT;
}

/** Rotes, oranges oder gelbes Herbstlaub. */
export function istWarm([r, g, b]: Farbe): boolean {
  const [h, l, s] = hls(r, g, b);
  return (h < WARM_BIS || h > WARM_AB) && s > WARM_SAETTIGUNG && l > WARM_HELLIGKEIT;
}

/** Mittellinie der Fahrbahn (GELB in strasse.py). */
const FAHRBAHNLINIE: Farbe = [232, 196, 64];

/**
 * Warme Farbe, die im Winter Schnee trägt: Herbstlaub, aber nicht die Mittellinie der Fahrbahn.
 * Warum: Auf der Straßenbrücke von Ironwood waren die Striche weiß, daneben gelb (1.1.2027).
 */
export function istHerbstlaub(f: Farbe): boolean {
  return istWarm(f) && f.some((wert, i) => wert !== FAHRBAHNLINIE[i]);
}

/** Holz: braun bis rotbraun, nicht zu hell. */
function istBraun([r, g, b]: Farbe): boolean {
  const [h, l, s] = hls(r, g, b);
  return (h < BRAUN_BIS || h > BRAUN_AB) && s > BRAUN_SAETTIGUNG && l < BRAUN_HELLIGKEIT;
}

/** Mehr warme als grüne deckende Pixel: Rot, Orange und Gelb sind dann Laub. */
export function istHerbstbaum(d: Uint8ClampedArray): boolean {
  let warm = 0;
  let gruen = 0;
  for (let i = 0; i < d.length / KANAELE; i++) {
    if (!deckend(d, i)) continue;
    if (istWarm(farbeBei(d, i))) warm++;
    if (istGruen(farbeBei(d, i))) gruen++;
  }
  return warm > gruen;
}

/**
 * Die Kronenmaske eines Baumbilds (true = Krone), null ohne Laub; wie _krone in baumkrone.py.
 * Warum: Im Herbst wird nur die Krone bunt, der Schatten am Boden gilbt wie das Gras (jahreszeitfarben.ts).
 * `fein`: Bild in feiner Auflösung, der Abstand am Fuß zählt in Spielpixeln.
 */
export function kronenmaske(
  d: Uint8ClampedArray,
  breite: number,
  hoehe: number,
  fein = 1,
): readonly boolean[] | null {
  const herbst = istHerbstbaum(d);
  const laub = (f: Farbe) => istGruen(f) || (herbst && istWarm(f));
  const anzahl = breite * hoehe;
  const zeile = (i: number) => Math.floor(i / breite);
  const holz: number[] = [];
  for (let i = 0; i < anzahl; i++) {
    if (deckend(d, i) && istBraun(farbeBei(d, i)) && zeile(i) > hoehe * HOLZ_AB) holz.push(i);
  }
  const fuss =
    (holz.length > 0 ? Math.max(...holz.map(zeile)) : hoehe) - inTextur(FUSS_ABSTAND, fein);
  const zeilen: number[] = [];
  for (let i = 0; i < anzahl; i++) {
    if (deckend(d, i) && zeile(i) < fuss && laub(farbeBei(d, i))) zeilen.push(zeile(i));
  }
  if (zeilen.length === 0) return null;
  const oben = Math.min(...zeilen);
  const unten = Math.max(...zeilen);
  const vollBis = unten - Math.floor((unten - oben) / 3);
  const maske: boolean[] = [];
  for (let i = 0; i < anzahl; i++) {
    const f = farbeBei(d, i);
    const y = zeile(i);
    maske.push(deckend(d, i) && y <= unten && (laub(f) || !istBraun(f) || y < vollBis));
  }
  return maske;
}
