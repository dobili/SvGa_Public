/**
 * Sonnenstand ohne Ziffern (Wunsch des Autors, 30.11.2026): Ein kleines Fenster in der Ecke
 * zeigt einen Bogen über dem Horizont, auf dem tagsüber die Sonne und nachts der Mond wandert;
 * der Himmel darin hat die Farbe der Tageszeit. Warum ein Bogen statt einer Uhr: Kinder und
 * Erwachsene lesen „die Sonne steht schon tief“ auf einen Blick, ohne zu rechnen, und das Bild
 * passt zum Licht der Karte (tageslicht.ts). Antippen nennt die Tageszeit in Worten und was die
 * Leute gerade tun (Abschnitte unten, nach den Tagesabläufen: ab 16 Uhr gehen die ersten, um
 * 18 Uhr sind alle Arbeitsplätze leer, tagesablaeufe.json).
 *
 * Seit dem Abend des 30.11.2026 malt sonnenbild.ts daraus ein kleines Landschaftsbild mit
 * Himmelsverlauf, Hügeln, Sonne mit Glanz und Mond mit Phase.
 * Rolle im Gesamtbild: reine Logik für sonnenbild.ts und Sonnenstand.tsx. Getestet in
 * sonnenstand.test.tsx und sonnenbild.test.ts.
 * Abhängigkeiten: regeln/spieluhr.ts, tageslicht.ts, texte/texte.ts.
 */
import { MINUTEN_JE_STUNDE, MINUTEN_JE_TAG, STUNDEN_JE_TAG } from "../regeln/spieluhr";
import { tSpiel } from "../texte/texte";
import { stuetzfarbe } from "./tageslicht";

/** Die Sonne geht mit dem Morgen auf und mit der Nacht unter (Phasen in regeln/spieluhr.ts). */
export const SONNENAUFGANG = 6;
export const SONNENUNTERGANG = 21;

/** Abschnitte des Tages in Worten (Schlüssel `uhr.abschnitt.<name>` und `uhr.hinweis.<name>`). */
export type Tagesabschnitt =
  | "nacht"
  | "daemmerung"
  | "morgen"
  | "vormittag"
  | "mittag"
  | "nachmittag"
  | "feierabend"
  | "abend";

/** Beginn jedes Abschnitts (Stunde); der letzte gilt bis zum ersten des nächsten Tages. */
const ABSCHNITTE: readonly { readonly von: number; readonly name: Tagesabschnitt }[] = [
  { von: 0, name: "nacht" },
  { von: 5, name: "daemmerung" },
  { von: 6, name: "morgen" },
  { von: 9, name: "vormittag" },
  { von: 12, name: "mittag" },
  { von: 14, name: "nachmittag" },
  { von: 16, name: "feierabend" },
  { von: 18, name: "abend" },
  { von: 21, name: "nacht" },
];

/**
 * Himmel je volle Stunde, gleitend dazwischen: oben (Zenit) und am Horizont. Zwei Farben statt
 * einer (Wunsch des Autors, 30.11.2026: „realistischer“): Morgenrot und Abendglühen liegen am
 * Horizont, darüber wird der Himmel blau oder nachtblau.
 */
const HIMMEL_OBEN: Readonly<Record<number, number>> = {
  0: 0x060b1a,
  4: 0x060b1a,
  5: 0x141f48,
  6: 0x34508e, // Morgen, noch blass
  8: 0x4d86d2,
  12: 0x3a7fdc, // Mittag, am blauesten
  15: 0x4684d4,
  17: 0x5480c4,
  19: 0x44508e,
  20: 0x2a2a5c,
  21: 0x141c42,
  22: 0x060b1a,
  24: 0x060b1a,
};
const HIMMEL_HORIZONT: Readonly<Record<number, number>> = {
  0: 0x141f44,
  4: 0x141f44,
  5: 0x4c3f74, // blaue Stunde mit Violett
  6: 0xf2a070, // Morgenrot
  7: 0xf6c7a0,
  9: 0xaed6f4,
  12: 0xa4d2f6,
  15: 0xb4d6f0,
  17: 0xf6d6a2, // golden
  19: 0xf48a4e, // Abendglühen
  20: 0xc8585a,
  21: 0x6a3e6c,
  22: 0x141f44,
  24: 0x141f44,
};
/**
 * Helligkeit der Landschaft (0 Nacht, 1 voller Tag), als Grauwert in derselben Tabellenform wie
 * die Farben, damit dieselbe Gleitrechnung gilt (Blaukanal / 255).
 */
