/**
 * Vordergrund von Sitz- und Liegemöbeln (Wunsch des Autors, 23.11.2026): Wer sitzt oder liegt, wird
 * vom vorderen Teil seines Möbels verdeckt. Das Möbelbild wird dafür ein zweites Mal über die Figur
 * gezeichnet, aber nur ein Ausschnitt davon:
 * - Sitzen (Stuhl, Hocker, Bank, Sessel, Sofa), je nach Blick (Korrektur nach Fotos des Hauptchats,
 *   23.11.2026, Clubraum: seitlich deckte 0,55 den ganzen Rumpf):
 *   - „unten“ (zum Betrachter): nichts davor, die Füße baumeln vor dem Möbel.
 *   - „links“/„rechts“: nur, was UNTER der Sitzfläche liegt (Beine, Unterkante als 1-px-Kante). Die
 *     Figur sitzt auf der Sitzfläche, die Lehne steht hinter ihr; Rumpf und Oberschenkel bleiben
 *     frei. Die Grenze kommt aus den Pixeln (sitzunterkante), sonst VORGABE_SEITE.
 *   - „oben“ (Rücken zum Betrachter): die Lehne vor dem Rücken, ab dem Anteil `ab` (VORGABE_AB) der
 *     sichtbaren Höhe; der obere Teil der Lehne bleibt frei, damit der Kopf darüber ragt. Zwischen
 *     den Streben scheint der Rücken durch (Wunsch des Autors, 9.12.2026, Kantine Ironwood: der
 *     Schichtarbeiter verdeckte die Lehne ganz): Katalog `vordergrund.luecken`, Rechtecke im Rahmen,
 *     an denen das Bild die Sitzfläche hinter der Lehne zeigt; dort bleibt der Ausschnitt offen.
 * - Liegen im Bett: die Decke über die ganze Länge bis auf die Kopfseite; Kopf und Kissen bleiben
 *   frei. Die Figur selbst wird an der Decke abgeschnitten (kopfausschnitt): Gekippt ist sie breiter
 *   als das Bett, und über der Decke ragte ihre Schulter heraus (Befund 34 des Autors, 1.1.2027).
 *
 * Warum so: Im Diner lag das Bild einer Sitzenden ganz über dem Tresenhocker; im Bett lag der Held auf
 * der Decke statt darunter. Ein zweites, beschnittenes Bild braucht keine eigenen Grafiken und gilt
 * für alle Möbel. Über einem leeren Möbel deckt sich der Ausschnitt mit dem Bild darunter und ist
 * unsichtbar; darum bleibt er stehen, wenn die Figur aufsteht (beim Bett wird er entfernt, weil seine
 * Tiefe an der Liegenden hängt).
 *
 * Die Grenze kommt aus dem sichtbaren Teil des Bildes (sitzumriss.ts): `ab` ist der Anteil der
 * sichtbaren Höhe von oben, ab dem der Vordergrund beginnt; `kopf` der Anteil der sichtbaren Breite,
 * der an der Kopfseite frei bleibt. Beides je Möbelart vorgegeben (VORGABE_AB, VORGABE_KOPF) und je
 * Möbel im Katalog oder an der Karte von Hand einstellbar (`vordergrund: { ab, kopf }`; ab 1 heißt:
 * kein Vordergrund).
 * Rolle im Gesamtbild: figurensitz.ts (Sitzende), fuehrungsschicht.ts (Liegende), moebel.ts merkt
 * sich die Bilder; dieselben Regeln rechnet pipeline/abenteuer/verdeckung.py für die Vorschau.
 */
import type Phaser from "phaser";
import type { Umriss } from "./sitzplatz";
import { kopfseiteDesBetts } from "./sitzrichtung";
import type { Richtung } from "./szene";

/** Einstellung im Katalog oder an der Karte (moebel.json, Eigenschaft `vordergrund`). */
export interface Vordergrundangabe {
  readonly ab?: number;
  /** Grenze bei seitlichem Blick als Anteil der sichtbaren Höhe (statt der gemessenen Unterkante). */
  readonly seite?: number;
  readonly kopf?: number;
  /** Lücken zwischen den Streben einer Lehne: [x, y, Breite, Höhe] in Pixeln des Rahmens. */
  readonly luecken?: readonly Luecke[];
}

