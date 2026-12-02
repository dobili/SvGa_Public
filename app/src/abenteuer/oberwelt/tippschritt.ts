/**
 * Kurzes Antippen des Steuerkreuzes = genau ein Schritt (Spieltest „einstieg“, 15.11.2026, R7).
 *
 * Warum: Kinder tippen oft nur kurz. Gemessen: 80 ms Druck bewegte den Helden gar nicht (er lief
 * ein paar Pixel und blieb auf seiner Kachel stehen), erst ab etwa 120 ms ein Feld. Wie in
 * Rollenspielen mit Feldern läuft der Held deshalb nach dem Loslassen bis zur Mitte der nächsten
 * Kachel weiter, solange er seine Kachel beim Loslassen noch nicht verlassen hatte. Wer hält,
 * läuft wie bisher; die Tastatur bleibt unverändert (dort gibt es das Problem nicht).
 * Rolle im Gesamtbild: reine Logik für oberwelt/szene.ts (getestet in tippschritt.test.ts).
 * Abhängigkeiten: heldkoerper.ts, standlage.ts.
 */
import { fusskachel } from "./heldkoerper";
import { punktAuf, type Begehbar } from "./standlage";

/** Blickrichtung wie in szene.ts (Weltposition["richtung"]). */
type Richtung = "oben" | "unten" | "links" | "rechts";

/** Ein Punkt in Kachelpixeln (Mitte des Helden). */
export interface Punkt {
  readonly x: number;
  readonly y: number;
}

/** Ein laufender Tippschritt: Richtung und Zielpunkt (Mitte der Nachbarkachel). */
export interface Tippschritt {
  readonly richtung: Richtung;
  readonly ziel: Punkt;
}

/** Versatz je Richtung in Kacheln. */
const VERSATZ: Readonly<Record<Richtung, Punkt>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};

/** Die Kachel eines Punkts („x,y“), um Druckbeginn und Loslassen zu vergleichen. */
export function kachelVon(punkt: Punkt, kachel: number): string {
  return `${Math.floor(punkt.x / kachel)},${Math.floor(punkt.y / kachel)}`;
}

/**
 * Der Tippschritt beim Loslassen, oder null, wenn der Held seine Kachel schon verlassen hat.
 * Eingaben: Richtung, Kachel beim Drücken („x,y“), Mitte des Helden jetzt, Kachelgröße.
 * Beispiel: Druck auf „rechts“ auf Kachel 4,5, nach 80 ms losgelassen bei x = 75 → Ziel ist die
 * Mitte von Kachel 5,5 (x = 88, y = 88).
 * Sonderfall: Schon auf der Nachbarkachel → null (der Druck war lang genug, nichts nachlaufen).
 * Sonderfall: Ist die Nachbarkachel gesperrt (`frei`, sperrkarte.ts), auch nur zum Teil durch eine
 * feine Sperre (feinsperren.ts, Karteneditor 1.6), endet der Schritt vor ihr: Der Held kehrt zur
 * Mitte seiner Kachel zurück, statt halb hineinzulaufen und an der Kante hängen zu bleiben.
 * Standkacheln (standlage.ts, Steg mit Geländern): Hängen an `frei` Schritt und Standpunkt, endet
 * der Schritt auf dem Standpunkt der Kachel (zwischen den Geländern) statt auf ihrer Mitte.
 * Sonderfall: Der Punkt liegt über einer gesperrten Kachel, der Fußkörper schon auf der Kachel
 * darunter (Held von unten an der Parkbank, heldkoerper.ts) → null, er bleibt stehen.
 */
export function tippschrittBeimLoslassen(
  richtung: Richtung,
  kachelBeimDruck: string,
  jetzt: Punkt,
  kachel: number,
  frei: Begehbar = () => true,
): Tippschritt | null {
  if (kachelVon(jetzt, kachel) !== kachelBeimDruck) return null;
  const v = VERSATZ[richtung];
  const x = Math.floor(jetzt.x / kachel);
  const y = Math.floor(jetzt.y / kachel);
  // Dicht unter einer Sperre (Fußkörper, heldkoerper.ts) liegt der Punkt über gesperrter Kachel,
  // der Fuß schon darunter: kein Nachlaufen, sonst sprünge er auf die Mitte im Möbel.
  if (!frei(x, y) && fusskachel(jetzt, kachel).y !== y) return null;
  const nach = { x: x + v.x, y: y + v.y };
  const schritt = frei(nach.x, nach.y) && (frei.schritt?.({ x, y }, nach) ?? true) ? 1 : 0;
  return { richtung, ziel: punktAuf(frei, { x: x + v.x * schritt, y: y + v.y * schritt }, kachel) };
}

/**
 * Hat der Held das Ziel erreicht oder überschritten? Dann setzt die Szene ihn genau auf das Ziel.
 * Beispiel: Richtung „rechts“, Ziel x = 88, Held bei x = 88,4 → ja.
 */
export function zielErreicht(schritt: Tippschritt, jetzt: Punkt): boolean {
  const v = VERSATZ[schritt.richtung];
  const rest = (schritt.ziel.x - jetzt.x) * v.x + (schritt.ziel.y - jetzt.y) * v.y;
  return rest <= 0;
}