const HELLIGKEIT: Readonly<Record<number, number>> = {
  0: 0x000000,
  4: 0x000000,
  5: 0x262626,
  6: 0x737373,
  8: 0xffffff,
  17: 0xffffff,
  19: 0xb3b3b3,
  20: 0x6b6b6b,
  21: 0x2e2e2e,
  22: 0x000000,
  24: 0x000000,
};
const KANAL = 0xff;
/** Ein Mondumlauf in Spieltagen, wie am echten Himmel. */
const MONDUMLAUF_TAGE = 29.5;
/** Der erste Spieltag zeigt einen zunehmenden Halbmond (gut zu erkennen, kein Neumond). */
const MOND_BEGINN_TAGE = 7.4;

/** Was das Fenster zeigt. */
export interface Sonnenlage {
  readonly koerper: "sonne" | "mond";
  /** Weg auf dem Bogen: 0 am linken Horizont (Aufgang), 1 am rechten (Untergang). */
  readonly anteil: number;
  /** Farbe des Himmels oben (0xRRGGBB). */
  readonly himmel: number;
  /** Farbe des Himmels am Horizont (Morgenrot, Abendglühen). */
  readonly horizont: number;
  /** Helligkeit der Landschaft: 0 Nacht, 1 voller Tag. */
  readonly hell: number;
  /** Mondphase: 0 Neumond, 0,25 zunehmender Halbmond, 0,5 Vollmond, 0,75 abnehmend. */
  readonly mondphase: number;
  readonly abschnitt: Tagesabschnitt;
}

/** Minute im Tag (0 bis 1439). */
function imTag(spielminute: number): number {
  return ((spielminute % MINUTEN_JE_TAG) + MINUTEN_JE_TAG) % MINUTEN_JE_TAG;
}

/** Abschnitt zur Stunde. Beispiel: 17 → feierabend; 2 → nacht. */
export function abschnittZur(stunde: number): Tagesabschnitt {
  let gefunden: Tagesabschnitt = "nacht";
  for (const a of ABSCHNITTE) if (stunde >= a.von) gefunden = a.name;
  return gefunden;
}

/**
 * Mondphase zur Spielminute: ein Umlauf dauert 29,5 Spieltage wie am echten Himmel.
 * Beispiel: erster Spieltag → etwa 0,25 (zunehmender Halbmond); 15 Tage später Vollmond bis
 * abnehmend.
 */
export function mondphase(spielminute: number): number {
  const tage = spielminute / MINUTEN_JE_TAG + MOND_BEGINN_TAGE;
  return (((tage % MONDUMLAUF_TAGE) + MONDUMLAUF_TAGE) % MONDUMLAUF_TAGE) / MONDUMLAUF_TAGE;
}

/**
 * Lage von Sonne oder Mond zur Spielminute.
 * Beispiel: 6 Uhr → Sonne bei 0; 13:30 → Sonne in der Mitte (0,5); 21 Uhr → Mond bei 0;
 * 1:30 → Mond in der Mitte.
 */
export function sonnenlage(spielminute: number): Sonnenlage {
  const minute = imTag(spielminute);
  const stunde = minute / MINUTEN_JE_STUNDE;
  const tag = stunde >= SONNENAUFGANG && stunde < SONNENUNTERGANG;
  const beginn = tag ? SONNENAUFGANG : SONNENUNTERGANG;
  const dauer = tag
    ? SONNENUNTERGANG - SONNENAUFGANG
    : STUNDEN_JE_TAG - SONNENUNTERGANG + SONNENAUFGANG;
  const seit = (stunde - beginn + STUNDEN_JE_TAG) % STUNDEN_JE_TAG;
  return {
    koerper: tag ? "sonne" : "mond",
    anteil: seit / dauer,
    himmel: stuetzfarbe(HIMMEL_OBEN, minute) ?? 0,
    horizont: stuetzfarbe(HIMMEL_HORIZONT, minute) ?? 0,
    hell: ((stuetzfarbe(HELLIGKEIT, minute) ?? 0) & KANAL) / KANAL,
    mondphase: mondphase(spielminute),
    abschnitt: abschnittZur(Math.floor(stunde)),
  };
}

/** Farbe als CSS-Text. Beispiel: 0x0b1424 → „#0b1424“. */
export function cssFarbe(farbe: number): string {
  const STELLEN = 6;
  const BASIS = 16;
  return `#${farbe.toString(BASIS).padStart(STELLEN, "0")}`;
}

/**
 * Die Tageszeit in Worten: Abschnitt und was die Leute tun (zugänglicher Name oder Blase).
 * Beispiel: 17 Uhr, „uhr.sonnenstand.blase“ → „Später Nachmittag: Viele machen jetzt Feierabend.“
 */
export function tageszeitInWorten(
  lage: Sonnenlage,
  schluessel: "uhr.sonnenstand" | "uhr.sonnenstand.blase",
): string {
  return tSpiel(schluessel, {
    tageszeit: tSpiel(`uhr.abschnitt.${lage.abschnitt}`),
    hinweis: tSpiel(`uhr.hinweis.${lage.abschnitt}`),
  });
}
