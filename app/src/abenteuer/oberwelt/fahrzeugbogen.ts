/**
 * Fahrzeugbögen (Format mit S3 abgestimmt, 11.12.2026): je Fahrzeug ein PNG mit 8 Spalten
 * (Richtungen N, NO, O, SO, S, SW, W, NW) mal N Zeilen (Fahrbilder) in quadratischen Zellen, dazu
 * eine JSON-Angabe (Zelle, Fahrbilder, fps, Mitte, Unterkante und Länge je Richtung). Ablage im
 * Paket: `fahrzeuge/<pkw|bus|zug>/<name>.png` und `.json` (skripte/baue-abenteuerpaket.mjs).
 *
 * Rolle im Gesamtbild: reine Regeln (Spalte, Bild, Länge, Vorgabebilder je Art) und das Laden aus
 * dem Paket für verkehrsschicht.ts. Züge sind Ketten: Der Bildname „lok+personenwagen+…“ nennt
 * die Wagen von vorn nach hinten; Kupplung 2 px (S3).
 * Abhängigkeiten: achtrichtung.ts (Typ), paket/paketlader.ts.
 * Beispiel: pkw_blue fährt nach rechts → Spalte 2 (O), Länge 63 px ≈ 3,9 Felder.
 */
import { liesPaketJson, paketdateiAlsAdresseOderNull } from "../paket/paketlader";
import type { Achtrichtung } from "./achtrichtung";

/** Himmelsrichtung einer Spalte im Bogen. */
export type Himmel = "N" | "NO" | "O" | "SO" | "S" | "SW" | "W" | "NW";

/** Die JSON-Angabe zu einem Bogen (Felder wie S3 sie liefert). */
export interface Fahrzeugangabe {
  readonly zelle: number;
  readonly fahrbilder: number;
  readonly fps: number;
  readonly mitte: readonly [number, number];
  readonly unten: Readonly<Partial<Record<Himmel, number>>>;
  readonly laenge: Readonly<Partial<Record<Himmel, number>>>;
}

/** Ein geladener Bogen: Adresse des Bildes und Angabe. */
export interface Fahrzeugbild {
  readonly adresse: string;
  readonly angabe: Fahrzeugangabe;
}

/** Spaltenreihenfolge im Bogen (S3). */
export const SPALTEN: readonly Himmel[] = ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];
/** Ordner im Paket je Fahrzeuggruppe. */
const ORDNER = ["pkw", "bus", "zug"] as const;
/** Kupplung zwischen zwei Wagen eines Zugs (Pixel, S3). */
export const KUPPLUNG_PX = 2;

const HIMMEL: Readonly<Record<Achtrichtung, Himmel>> = {
  oben: "N",
  rechtsOben: "NO",
  rechts: "O",
  rechtsUnten: "SO",
  unten: "S",
  linksUnten: "SW",
  links: "W",
  linksOben: "NW",
};

/**
 * Bilder einer Route ohne eigene `bilder`, je Art (Autor: vereinzelt Verkehr). Dots Auto und
 * andere Story-Fahrzeuge stehen nicht darin: Sie fahren nur, wenn eine Route sie nennt.
 */
export const VORGABEBILDER: Readonly<Record<string, readonly string[]>> = {
  auto: ["pkw_blue", "pkw_green", "pkw_green_2", "pkw_grey", "pkw_orange", "pkw_red"],
  bus: ["bus_1", "bus_2", "bus_3", "bus_4", "bus_5", "bus_6"],
  fernbus: ["fernbus"],
  zug: ["lok+personenwagen+personenwagen", "lok+gueterwagen+gueterwagen+gueterwagen"],
};

/** Die Himmelsrichtung zu einer Fahrrichtung. */
export const himmelVon = (r: Achtrichtung): Himmel => HIMMEL[r];

/** Die Wagen eines Bildnamens von vorn nach hinten („lok+gueterwagen“ → zwei Teile). */
export const teileVon = (bild: string): string[] => bild.split("+");

/**
 * Nummer des Bildes im Bogen (Phaser zählt zeilenweise): Spalte der Richtung, Zeile nach der Zeit.
 * Beispiel: Richtung O, 6 Fahrbilder, 10 fps, 0,35 s → Zeile 3, Bild 3 · 8 + 2 = 26.
 */
export function bildnummer(a: Fahrzeugangabe, r: Achtrichtung, sekunden: number): number {
  const zeile = a.fps > 0 ? Math.floor(sekunden * a.fps) % Math.max(1, a.fahrbilder) : 0;
  return zeile * SPALTEN.length + SPALTEN.indexOf(himmelVon(r));
}

/** Länge eines Wagens in Pixeln, in Fahrtrichtung waagrecht gemessen (O, sonst N, sonst Zelle). */
export function wagenlaenge(a: Fahrzeugangabe): number {
  return a.laenge.O ?? a.laenge.N ?? a.zelle;
}

/**
 * Länge eines ganzen Fahrzeugs in Feldern (Zug: alle Wagen mit Kupplung); null, wenn ein Teil
 * keinen Bogen hat (dann misst die Schicht anders).
 */
export function fahrzeuglaenge(
  bild: string,
  bilder: Readonly<Record<string, Fahrzeugbild>>,
  kachel: number,
): number | null {
  const teile = teileVon(bild).map((t) => bilder[t]);
  if (teile.some((t) => !t)) return null;
  const px = teile.reduce((summe, t) => summe + (t ? wagenlaenge(t.angabe) : 0), 0);
  return (px + KUPPLUNG_PX * (teile.length - 1)) / kachel;
}

/**
 * Lädt die Bögen zu den Bildnamen aus dem Paket (alle Teile, je einmal). Teile ohne Bogen fehlen
 * im Ergebnis (ohne gekaufte Grafik: alle); eine kaputte Angabe meldet die Konsole und fehlt.
 */
export async function ladeFahrzeugbilder(
  namen: readonly string[],
): Promise<Record<string, Fahrzeugbild>> {
  const teile = [...new Set(namen.flatMap(teileVon))];
  const paare = await Promise.all(teile.map(async (t) => [t, await ladeEines(t)] as const));
  return Object.fromEntries(paare.filter((p): p is readonly [string, Fahrzeugbild] => !!p[1]));
}

async function ladeEines(name: string): Promise<Fahrzeugbild | null> {
  for (const ordner of ORDNER) {
    const adresse = await paketdateiAlsAdresseOderNull(`fahrzeuge/${ordner}/${name}.png`);
    if (!adresse) continue;
    try {
      return {
        adresse,
        angabe: await liesPaketJson<Fahrzeugangabe>(`fahrzeuge/${ordner}/${name}.json`),
      };
    } catch (fehler) {
      console.warn(`Fahrzeugbogen ${ordner}/${name}: Angabe fehlt oder ist kaputt`, fehler);
      return null;
    }
  }
  return null;
}
