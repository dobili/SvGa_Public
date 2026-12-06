/**
 * Wie die Karten der Hand liegen (Wunsch des Autors, 6.12.2026, wörtlich: „Bei 5 Karten auf der
 * Hand bietet sich im Hochformat ein Kartenfächer zur Darstellung an. Im Querformat passen sie noch
 * nebeneinander, oder?“): nebeneinander, solange jede Karte bequem breit bleibt, sonst als Fächer,
 * überlappend und leicht gedreht wie Karten in der Hand.
 *
 * Rolle im Gesamtbild: Reine Rechnung ohne Oberfläche. Der Kartenfächer der Partie
 * (anbindung/Kartenfaecher.tsx) misst seine Breite und setzt die Werte als Stilvariablen; der Stil
 * steht in kartenhand.css. Hoch und quer gilt dieselbe Regel, nur die Breite der Spalte entscheidet.
 * Grenzen: Jede Karte behält einen sichtbaren Streifen von mindestens TIPPFLAECHE_PX (44 px, die
 * kleinste Tippfläche der App), auch bei sechs Karten auf 320 px Breite.
 * Abhängigkeiten: keine.
 */

/** Kleinste Tippfläche: sichtbarer Streifen jeder Karte im Fächer. */
export const TIPPFLAECHE_PX = 44;
/** Abstand der Karten in der Reihe (Raster der App). */
const LUECKE_PX = 8;
/** Breiteste Karte (wie bisher in der Reihe). */
const KARTE_MAX_PX = 112;
/** Schmalste Karte in der Reihe: Darunter wird der Name unleserlich, dann lieber ein Fächer. */
const REIHE_MIN_PX = 72;
/** Wie bisher: In der Reihe sind gut drei Karten zu sehen (RO15, 15.11.2026). */
const REIHE_SICHTBAR = 3.25;
/** Bisherige schmalste Karte der Reihe, solange sie passt. */
const REIHE_BEQUEM_PX = 78;
/** Schmalste Karte im Fächer (bei sechs Karten auf 320 px Breite). */
const FAECHER_MIN_PX = 64;
/** Im Fächer höchstens ein gutes Drittel der Breite je Karte. */
const FAECHER_ANTEIL = 0.34;
/** Drehung je Schritt von der Mitte aus, in Grad, und die größte Drehung am Rand. */
const WINKEL_GRAD = 4;
const WINKEL_RAND_GRAD = 8;
/** Bogen: So viele Pixel sinkt eine Karte je Schritt von der Mitte (quadratisch). */
const BOGEN_PX = 2;

/** Lage einer Karte im Fächer: Drehung und Absenkung. */
export interface Kartenlage {
  readonly winkel: number;
  readonly hub: number;
}

/** Die Lage der ganzen Hand. */
export interface Faecherlage {
  readonly art: "reihe" | "faecher";
  /** Breite jeder Karte in Pixeln. */
  readonly karte: number;
  /** Abstand von Kartenanfang zu Kartenanfang; in der Reihe Karte plus Lücke. */
  readonly schritt: number;
  readonly lagen: readonly Kartenlage[];
}

/** Gerundet auf ein Zehntel Pixel (ruhige Werte für Stil und Tests). */
function zehntel(wert: number): number {
  return Math.round(wert * 10) / 10;
}

/** Die Reihe, wenn alle Karten bequem nebeneinander passen; sonst null. */
function reihe(breite: number, anzahl: number): Faecherlage | null {
  const bequem = Math.min(
    KARTE_MAX_PX,
    Math.max(REIHE_BEQUEM_PX, (breite - LUECKE_PX * 3) / REIHE_SICHTBAR),
  );
  const passend = (breite - LUECKE_PX * (anzahl - 1)) / anzahl;
  const karte = Math.min(bequem, passend);
  if (karte < REIHE_MIN_PX) return null;
  const lagen = Array.from({ length: anzahl }, () => ({ winkel: 0, hub: 0 }));
  return { art: "reihe", karte: zehntel(karte), schritt: zehntel(karte + LUECKE_PX), lagen };
}

/** Der Fächer: Karten überlappen, jede mit mindestens TIPPFLAECHE_PX sichtbar. */
function faecher(breite: number, anzahl: number): Faecherlage {
  const karte = Math.max(
    FAECHER_MIN_PX,
    Math.min(KARTE_MAX_PX, breite * FAECHER_ANTEIL, breite - TIPPFLAECHE_PX * (anzahl - 1)),
  );
  const schritt = Math.max(TIPPFLAECHE_PX, Math.min(karte, (breite - karte) / (anzahl - 1)));
  const mitte = (anzahl - 1) / 2;
  const winkel = Math.min(WINKEL_GRAD, WINKEL_RAND_GRAD / Math.max(1, mitte));
  const lagen = Array.from({ length: anzahl }, (_, i) => ({
    winkel: zehntel((i - mitte) * winkel),
    hub: zehntel((i - mitte) ** 2 * BOGEN_PX),
  }));
  return { art: "faecher", karte: zehntel(karte), schritt: zehntel(schritt), lagen };
}

/**
 * Wie `anzahl` Karten auf `breite` Pixeln liegen.
 * Beispiele: 3 Karten auf 366 px → Reihe; 5 Karten auf 366 px (Handy hoch) → Fächer, Karte 112,
 * Schritt 63,5; 6 Karten auf 296 px (320 px breit) → Fächer, Karte 76, Schritt 44.
 * Sonderfälle: keine Karte oder keine Breite (noch nicht gemessen) → leere Reihe.
 */
export function faecherlage(breite: number, anzahl: number): Faecherlage {
  if (anzahl <= 0 || breite <= 0) return { art: "reihe", karte: 0, schritt: 0, lagen: [] };
  return reihe(breite, anzahl) ?? faecher(breite, anzahl);
}
