/**
 * Sonnenstand ohne Ziffern (Wunsch des Autors, 30.11.2026): Ein kleines Fenster in der Ecke
 * zeigt einen Bogen über dem Horizont, auf dem tagsüber die Sonne und nachts der Mond wandert;
 * der Himmel darin hat die Farbe der Tageszeit. Warum ein Bogen statt einer Uhr: Kinder und
 * Erwachsene lesen „die Sonne steht schon tief“ auf einen Blick, ohne zu rechnen, und das Bild
 * passt zum Licht der Karte (tageslicht.ts). Antippen nennt die Tageszeit in Worten und was die
 * Leute gerade tun (Abschnitte unten, nach den Tagesabläufen: ab 16 Uhr gehen die ersten, um
 * 18 Uhr sind alle Arbeitsplätze leer, tagesablaeufe.json).
 *
 * Rolle im Gesamtbild: reine Logik für Sonnenstand.tsx. Getestet in sonnenstand.test.tsx.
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

/** Himmel je volle Stunde (0 bis 24, gleitend dazwischen). */
const HIMMEL: Readonly<Record<number, number>> = {
  0: 0x0b1424,
  4: 0x0b1424,
  5: 0x2b3a6a,
  6: 0xd99aa0, // Morgenrot
  8: 0x9cc8ec,
  12: 0x7ab8ec, // Mittag, am blauesten
  15: 0x8cc0e8,
  17: 0xf0c890, // golden
  19: 0xe8875a, // Abendrot
  20: 0x6a4a80,
  21: 0x1c2448,
  22: 0x0b1424,
  24: 0x0b1424,
};

/** Was das Fenster zeigt. */
export interface Sonnenlage {
  readonly koerper: "sonne" | "mond";
  /** Weg auf dem Bogen: 0 am linken Horizont (Aufgang), 1 am rechten (Untergang). */
  readonly anteil: number;
  /** Farbe des Himmels (0xRRGGBB). */
  readonly himmel: number;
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
    himmel: stuetzfarbe(HIMMEL, minute) ?? HIMMEL[0] ?? 0,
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