/** Ein Rechteck im Rahmen des Möbelbilds: x, y, Breite, Höhe (Pixel). */
export type Luecke = readonly [number, number, number, number];

/** Ab diesem Anteil der sichtbaren Höhe (von oben) verdeckt ein Sitzmöbel die Figur. */
export const VORGABE_AB: Readonly<Record<string, number>> = {
  stuhl: 0.55,
  hocker: 0.45,
  bank: 0.55,
  sessel: 0.6,
  sofa: 0.6,
  couch: 0.6,
};
/** Ohne bekannte Art (nur am Namen erkannt). */
export const VORGABE_AB_SONST = 0.55;
/** Seitlicher Blick ohne messbare Sitzfläche: ab diesem Anteil (etwa die Unterkante der Sitzfläche). */
export const VORGABE_SEITE = 0.8;
/** Eine Zeile zählt zur Sitzfläche, wenn mindestens dieser Anteil der sichtbaren Breite deckt. */
export const SITZFLAECHE_BREIT = 0.6;
/** So viele breite Zeilen hintereinander bilden eine Sitzfläche (eine Querstrebe ist nur eine). */
export const SITZFLAECHE_ZEILEN = 2;
/** Ab dieser Deckkraft (0–255) zählt ein Pixel (wie sitzumriss.ts). */
const DECKT_AB = 40;
/** Kanäle je Pixel (RGBA) und Lage der Deckkraft. */
const KANAELE = 4;
const DECKKRAFT = 3;
/** Anteil der Bettbreite an der Kopfseite, der frei bleibt (Kopf und Kissen). */
export const VORGABE_KOPF = 0.3;
/** So weit liegt der Vordergrund in der Tiefe über der Figur: Sitz plus Vordergrund bleibt unter dem Heben der Gehenden davor (sitzplatz.ts SITZ_TIEFENABSTAND). */
export const VORDERGRUND_ABSTAND = 0.002;
/** Ein Anteil von 1 oder mehr: kein Vordergrund. */
const GANZ = 1;

/** Zahl der deckenden Pixel einer Zeile innerhalb des sichtbaren Teils. */
function deckendeInZeile(daten: ArrayLike<number>, breite: number, y: number, s: Umriss): number {
  let zahl = 0;
  for (let x = s.x; x < s.x + s.breite; x += 1) {
    if ((daten[(y * breite + x) * KANAELE + DECKKRAFT] ?? 0) >= DECKT_AB) zahl += 1;
  }
  return zahl;
}

/**
 * Unterste Zeile der Sitzfläche im Rahmen, aus den Pixeln: von unten das erste Band aus mindestens
 * SITZFLAECHE_ZEILEN breiten Zeilen (SITZFLAECHE_BREIT der sichtbaren Breite), davon die unterste.
 * Warum ein Band: Eine Querstrebe zwischen den Beinen ist breit, aber nur eine Zeile hoch. Warum von
 * unten: Eine Bank von vorn hat oben eine breite Lehne; gemeint ist die Sitzfläche darunter.
 * Eingaben: RGBA-Daten des Rahmens, seine Breite, der sichtbare Teil. Ausgabe: Zeile oder null.
 * Beispiel: Schulstuhl von der Seite (Lehnenstange links, Sitzblock Zeilen 11 bis 13) → 13.
 */
export function sitzunterkante(
  daten: ArrayLike<number>,
  breite: number,
  sichtbar: Umriss,
): number | null {
  const noetig = sichtbar.breite * SITZFLAECHE_BREIT;
  let band = 0;
  for (let y = sichtbar.y + sichtbar.hoehe - 1; y >= sichtbar.y; y -= 1) {
    band = deckendeInZeile(daten, breite, y, sichtbar) >= noetig ? band + 1 : 0;
    if (band >= SITZFLAECHE_ZEILEN) return y + SITZFLAECHE_ZEILEN - 1;
  }
  return null;
}

