/**
 * Fahrzeuge so groß wie möglich, aber in ihrer Spur (Befunde des Autors 12.12.2026: „Zu breite Autos
 * und Busse für die Spur“; 19.12.2026: „Fahrzeuge zu klein, ein Pkw kaum länger als eine Figur
 * breit“).
 *
 * Maßstab: Eine erwachsene Figur ist im Bogen 30,5 Pixel hoch (figurhoehen.json) und wird draußen
 * mit 2/3 gezeichnet (weltmassstab.ts), auf der Karte also gut 20 Pixel für 1,75 m: knapp 12 Pixel
 * je Meter. Ein Pkw ist 4,5 m lang (52 px), ein Bus 12 m (139 px). Die Bögen von S3 sind gedrungen
 * gezeichnet (Pkw 63, Bus 90 Bildpunkte lang, beide 32 breit); beim Bus begrenzt die Spur. Regel deshalb: Jeder Bogen wird so groß gezeichnet, wie seine Spur
 * es mit RAND Pixeln Luft erlaubt, höchstens in echter Größe. Seit 19.12.2026 gilt die schmalste
 * Spur der eigenen Route, nicht mehr die der ganzen Karte, und nie weniger als die einer normalen
 * Straße (NORMALE_SPUR): Auf der schmalen Landstraße Maple Falls–Cedar Creek schrumpften die Autos
 * sonst auf 28 px. Gemessen wird die Breite
 * von oben (Rahmen 0, Richtung N, deckende Pixel) gegen die halbe Straßenbreite (zwei Spuren).
 * Alle Maße teilen schon durch die Dichte (Länge, Abstand, Radlinie, fahrzeugbogen.ts, fahrbahn.ts),
 * also wächst oder schrumpft das Fahrzeug überall gleich. Züge bleiben: Ihre Lage gibt das Gleis vor.
 * Rolle im Gesamtbild: Hilfe für verkehrsschicht.ts; dieselbe Rechnung prüft pipeline/abenteuer/
 * verkehrsbreite.py. Abhängigkeiten: Phaser, fahrbahn.ts, fahrzeugbogen.ts, verkehrsroute.ts,
 * sitzumriss.ts (Pixel eines Rahmens).
 */
import type Phaser from "phaser";
import { fahrbahnBei, type Fahrbahn } from "./fahrbahn";
import { dichteVon, type Fahrzeugangabe, type Fahrzeugbild } from "./fahrzeugbogen";
import { pixelDesRahmens, umrissAusPixeln } from "./sitzumriss";
import { laenge, lageBei, type Route } from "./verkehrsroute";
import { GROSS_MASSSTAB } from "./weltmassstab";

/** So viele Spielpixel Luft bleiben zwischen Fahrzeug und Spurrand (zusammen, beide Seiten). */
export const RAND = 2;
/** Kartenpixel je Meter: Figur 30,5 Bogenpixel (figurhoehen.json) mal 2/3 draußen für 1,75 m. */
export const PIXEL_JE_METER = (30.5 * GROSS_MASSSTAB) / 1.75;
/** Echte Längen in Metern nach dem Anfang des Bildnamens; sonst ein Pkw. */
const ECHTE_LAENGE: readonly (readonly [string, number])[] = [
  ["fernbus", 13],
  ["bus", 12],
  ["lastwagen", 9],
  ["wohnmobil", 7.5],
  ["pickup", 5.5],
];
const PKW_METER = 4.5;
/**
 * Fahrzeuge, die in echter Größe fahren, auch wenn sie über die Spur ragen (Wahl des Autors in der
 * Fahrzeugmappe, 19.12.2026: „Noch größer, auch wenn sie die Spur überragen“). Bus, Fernbus und
 * Lastwagen bleiben in der Spur, bis S3 schlankere Bögen liefert.
 */
const SPURFREI = ["pkw", "pickup", "wohnmobil", "dots_auto"];

/** Fährt dieses Bild in echter Größe (ohne Spurgrenze)? Beispiel: „pkw_red“ → ja, „bus_2“ → nein. */
export function spurfrei(teil: string): boolean {
  return SPURFREI.some((anfang) => teil.startsWith(anfang));
}
/**
 * Spur einer normalen Straße (3 Kacheln, zwei Spuren): Schmaler wird kein Fahrzeug gezeichnet
 * (Wunsch des Autors 19.12.2026: „Landstraßen müssen nicht so breit sein, dass zwei Autos perfekt
 * nebeneinander passen; bei Gegenverkehr weicht man halb über das Gras aus. Keine Karten umbauen.“).
 */
export const NORMALE_SPUR = 24;
/** Abstand der Stichproben entlang der Route (Felder). */
const STICHPROBE = 0.5;

const breiteVon = (f: Fahrbahn): number =>
  f.a === "w" ? (f.unten ?? 0) - (f.oben ?? 0) : (f.rechts ?? 0) - (f.links ?? 0);

