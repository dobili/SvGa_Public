/**
 * Wo Figuren auf dem Rasenbrett stehen (Befund 32 des Autors, 1.1.2027: „Die Figuren stehen nicht
 * mittig in ihrem Feld“). Sonst steht eine Figur mit den Füßen am unteren Rand ihrer Kachel; auf
 * einem Schachbrett sieht das aus, als stünde sie auf der Linie. Hier liegt die Mitte ihres
 * Fußstreifens (heldkoerper.ts, KOERPER_MITTE) genau auf der Feldmitte, für Kinder und Held gleich.
 *
 * Rolle im Gesamtbild: reine Rechnung ohne Phaser für lebendschachschicht.ts (Kinder),
 * lebendschachgang.ts und lebendschachlauf.ts (Held).
 * Abhängigkeiten: heldkoerper.ts, regeln/lebendschach.ts (Typ).
 * Beispiel: Feld (14, 92), Kachel 16 → Punkt (232, 1474), Füße um (232, 1480), die Feldmitte.
 */
import type { Kartenfeld } from "../regeln/lebendschach";
import { KOERPER_MITTE } from "./heldkoerper";

/** Ein Punkt in Kartenpixeln. */
export interface Punkt {
  readonly x: number;
  readonly y: number;
}

/** So nah (Anteil einer Kachel) am Zielfeld rückt der Held nach dem Loslassen auf dessen Mitte. */
const FANG_ANTEIL = 0.75;
/** Wie genau ein Tipp treffen muss: seitlich und unten, nach oben mehr (dort ragt die Figur hoch). */
const TIPP_ANTEIL = { seite: 0.625, oben: 1 } as const;
/** So genau (Kartenpixel) steht der Held, wenn sein Zug gilt. */
const GENAU_PX = 1;

/** Mitte eines Felds in Kartenpixeln. */
export const feldmitte = (f: Kartenfeld, k: number): Punkt => ({
  x: (f.x + 0.5) * k,
  y: (f.y + 0.5) * k,
});

/** Punkt einer Figur, deren Füße auf der Feldmitte stehen. */
export function standpunkt(f: Kartenfeld, k: number): Punkt {
  const m = feldmitte(f, k);
  return { x: m.x, y: m.y - KOERPER_MITTE };
}

/** Fußpunkt einer Figur: die Mitte ihres Fußstreifens. Umkehrung von standpunkt. */
export const fusspunkt = (p: Punkt): Punkt => ({ x: p.x, y: p.y + KOERPER_MITTE });

/** Das Feld unter den Füßen. Beispiel: Punkt (232, 1474) → (14, 92). */
export function brettfeld(p: Punkt, k: number): Kartenfeld {
  const fuss = fusspunkt(p);
  return { x: Math.floor(fuss.x / k), y: Math.floor(fuss.y / k) };
}

/** Steht die Figur mittig auf dem Feld? */
export function steht(p: Punkt, f: Kartenfeld, k: number): boolean {
  const s = standpunkt(f, k);
  return Math.hypot(p.x - s.x, p.y - s.y) <= GENAU_PX;
}

/**
 * Ist der Held so nah am Feld, dass er nach dem Loslassen hineinrückt? Die Mitte eines Nachbarfelds
 * ist nicht nah: Wer dort steht, bleibt dort.
 */
export function nahAm(p: Punkt, f: Kartenfeld, k: number): boolean {
  const s = standpunkt(f, k);
  return Math.hypot(p.x - s.x, p.y - s.y) <= FANG_ANTEIL * k;
}

/** Meint ein Tipp auf diesen Punkt der Karte das Feld (oder die Figur, die darauf steht)? */
export function getroffen(tipp: Punkt, f: Kartenfeld, k: number): boolean {
  const m = feldmitte(f, k);
  const dy = tipp.y - m.y;
  return (
    Math.abs(tipp.x - m.x) <= TIPP_ANTEIL.seite * k &&
    dy <= TIPP_ANTEIL.seite * k &&
    dy >= -TIPP_ANTEIL.oben * k
  );
}