/** Erste verdeckende Zeile bei seitlichem Blick: Katalog `seite`, gemessene Unterkante, Vorgabe. */
function seitengrenze(sichtbar: Umriss, angabe?: Vordergrundangabe, unterkante?: number | null) {
  if (angabe?.seite !== undefined) return Math.round(sichtbar.y + sichtbar.hoehe * angabe.seite);
  return unterkante ?? Math.round(sichtbar.y + sichtbar.hoehe * VORGABE_SEITE);
}

/**
 * Ausschnitt (im Rahmen des Möbelbilds), der eine Sitzende verdeckt, oder null (Regel je Blick im
 * Dateikopf). `unterkante` ist die gemessene unterste Zeile der Sitzfläche (sitzunterkante); sie
 * bleibt als 1-px-Kante im Ausschnitt.
 * Beispiel: Stuhl, sichtbar 3, 1, 12 × 21, Blick „oben“ → ab Zeile 1 + 21 × 0,55 = 13 bis 22;
 * Blick „rechts“ mit Unterkante 13 → Zeilen 13 bis 22, der Rumpf darüber bleibt frei.
 */
export function sitzausschnitt(
  sichtbar: Umriss,
  art: string | undefined,
  richtung: Richtung,
  angabe?: Vordergrundangabe,
  unterkante?: number | null,
): Umriss | null {
  const ab = angabe?.ab ?? (art ? VORGABE_AB[art] : undefined) ?? VORGABE_AB_SONST;
  if (richtung === "unten" || ab >= GANZ) return null;
  const oben =
    richtung === "oben"
      ? Math.round(sichtbar.y + sichtbar.hoehe * ab)
      : seitengrenze(sichtbar, angabe, unterkante);
  const unten = sichtbar.y + sichtbar.hoehe;
  if (oben >= unten) return null;
  return { x: sichtbar.x, y: oben, breite: sichtbar.breite, hoehe: unten - oben };
}

/**
 * Ausschnitt eines Betts (im Rahmen), der eine Liegende zudeckt: alles bis auf die Kopfseite.
 * `kopfseite` gilt im Rahmen, also vor einem Spiegeln (fuehrungsschicht.ts rechnet das um).
 * Beispiel: sichtbar 0, 4, 32 × 20, Kopf links → x 10 bis 32 (Kopf und Kissen frei).
 */
export function bettausschnitt(
  sichtbar: Umriss,
  kopfseite: "links" | "rechts",
  angabe?: Vordergrundangabe,
): Umriss | null {
  const anteil = angabe?.kopf ?? VORGABE_KOPF;
  if (anteil >= GANZ) return null;
  const frei = Math.round(sichtbar.breite * anteil);
  const x = kopfseite === "links" ? sichtbar.x + frei : sichtbar.x;
  return { x, y: sichtbar.y, breite: sichtbar.breite - frei, hoehe: sichtbar.hoehe };
}

/**
 * Der Teil einer Liegenden, der neben der Decke sichtbar bleibt (Kopf und Hals), im Rahmen ihres
 * Bildes. `grenze` ist der Rand der Decke in Weltpixeln von der Bildmitte aus, `gekippt` heißt: das
 * Standbild liegt um eine Vierteldrehung, der Kopf (oben im Rahmen) zeigt zur Kopfseite.
 * Beispiel: gekippt, 32 × 32, Maßstab 2/3, Kopf links, Grenze −4 → Zeilen 0 bis 10.
 */
export function kopfausschnitt(
  rahmen: { readonly breite: number; readonly hoehe: number },
  massstab: number,
  gekippt: boolean,
  kopfseite: "links" | "rechts",
  grenze: number,
): Umriss {
  const laenge = gekippt ? rahmen.hoehe : rahmen.breite;
  const zumKopf = kopfseite === "links" ? grenze : -grenze;
  const frei = Math.min(laenge, Math.max(0, Math.round(laenge / 2 + zumKopf / massstab)));
  if (gekippt) return { x: 0, y: 0, breite: rahmen.breite, hoehe: frei };
  return { x: kopfseite === "links" ? 0 : laenge - frei, y: 0, breite: frei, hoehe: rahmen.hoehe };
}

