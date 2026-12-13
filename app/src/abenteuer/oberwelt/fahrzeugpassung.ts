/**
 * Fahrzeuge passen in ihre Spur (Befund des Autors 12.12.2026 abends: „Zu breite Autos und Busse
 * für die Spur“, Bus auf der Wüstenstraße über der Randlinie im Sand).
 *
 * Die Bögen von S3 sind in Spielpixeln gezeichnet: ein Pkw von oben 32, ein Bus 41 Pixel breit (mit
 * Spiegeln). Die meisten Straßen der Karten sind 3 Kacheln breit, eine Spur also 24 Pixel; manche nur
 * 2 Kacheln (16 Pixel je Spur). Regel: Nach dem Laden misst die Schicht die Breite jedes Bogens von
 * oben (Rahmen 0, Richtung N, deckende Pixel) und erhöht seine Dichte, bis er mit RAND Pixeln Luft in
 * die schmalste Spur der Karte passt. Alle Maße teilen schon durch die Dichte (Länge, Abstand,
 * Radlinie, fahrzeugbogen.ts, fahrbahn.ts), also schrumpft das Fahrzeug überall gleich. Züge bleiben:
 * Ihre Lage gibt das Gleis vor (Angabe `gleismitte`). Liefert S3 Bögen, die von sich aus passen,
 * bleibt die Dichte, wie sie ist.
 * Rolle im Gesamtbild: Hilfe für verkehrsschicht.ts; dieselbe Rechnung prüft pipeline/abenteuer/
 * verkehrsweg.py (Befund „zu_breit“). Abhängigkeiten: Phaser, fahrbahn.ts, fahrzeugbogen.ts,
 * sitzumriss.ts (Pixel eines Rahmens).
 */
import type Phaser from "phaser";
import type { Fahrbahn } from "./fahrbahn";
import { dichteVon, type Fahrzeugangabe, type Fahrzeugbild } from "./fahrzeugbogen";
import { pixelDesRahmens, umrissAusPixeln } from "./sitzumriss";

/** So viele Spielpixel Luft bleiben zwischen Fahrzeug und Spurrand (zusammen, beide Seiten). */
export const RAND = 2;

/**
 * Breite der schmalsten Spur der Karte in Spielpixeln: Straßenbreite durch 2 (zwei Spuren), oder
 * null ohne gemessene Fahrbahn. Beispiel: Fahrbahn oben 240, unten 288 → 24.
 */
export function schmalsteSpur(fahrbahnen: readonly Fahrbahn[]): number | null {
  const breiten = fahrbahnen.map((f) =>
    f.a === "w" ? (f.unten ?? 0) - (f.oben ?? 0) : (f.rechts ?? 0) - (f.links ?? 0),
  );
  const gueltig = breiten.filter((b) => b > 0).map((b) => b / 2);
  return gueltig.length > 0 ? Math.min(...gueltig) : null;
}

/**
 * Dichte, mit der ein Bogen in die Spur passt. Eingaben: Angabe, Breite von oben in Bildpunkten des
 * Bogens, Spurbreite in Spielpixeln. Ausgabe: mindestens die eigene Dichte.
 * Beispiel: Bus 41 Bildpunkte, Dichte 1, Spur 24 → 41 / 22 ≈ 1,86 (von oben 22 Spielpixel breit).
 */
export function passendeDichte(angabe: Fahrzeugangabe, breite: number, spur: number): number {
  const eigen = dichteVon(angabe);
  const platz = spur - RAND;
  if (platz <= 0 || breite <= 0) return eigen;
  return Math.max(eigen, breite / platz);
}

/** Breite der deckenden Pixel im Rahmen 0 (von oben, Richtung N) in Bildpunkten, oder null. */
function breiteVonOben(szene: Phaser.Scene, schluessel: string): number | null {
  if (!szene.textures.exists(schluessel)) return null;
  const rahmen = szene.textures.getFrame(schluessel, 0);
  const daten = rahmen ? pixelDesRahmens(rahmen) : null;
  const umriss = daten ? umrissAusPixeln(daten, rahmen.cutWidth, rahmen.cutHeight) : null;
  return umriss ? umriss.breite : null;
}

/**
 * Die Bögen mit passender Dichte für die schmalste Spur der Karte (Züge unverändert). Eingaben:
 * Szene (geladene Texturen), Bögen nach Teil, Fahrbahnen der Karte, Texturschlüssel je Teil.
 */
export function passeBoegenAn(
  szene: Phaser.Scene,
  boegen: Readonly<Record<string, Fahrzeugbild>>,
  fahrbahnen: readonly Fahrbahn[],
  schluessel: (teil: string) => string,
): Readonly<Record<string, Fahrzeugbild>> {
  const spur = schmalsteSpur(fahrbahnen);
  if (spur === null) return boegen;
  return Object.fromEntries(
    Object.entries(boegen).map(([teil, b]) => {
      const breite = b.angabe.gleismitte ? null : breiteVonOben(szene, schluessel(teil));
      if (breite === null) return [teil, b];
      const dichte = passendeDichte(b.angabe, breite, spur);
      return [teil, dichte === dichteVon(b.angabe) ? b : { ...b, angabe: { ...b.angabe, dichte } }];
    }),
  );
}
