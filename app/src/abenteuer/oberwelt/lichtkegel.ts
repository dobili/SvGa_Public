/**
 * Form der Fahrzeuglichter (24.12.2026): Deckung je Pixel für den Lichtkegel auf dem Boden und den
 * kleinen Schein einer Lampe, als reine Rechnung ohne Phaser.
 *
 * Der Boden wird schräg von oben gesehen: Was in die Höhe des Bildes läuft, ist gestaucht
 * (SCHRAEGE). So ist der Kegel nach rechts lang und flach, nach unten kürzer und breiter.
 * Rolle im Gesamtbild: scheinwerfer.ts macht daraus Texturen. Abhängigkeiten: achtrichtung.ts.
 * Beispiel: Kegel nach rechts, Reichweite 62: am hellsten kurz vor dem Wagen, bei 62 Pixeln aus.
 */
import type { Achtrichtung } from "./achtrichtung";
import { geschwindigkeit, istSchraege } from "./achtrichtung";

/** Ein quadratisches Lichtbild: Kantenlänge und Deckung 0 bis 255 je Pixel, der Ursprung ist die Mitte. */
export interface Lichtbild {
  readonly kante: number;
  readonly deckung: Uint8ClampedArray;
}

/** Stauchung des Bodens in der Bildhöhe. */
const SCHRAEGE = 0.68;
/** Form eines Kegels in Spielpixeln: Reichweite, halbe Breite an der Lampe, Höhe der Lampe. */
export interface Kegelform {
  readonly reichweite: number;
  readonly breite: number;
  readonly hoehe: number;
}
/** Wie viel der Kegel je Pixel Weg breiter wird (halbe Breite). */
const OEFFNUNG = 0.32;
/** Der Strahl beginnt in der Höhe der Lampe und erreicht den Boden nach so vielen Höhen Weg. */
const BODEN_NACH = 6;
/** Auf diesem Anteil der Reichweite wird der Kegel hell (kein harter Rand am Wagen). */
const ANLAUF = 0.05;
/** Abfall nach vorn: größer heißt schneller dunkel. */
const ABFALL = 1.5;
const VOLL = 255;

/** Schräg gezeichnete Wagen liegen flacher als 45 Grad im Bild (am Bogen gemessen etwa 37). */
const SCHRAEG_FLACH = 0.75;

/** Richtung eines Wagens im Bild, Länge 1 (x nach rechts, y nach unten). */
export function richtungsvektor(r: Achtrichtung): { x: number; y: number } {
  const v = geschwindigkeit(r, 1);
  if (!istSchraege(r)) return v;
  const lang = Math.hypot(1, SCHRAEG_FLACH);
  return { x: Math.sign(v.x) / lang, y: (Math.sign(v.y) * SCHRAEG_FLACH) / lang };
}

/** Weich von 0 bis 1 (Smoothstep). */
const weich = (t: number): number => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};

/** Helligkeit 0 bis 1 im Kegel: `vor` Pixel vor der Lampe (am Boden gemessen), `seite` daneben. */
export function kegelhelligkeit(vor: number, seite: number, form: Kegelform): number {
  const u = vor / form.reichweite;
  if (u <= 0 || u >= 1) return 0;
  const halb = form.breite + vor * OEFFNUNG;
  return weich(u / ANLAUF) * (1 - u) ** ABFALL * weich(1 - Math.abs(seite) / halb);
}

function maleBild(kante: number, hell: (x: number, y: number) => number): Lichtbild {
  const deckung = new Uint8ClampedArray(kante * kante);
  for (let i = 0; i < deckung.length; i++) {
    const x = (i % kante) + 0.5 - kante / 2;
    const y = Math.floor(i / kante) + 0.5 - kante / 2;
    deckung[i] = Math.round(hell(x, y) * VOLL);
  }
  return { kante, deckung };
}

/** Ein Punkt in Spielpixeln. */
export interface Ort {
  readonly x: number;
  readonly y: number;
}

/**
 * Die Lichtkegel eines Fahrzeugs in einer Richtung, ein Kegel je Lampe (Wunsch des Autors
 * 24.12.2026: zwei Kegel, „die sich in der Mitte überlappen“). Der Ursprung (Mitte des Bildes) ist die
 * erste Lampe, `lampen` nennt die Lage aller zu ihr. Wo sie sich treffen, ist es heller, aber nie über
 * voll: 1 − (1 − a)(1 − b).
 */