/**
 * Breite der schmalsten Spur der Karte in Spielpixeln: Straßenbreite durch 2 (zwei Spuren), oder
 * null ohne gemessene Fahrbahn. Beispiel: Fahrbahn oben 240, unten 288 → 24.
 */
export function schmalsteSpur(fahrbahnen: readonly Fahrbahn[]): number | null {
  const gueltig = fahrbahnen.map(breiteVon).filter((b) => b > 0);
  return gueltig.length > 0 ? Math.min(...gueltig) / 2 : null;
}

/**
 * Schmalste Spur, über die eine Route fährt (Stichproben alle halbe Felder), sonst die schmalste der
 * Karte (Route über einen Platz ohne gemessene Straße), nie unter NORMALE_SPUR. Beispiel: Route auf
 * einer Straße von 64 px → 32; Landstraße mit Stufen von 32 px → 24 (das Auto ragt halb ins Gras).
 */
export function spurDerRoute(
  route: Pick<Route, "punkte">,
  fahrbahnen: readonly Fahrbahn[],
  kachel: number,
): number | null {
  const gesamt = laenge(route);
  const breiten: number[] = [];
  for (let s = 0; s <= gesamt; s += STICHPROBE) {
    const f = fahrbahnBei(fahrbahnen, lageBei(route, s), kachel);
    if (f && breiteVon(f) > 0) breiten.push(breiteVon(f) / 2);
  }
  const spur = breiten.length > 0 ? Math.min(...breiten) : schmalsteSpur(fahrbahnen);
  // Nie schmaler als eine normale Straße: Auf der Landstraße weichen sich Autos über das Gras aus.
  return spur === null ? null : Math.max(spur, NORMALE_SPUR);
}

/** Echte Länge eines Fahrzeugbilds in Metern. Beispiel: „bus_3“ → 12, „pkw_grey“ → 4,5. */
export function echteLaenge(teil: string): number {
  return ECHTE_LAENGE.find(([anfang]) => teil.startsWith(anfang))?.[1] ?? PKW_METER;
}

/**
 * Dichte (Bildpunkte je Spielpixel) eines Bogens in seiner Spur. Eingaben: Angabe, Bildname, Breite
 * von oben in Bildpunkten, Spurbreite in Spielpixeln. So groß, wie die Spur erlaubt, höchstens echt;
 * Pkw, Pickup und Wohnmobil immer echt (spurfrei).
 * Beispiel: Bus 32 Bildpunkte breit, 90 lang, Spur 24 → 32 / 22 ≈ 1,45 (Länge 62 px); Pkw 63 lang
 * in jeder Spur 63 / 52 ≈ 1,21 (echte Länge 52 px, Breite 26).
 */
export function passendeDichte(
  angabe: Fahrzeugangabe,
  teil: string,
  breite: number,
  spur: number,
): number {
  const lang = angabe.laenge.O ?? angabe.laenge.N ?? angabe.zelle;
  const echt = lang / (echteLaenge(teil) * PIXEL_JE_METER);
  if (spurfrei(teil)) return echt;
  const platz = spur - RAND;
  if (platz <= 0 || breite <= 0) return dichteVon(angabe);
  return Math.max(echt, breite / platz);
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
 * Die Bögen je Route mit passender Dichte (Züge und Routen ohne Fahrbahn unverändert). Eingaben:
 * Szene (geladene Texturen), Bögen nach Teil, Routen, Fahrbahnen, Kachelgröße, Texturschlüssel.
 * Ausgabe: je Routenname die Bögen nach Teil.
 */
export function passeBoegenAn(
  szene: Phaser.Scene,
  boegen: Readonly<Record<string, Fahrzeugbild>>,
  routen: readonly Route[],
  fahrbahnen: readonly Fahrbahn[],
  kachel: number,
  schluessel: (teil: string) => string,
): Map<string, Readonly<Record<string, Fahrzeugbild>>> {
  const breiten = new Map(
    Object.entries(boegen).map(([teil, b]) => [
      teil,
      b.angabe.gleismitte ? null : breiteVonOben(szene, schluessel(teil)),
    ]),
  );
  const jeRoute = new Map<string, Readonly<Record<string, Fahrzeugbild>>>();
  for (const r of routen) {
    const spur = r.art === "zug" ? null : spurDerRoute(r, fahrbahnen, kachel);
    const angepasst = Object.entries(boegen).map(([teil, b]) => {
      const breite = breiten.get(teil) ?? null;
      if (spur === null || breite === null) return [teil, b] as const;
      const dichte = passendeDichte(b.angabe, teil, breite, spur);
      return [teil, { ...b, angabe: { ...b.angabe, dichte } }] as const;
    });
    jeRoute.set(r.name, Object.fromEntries(angepasst));
  }
  return jeRoute;
}