/** Ein gemerktes Möbelbild mit Angaben für den Vordergrund. */
export interface Moebelbild {
  readonly bild: Phaser.GameObjects.Image;
  /** Name im Katalog (die Kopfseite eines Betts steht im Namen, sitzrichtung.ts). */
  readonly name: string;
  readonly art?: string;
  /** Katalogangabe `ende` (Kopfende eines Betts ohne Kopfseite im Namen). */
  readonly ende?: string;
  readonly angabe?: Vordergrundangabe;
  /** Sichtbarer Teil im Rahmen (sitzumriss.ts), oder null. */
  readonly sichtbar: () => Umriss | null;
  /** Unterste Zeile der Sitzfläche im Rahmen (sitzunterkante), oder null; für den seitlichen Blick. */
  readonly unterkante?: () => number | null;
  /** Bildpunkte je Spielpixel (feinbild.ts); die Lücken im Katalog gelten fürs einfache Bild. */
  readonly fein?: number;
}

const bilderJeSzene = new WeakMap<Phaser.Scene, Map<string, Moebelbild>>();

/** Schlüssel eines Möbels der Karte (Name und Lage). Beispiel: „Stuhl@85,117“. */
export function moebelschluessel(name: string, x: number, y: number): string {
  return `${name}@${x},${y}`;
}

/** Merkt sich das Bild eines Möbels (moebel.ts, stelleMoebelAuf). */
export function merkeMoebelbild(
  szene: Phaser.Scene,
  schluessel: string,
  eintrag: Moebelbild,
): void {
  const bilder = bilderJeSzene.get(szene) ?? new Map<string, Moebelbild>();
  bilder.set(schluessel, eintrag);
  bilderJeSzene.set(szene, bilder);
}

/** Das gemerkte Bild eines Möbels, oder undefined. */
export function moebelbild(szene: Phaser.Scene, schluessel: string): Moebelbild | undefined {
  return bilderJeSzene.get(szene)?.get(schluessel);
}

/**
 * Die gemerkten Möbelbilder einer Art, die noch stehen (Lichtkegel durchs Fenster für
 * lampenschein.ts). Beispiel: Dachboden Maple Falls, Art „licht“ → das Bild von mf12Lichtkegel.
 */
export function moebelbilderDerArt(szene: Phaser.Scene, art: string): Phaser.GameObjects.Image[] {
  const bilder = [...(bilderJeSzene.get(szene)?.values() ?? [])];
  return bilder.filter((e) => e.art === art && e.bild.active).map((e) => e.bild);
}

/** Waagerechte Stücke von [von, bis) ohne die Spannen in `weg` (sortiert, ohne Überlappung). */
function ohneSpannen(von: number, bis: number, weg: readonly (readonly [number, number])[]) {
  const stuecke: [number, number][] = [];
  let x = von;
  for (const [a, b] of [...weg].sort((p, q) => p[0] - q[0])) {
    if (a > x) stuecke.push([x, Math.min(a, bis)]);
    x = Math.max(x, b);
  }
  if (x < bis) stuecke.push([x, bis]);
  return stuecke.filter(([a, b]) => b > a);
}

/**
 * Teilt einen Ausschnitt in Rechtecke ohne die Lücken (Streifen je Zeilenband zwischen den Kanten
 * der Lücken). Warum: Phaser beschneidet ein Bild nur auf ein Rechteck; eine Lehne mit Lücke wird so
 * zu mehreren Bildern.
 * Eingaben: Ausschnitt im Rahmen, Lücken (Katalog). Ausgabe: Rechtecke, zusammen der Ausschnitt ohne
 * die Lücken; ohne Lücken der Ausschnitt selbst.
 * Beispiel: Schulstuhl von hinten, Ausschnitt 1, 14, 14 × 11, Lücke [4, 17, 8, 1] → Zeilen 14 bis 16
 * ganz, Zeile 17 links 1–3 und rechts 12–14, Zeilen 18 bis 24 ganz.
 */