export const maleKegel =
  (richtung: Achtrichtung, form: Kegelform, lampen: readonly Ort[] = [{ x: 0, y: 0 }]) =>
  (): Lichtbild => {
    const v = richtungsvektor(richtung);
    // Richtung am Boden, nicht im gestauchten Bild.
    const lang = Math.hypot(v.x, v.y / SCHRAEGE);
    const [bx, by] = [v.x / lang, v.y / SCHRAEGE / lang];
    const einer = (x: number, y: number): number => {
      // Der Strahl senkt sich von der Lampe auf den Boden.
      const weg = Math.max(0, x * bx + (y / SCHRAEGE) * by);
      const boden = (y - form.hoehe * weich(weg / (BODEN_NACH * form.hoehe))) / SCHRAEGE;
      return kegelhelligkeit(x * bx + boden * by, boden * bx - x * by, form);
    };
    const weit = Math.max(...lampen.map((l) => Math.max(Math.abs(l.x), Math.abs(l.y))));
    return maleBild(2 * (form.reichweite + weit + form.hoehe), (x, y) => {
      let dunkel = 1;
      for (const l of lampen) dunkel *= 1 - einer(x - l.x, y - l.y);
      return 1 - dunkel;
    });
  };

/** Schwächer als das (von 255) sieht man nichts mehr. */
const SICHTBAR_AB = 5;

/** Das kleinste Rechteck um alles, was leuchtet: Nur das wird gezeichnet (Leistung). */
export function lichtrahmen({ kante, deckung }: Lichtbild): {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
} {
  let [links, rechts, oben, unten] = [kante, 0, kante, 0];
  deckung.forEach((d, i) => {
    if (d < SICHTBAR_AB) return;
    const [x, y] = [i % kante, Math.floor(i / kante)];
    [links, rechts] = [Math.min(links, x), Math.max(rechts, x + 1)];
    [oben, unten] = [Math.min(oben, y), Math.max(unten, y + 1)];
  });
  return { x: links, y: oben, breite: rechts - links, hoehe: unten - oben };
}

/** Halbmesser des hellen Kerns einer Lampe (Pixel): die Lampe selbst. */
const KERN = 1.5;
/** Der Schein um den Kern ist etwas schwächer als dieser. */
const HOF = 0.75;

/** Runder Schein einer Lampe: heller Kern, darum ein weicher Hof, am Rand aus. */
export const maleSchein = (halbmesser: number) => (): Lichtbild =>
  maleBild(2 * halbmesser, (x, y) => {
    const weit = Math.hypot(x, y);
    return weit <= KERN ? 1 : HOF * weich(1 - weit / halbmesser);
  });

/** Rechteck in Kartenpixeln. */
export interface Lichtflaeche {
  readonly links: number;
  readonly oben: number;
  readonly rechts: number;
  readonly unten: number;
}

/** Anteil der Fläche, der im Bild eines der Brückendecks liegt. */
function anteilAufDecks(kegel: Lichtflaeche, decks: readonly Lichtflaeche[]): number {
  const flaeche = (kegel.rechts - kegel.links) * (kegel.unten - kegel.oben);
  let bedeckt = 0;
  for (const d of decks) {
    const b = Math.min(kegel.rechts, d.rechts) - Math.max(kegel.links, d.links);
    const h = Math.min(kegel.unten, d.unten) - Math.max(kegel.oben, d.oben);
    if (b > 0 && h > 0) bedeckt += b * h;
  }
  return Math.min(1, bedeckt / flaeche);
}

/** So viel bleibt vom Kegel unter einer Brücke: Auch der Wagen ist durch das Deck nur zu ahnen. */
export const UNTER_DECK = 0.12;

/**
 * Anteil der Helligkeit, der vom Kegel bleibt, wenn er ganz oder zum Teil unter einem Brückendeck
 * liegt (sonst stünde der Held auf dem Deck in einem Lichtschein). Gleitend nach der Fläche, damit
 * nichts springt. Beispiel: ganz frei → 1, halb unter dem Deck → 0,56, ganz darunter → 0,12.
 */
export function unterDeck(kegel: Lichtflaeche, decks: readonly Lichtflaeche[]): number {
  return 1 - (1 - UNTER_DECK) * anteilAufDecks(kegel, decks);
}

/**
 * Helligkeit eines Kegels, der auf dem Deck liegt (Fahrrad auf der Brücke): voll, solange er ganz auf
 * dem Deck ist, aus, wenn er zur Hälfte über den Rand fiele. Beispiel: drei Viertel darauf → 0,5.
 */
export function aufDemDeck(kegel: Lichtflaeche, decks: readonly Lichtflaeche[]): number {
  return Math.max(0, 2 * anteilAufDecks(kegel, decks) - 1);
}