export function ohneLuecken(a: Umriss, luecken: readonly Luecke[] = []): Umriss[] {
  const unten = a.y + a.hoehe;
  const kanten = new Set([a.y, unten]);
  for (const [, y, , h] of luecken) {
    for (const k of [y, y + h]) if (k > a.y && k < unten) kanten.add(k);
  }
  const zeilen = [...kanten].sort((p, q) => p - q);
  const teile: Umriss[] = [];
  for (let i = 0; i + 1 < zeilen.length; i += 1) {
    const [y0, y1] = [zeilen[i] ?? 0, zeilen[i + 1] ?? 0];
    const weg = luecken
      .filter(([, y, , h]) => y <= y0 && y + h >= y1)
      .map(([x, , b]) => [x, x + b] as const);
    for (const [x0, x1] of ohneSpannen(a.x, a.x + a.breite, weg)) {
      teile.push({ x: x0, y: y0, breite: x1 - x0, hoehe: y1 - y0 });
    }
  }
  return teile;
}

/** Ein beschnittenes Doppel des Möbelbilds (gleiche Lage, Drehung, Spiegelung, Deckkraft). */
function doppel(bild: Phaser.GameObjects.Image, teil: Umriss, tiefe: number) {
  return bild.scene.add
    .image(bild.x, bild.y, bild.texture.key, bild.frame.name)
    .setOrigin(bild.originX, bild.originY)
    .setScale(bild.scaleX, bild.scaleY)
    .setFlipX(bild.flipX)
    .setAngle(bild.angle)
    .setAlpha(bild.alpha)
    .setCrop(teil.x, teil.y, teil.breite, teil.hoehe)
    .setDepth(tiefe);
}

/**
 * Legt den Ausschnitt eines Möbelbilds als zweites Bild in der Tiefe `tiefe` darüber: gleiche Lage,
 * Drehung, Spiegelung und Deckkraft, nur beschnitten; mit Lücken (Katalog) als mehrere Stücke.
 * Ausgabe: das erste Stück (die übrigen verschwinden mit ihm), oder null ohne Ausschnitt.
 */
export function legeAusschnitt(
  eintrag: Moebelbild,
  ausschnitt: Umriss | null,
  tiefe: number,
): Phaser.GameObjects.Image | null {
  if (!ausschnitt || ausschnitt.breite <= 0 || ausschnitt.hoehe <= 0) return null;
  const fein = eintrag.fein ?? 1;
  const luecken = eintrag.angabe?.luecken?.map(
    (l) => l.map((z) => Math.round(z * fein)) as unknown as Luecke,
  );
  const [erstes, ...weitere] = ohneLuecken(ausschnitt, luecken);
  if (!erstes) return null;
  const haupt = doppel(eintrag.bild, erstes, tiefe);
  // Die Stücke neben einer Lücke gehen mit dem ersten (zerstoere, Aufstehen, Kartenwechsel).
  const neben = weitere.map((teil) => doppel(eintrag.bild, teil, tiefe));
  if (neben.length > 0) haupt.once("destroy", () => neben.forEach((b) => b.destroy()));
  return haupt;
}

/** Datenschlüssel an der Figur: die Decke über der Liegenden. */
const DECKE = "bettdecke";
/** Betten erkennt man am Namen (wie fuehrungsschicht.ts). */
const BETT = /Bett/;

/** Das Bett unter einem Punkt der Karte (gemerktes Bild, dessen Fläche den Punkt enthält). */
export function bettUnter(szene: Phaser.Scene, x: number, y: number): Moebelbild | undefined {
  for (const eintrag of bilderJeSzene.get(szene)?.values() ?? []) {
    if (BETT.test(eintrag.name) && eintrag.bild.getBounds().contains(x, y)) return eintrag;
  }
  return undefined;
}

/**
 * Kopfseite des Betts unter (x, y) in der Welt (gespiegelt vertauscht), oder null ohne Bett oder
 * ohne Angabe. Beispiel: Oma Ruths iw5BettLila („ende: west“) → "links".
 */
export function kopfseiteUnter(
  szene: Phaser.Scene,
  x: number,
  y: number,
): "links" | "rechts" | null {
  const eintrag = bettUnter(szene, x, y);
  return eintrag ? kopfseiteDesBetts(eintrag.name, eintrag.bild.flipX, eintrag.ende) : null;
}

/** Entfernt die Decke über einer Figur (beim Aufstehen oder neuen Stellen). */
export function nimmDeckeWeg(figur: Phaser.GameObjects.Sprite): void {
  if (!figur.getData(DECKE)) return;
  zerstoere(figur.getData(DECKE));
  figur.setData(DECKE, null);
  figur.setCrop();
}

/**
 * Entfernt ein gemerktes Zusatzbild (Decke, Sitzvordergrund), falls es eines ist. Ohne Laufzeitbezug
 * auf Phaser, damit reine Regeln wie sitzplatz.ts diese Datei in Tests ohne Browser laden können.
 */
export function zerstoere(bild: unknown): void {
  const zerstoerbar = bild as { destroy?: unknown } | null | undefined;
  if (typeof zerstoerbar?.destroy === "function")
    (zerstoerbar as { destroy: () => void }).destroy();
}

/**
 * Deckt eine Liegende zu: das Bettbild unter (x, y) ein zweites Mal über ihr, ohne die Kopfseite
 * (bettausschnitt). Die Kopfseite zählt im Rahmen, also vor dem Spiegeln; ohne Angabe im Namen gilt
 * `vorgabe` (wie beim Liegebild). Ohne Bett geschieht nichts. Beispiel: Held im Dachboden.
 */
export function deckeZu(
  figur: Phaser.GameObjects.Sprite,
  x: number,
  y: number,
  vorgabe: "links" | "rechts",
): void {
  nimmDeckeWeg(figur);
  const eintrag = figur.scene ? bettUnter(figur.scene, x, y) : undefined;
  const sichtbar = eintrag?.sichtbar();
  if (!eintrag || !sichtbar) return;
  const seite = kopfseiteDesBetts(eintrag.name, false, eintrag.ende) ?? vorgabe;
  const ausschnitt = bettausschnitt(sichtbar, seite, eintrag.angabe);
  const decke = legeAusschnitt(eintrag, ausschnitt, figur.depth + VORDERGRUND_ABSTAND);
  figur.setData(DECKE, decke);
  if (!ausschnitt || !decke) return;
  const bett = eintrag.bild.getBounds();
  const dichte = bett.width / eintrag.bild.frame.width;
  const gespiegelt = eintrag.bild.flipX;
  const rand = seite === "links" ? ausschnitt.x : ausschnitt.x + ausschnitt.breite;
  const grenze = gespiegelt ? bett.right - rand * dichte : bett.x + rand * dichte;
  const rahmen = { breite: figur.frame.width, hoehe: figur.frame.height };
  const kopf = (seite === "links") !== gespiegelt ? "links" : "rechts"; // in der Welt
  const mitte = grenze - figur.getCenter().x; // nicht figur.x (rueckeAnsKopfende)
  const frei = kopfausschnitt(rahmen, figur.scaleX, figur.rotation !== 0, kopf, mitte);
  figur.setCrop(frei.x, frei.y, frei.breite, frei.hoehe);
}

/**
 * Legt den Vordergrund eines Sitzmöbels (Lage aus sitzplatz.ts) über eine Sitzende oder ein
 * ruhendes Tier (Blick „links“, also nur unter der Sitzfläche): Ausschnitt nach sitzausschnitt, Tiefe
 * knapp über der Sitzenden. Ausgabe: das Bild
 * oder null (kein Möbel, kein gemerktes Bild, Blick zum Betrachter).
 */
export function legeSitzausschnitt(
  szene: Phaser.Scene,
  lage: { readonly moebel?: string; readonly tiefe: number },
  richtung: Richtung,
): Phaser.GameObjects.Image | null {
  const eintrag = lage.moebel ? moebelbild(szene, lage.moebel) : undefined;
  const sichtbar = eintrag?.sichtbar();
  if (!eintrag || !sichtbar) return null;
  const unterkante = richtung === "oben" ? null : (eintrag.unterkante?.() ?? null);
  const ausschnitt = sitzausschnitt(sichtbar, eintrag.art, richtung, eintrag.angabe, unterkante);
  return legeAusschnitt(eintrag, ausschnitt, lage.tiefe + VORDERGRUND_ABSTAND);
}
