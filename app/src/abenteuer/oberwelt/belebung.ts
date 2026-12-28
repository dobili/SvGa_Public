/**
 * Belebung der Oberwelt: Statisten und Tiere aus der Objektebene der Tiled-Karte lesen, ihnen
 * Bilder zuordnen, ihre Sätze finden und entscheiden, wann sie da sind.
 *
 * Rolle im Gesamtbild: Reine Logik ohne Phaser (getestet in belebung.test.ts). Die Bewegung steht
 * in belebungsbewegung.ts, das Zeichnen in belebungsschicht.ts. Die Regeln kommen aus
 * docs/spiel/16_Statisten_und_Tiere.md (Abschnitte 3.1 und 5) und dem Auftrag der Runde 7.
 * Bilder: Tiere als `tiere/<art>.png` (pipeline/abenteuer/belebungsbilder.py, Rahmengrößen in
 * TIERBILDER wie dort). Statisten ohne eigenes `bild` bekommen ihr Bild nach der Rolle, schon beim
 * Lesen der Karte (statistenwahl.ts, seit 24.11.2026; vorher gewürfelt aus 40 Vorratsbögen).
 * Beispiel: Objekt „tauben“ (type tier, verhalten ausweichen) → Art „taube“, eine Schar aus drei
 * bis fünf Tauben, Bild „tiere/taube.png“ mit Rahmen 16 × 16.
 */
import { mehrpunktweg, type Mehrpunktweg } from "./laufweg";
import {
  haltungAus,
  liesMenschenzustand,
  liesStandbild,
  liesTierzustand,
  type Menschenzustand,
} from "./figurzustand";
import { blickrichtung, sitzrichtung } from "./sitzrichtung";
import { kennbild, waehleStatistenbilder, type Statistenangabe } from "./statistenwahl";
import { liesRad, type Statistenrad } from "./statistenradgang";
import type { Richtung } from "./szene";

// Der Streuwert wohnt seit dem 24.11.2026 bei der Bildwahl; tiere.ts und rundenaufgaben.ts holen ihn hier.
export { streuwert } from "./statistenwahl";

/**
 * Tageszeit, zu der ein Statist unterwegs ist (Eigenschaft `wann`; ohne Angabe: immer).
 * „arbeit“ (Abendfotos, 1.12.2026): Wer tagsüber arbeitet (Bauarbeiter, Briefträgerin,
 * Marktstand, Landvermesser, Schulklasse), hat um 18 Uhr Feierabend; „tag“ reicht bis 22 Uhr.
 */
export type Tageszeit =
  "morgen" | "tag" | "kinder" | "arbeit" | "abend" | "abendnacht" | "nacht" | "immer";

/** Verhalten eines Tiers (Dokument 16, Abschnitt 5.1). */
export type Tierverhalten =
  | "sitzen"
  | "schlafen"
  | "fliegen"
  | "ausweichen"
  | "flitzen"
  | "folgen"
  | "rennen"
  | "schwimmen"
  // Ruhezustände aus dem Editor (Karteneditor 1.9, figurzustand.ts): Standbild oder Grasen, still.
  | "stehen"
  | "grasen"
  // Huftiere liegen (Kuh, Reh, Hirsch, Ziege; Liegebild von S3, 12.12.2026), statt zu „sitzen“.
  | "liegen";

/** Ein Feld der Karte in Kachelkoordinaten. */
export interface Feld {
  readonly x: number;
  readonly y: number;
}

/** Ein Statist oder ein Tier der Karte, gelesen aus der Objektebene. */
export interface Belebung {
  readonly name: string;
  readonly typ: "statist" | "tier";
  readonly feld: Feld;
  readonly von: Feld;
  readonly bis: Feld;
  readonly wann: Tageszeit;
  /** Textschlüssel des ersten Satzes (nur ansprechbare Statisten), sonst null. */
  readonly sagt: string | null;
  /** Kennung einer Vorführung (Eigenschaft `zeigt`, Dokument 16, 3.4), sonst null. */
  readonly zeigt: string | null;
  /**
   * Bild: Eigenschaft `bild` (etwa „otis“ oder „hund“); bei Statisten ohne sie das Bild nach der
   * Rolle (statistenwahl.ts, etwa „statist.service“). Null nur bei Tieren ohne eigenes Bild.
   */
  readonly bild: string | null;
  readonly verhalten: Tierverhalten;
  /** Blickrichtung eines sitzenden Statisten (Eigenschaft `sitzt`), sonst null; er läuft nicht. */
  readonly sitzt: Richtung | null;
  /** Blickrichtung eines stehenden Statisten (Eigenschaft `blick`, R008); fehlt sie, unten. */
  readonly blick?: Richtung;
  /** Zustand eines Statisten an dieser Stelle (Karteneditor 1.9, figurzustand.ts). */
  readonly haltung?: Menschenzustand;
  /** Der Statist fährt oder schiebt ein Rad (Eigenschaft `rad`, statistenrad.ts). */
  readonly rad?: Statistenrad;
  /** Weiteres Standbild eines Statisten (Kennung, figurzustand.ts). */
  readonly standbild?: string;
  /** Laufweg mit mehreren Punkten (laufweg.ts, `weg`, `wegart`, `halt`); fehlt: von ↔ bis. */
  readonly weg?: Mehrpunktweg;
  /** Folgendes Tier bleibt zwischen `von` und `bis` (Hund auf dem Gehweg, Befund N5, 22.12.2026). */
  readonly revier?: boolean;
}

const VERHALTEN: readonly Tierverhalten[] = [
  "sitzen",
  "schlafen",
  "fliegen",
  "ausweichen",
  "flitzen",
  "folgen",
  "rennen",
  "schwimmen",
  "stehen",
  "grasen",
  "liegen",
];
const TAGESZEITEN: readonly Tageszeit[] = [
  "morgen",
  "tag",
  "kinder",
  "arbeit",
  "abend",
  "abendnacht",
  "nacht",
  "immer",
];
const KACHEL = 16;

interface Tiledobjekt {
  readonly name?: string;
  readonly type?: string;
  readonly x?: number;
  readonly y?: number;
  readonly properties?: readonly { readonly name?: string; readonly value?: unknown }[];
}

/** „24,14“ → { x: 24, y: 14 }; sonst null. */
function liesFeld(text: string | undefined): Feld | null {
  const teile = (text ?? "").split(",").map((t) => Number(t.trim()));
  const [x, y] = teile;
  if (teile.length !== 2 || x === undefined || y === undefined) return null;
  return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
}

/** Eine Eigenschaft eines Tiled-Objekts als Text, sonst undefined. */
function eigenschaft(objekt: Tiledobjekt, name: string): string | undefined {
  const wert = objekt.properties?.find((p) => p.name === name)?.value;
  return typeof wert === "string" && wert.length > 0 ? wert : undefined;
}

/** Ein Objekt mit type statist oder tier als Belebung; andere Objekte → null. */
function alsBelebung(o: Tiledobjekt): Belebung | null {
  if ((o.type !== "statist" && o.type !== "tier") || !o.name) return null;
  const feld = { x: Math.round((o.x ?? 0) / KACHEL), y: Math.round((o.y ?? 0) / KACHEL) };
  const wann = eigenschaft(o, "wann") as Tageszeit | undefined;
  // Zustand an dieser Stelle (Editor 1.9): beim Tier statt des Verhaltens (ruhend bleibt es stehen).
  const tierzustand = o.type === "tier" ? liesTierzustand(eigenschaft(o, "zustand")) : null;
  const verhalten = (tierzustand ?? eigenschaft(o, "verhalten")) as Tierverhalten | undefined;
  const haltung = o.type === "statist" ? liesMenschenzustand(eigenschaft(o, "zustand")) : null;
  const standbild = o.type === "statist" ? liesStandbild(eigenschaft(o, "standbild")) : null;
  const regel = o.type === "statist" ? sitzrichtung(eigenschaft(o, "sitzt")) : null;
  const vorgabe = o.type === "statist" ? blickrichtung(eigenschaft(o, "blick")) : null;
  const sitzt = o.type === "statist" ? haltungAus(haltung, regel, vorgabe).sitzt : null;
  const blick = o.type === "statist" && !sitzt ? (vorgabe ?? regel) : null;
  // Wer sitzt oder ruht, bleibt auf seinem Feld (figurensitz.ts).
  const bleibt =
    sitzt !== null || haltung === "liegt" || (tierzustand && tierzustand !== "schwimmen");
  // Mehrpunktweg nur für Statisten (Freigabe 20.12.2026); von und bis sind dann erster und letzter Punkt.
  const weg = o.type === "statist" && !bleibt ? wegAus(o) : null;
  const rad = o.type === "statist" && !bleibt ? liesRad(eigenschaft(o, "rad")) : null;
  return {
    name: o.name,
    typ: o.type,
    feld,
    von: weg?.punkte[0] ?? (bleibt ? feld : (liesFeld(eigenschaft(o, "von")) ?? feld)),
    bis: weg?.punkte.at(-1) ?? (bleibt ? feld : (liesFeld(eigenschaft(o, "bis")) ?? feld)),
    wann: wann && TAGESZEITEN.includes(wann) ? wann : "immer",
    sagt: o.type === "statist" ? (eigenschaft(o, "sagt") ?? null) : null,
    zeigt: o.type === "statist" ? (eigenschaft(o, "zeigt") ?? null) : null,
    bild: eigenschaft(o, "bild") ?? null,
    // Unbekanntes Verhalten (etwa „wirbeln“ beim Staubteufel) steht still wie „sitzen“.
    verhalten: verhalten && VERHALTEN.includes(verhalten) ? verhalten : "sitzen",
    sitzt,
    ...(blick ? { blick } : {}),
    ...(haltung ? { haltung } : {}),
    ...(standbild ? { standbild } : {}),
    ...(rad ? { rad } : {}),
    ...(weg ? { weg } : {}),
    ...(o.type === "tier" && eigenschaft(o, "revier") === "ja" ? { revier: true } : {}),
  };
}

/** Mehrpunktweg aus `weg`, `wegart`, `halt` (laufweg.ts), sonst null. */
function wegAus(o: Tiledobjekt): Mehrpunktweg | null {
  return mehrpunktweg(eigenschaft(o, "weg"), eigenschaft(o, "wegart"), eigenschaft(o, "halt"));
}

/** Was die Bildwahl von einem Statisten wissen muss (statistenwahl.ts). */
function angabeVon(o: Tiledobjekt, b: Belebung): Statistenangabe {
  return {
    name: b.name,
    feld: b.feld,
    tun: eigenschaft(o, "tun") ?? "",
    bild: b.bild,
    rolle: eigenschaft(o, "rolle") ?? null,
    sitzt: b.sitzt !== null,
  };
}

/**
 * Alle Statisten und Tiere einer Tiled-Karte (Objekte mit type statist oder tier, gleich in
 * welcher Objektebene). Eigenschaften `von`/`bis` als „x,y“; fehlen sie, gilt das eigene Feld.
 * Statisten ohne Eigenschaft `bild` bekommen hier ihr Bild nach der Rolle (Name, `tun`, `rolle`),
 * für die ganze Karte auf einmal, damit dasselbe Bild nicht zweimal nebeneinander steht.
 * Beispiel: „empfangsdame“ in der Akademie → bild „statist.konzern“.
 */
export function liesBelebung(karte: object): Belebung[] {
  const ebenen = (karte as { layers?: readonly { objects?: readonly Tiledobjekt[] }[] }).layers;
  const paare = (ebenen ?? []).flatMap((e) =>
    (e.objects ?? []).flatMap((o) => {
      const b = alsBelebung(o);
      return b ? [{ o, b }] : [];
    }),
  );
  const statisten = paare.filter((p) => p.b.typ === "statist");
  const bilder = waehleStatistenbilder(statisten.map((p) => angabeVon(p.o, p.b)));
  const bildVon = new Map(statisten.map((p, i) => [p.b, bilder[i] ?? null]));
  return paare.map((p) => (bildVon.has(p.b) ? { ...p.b, bild: bildVon.get(p.b) ?? null } : p.b));
}

/** Stunden [von, bis) je Tageszeit; ein Bereich über Mitternacht hat bis < von. */
const STUNDEN: Readonly<Record<Exclude<Tageszeit, "immer">, readonly [number, number]>> = {
  morgen: [5, 12],
  tag: [6, 22],
  // Kinder (Befund D7, 22.12.2026): Um 6 Uhr spielten sie im Dunkeln auf dem Spielplatz. Ende wie in
  // den Tagesabläufen, wo Kinder ab 21 Uhr zu Hause sind.
  kinder: [8, 21],
  // Feierabend wie in den Tagesabläufen (tagesablaeufe.json: ab 16 Uhr gehen die ersten).
  arbeit: [6, 18],
  abend: [16, 24],
  // Durch bis zum Morgen: die Nacht der Kreidespringer (Mo spielt bis fünf, 24.12.2026).
  abendnacht: [16, 6],
  nacht: [20, 6],
};

/**
 * Ist ein Statist zu dieser Stunde unterwegs? Die Stunde kommt seit dem 22.11.2026 aus der Spieluhr
 * (regeln/spieluhr.ts), beim Aufbau der Karte; ohne Angabe die Uhr des Geräts. Die Bereiche sind großzügig (Tag 6 bis 22 Uhr), damit die Karten am Abend nicht leer
 * wirken (Entscheidung von mittel-2 in Runde 7, Widerspruch genügt).
 * Beispiel: wann „morgen“ um 9 Uhr → true, um 14 Uhr → false; „arbeit“ um 19 Uhr → false;
 * „immer“ → true.
 */
export function passtZurStunde(wann: Tageszeit, stunde: number): boolean {
  if (wann === "immer") return true;
  const [von, bis] = STUNDEN[wann];
  return von < bis ? stunde >= von && stunde < bis : stunde >= von || stunde < bis;
}

/** So viele weitere Sätze (`.1` bis `.9`) sucht die App je Statist. */
const HOECHSTENS_SAETZE = 9;

/**
 * Die Sätze eines Statisten in der Reihenfolge des Ansprechens: der Schlüssel selbst (wenn es ihn
 * gibt), dann die vorhandenen unter `.1` bis `.9`. Lücken werden übersprungen: Die Helfer schreiben
 * den ersten Satz unter den Grundschlüssel und weitere als `.2`, `.3` (Dokument 16, Abschnitt 3.1).
 * Beispiel: „statist.x.a“ mit Texten für „statist.x.a“ und „statist.x.a.2“ → beide, in dieser Folge.
 */
export function saetzeVon(schluessel: string, gibt: (s: string) => boolean): string[] {
  const saetze = gibt(schluessel) ? [schluessel] : [];
  for (let i = 1; i <= HOECHSTENS_SAETZE; i++) {
    if (gibt(`${schluessel}.${i}`)) saetze.push(`${schluessel}.${i}`);
  }
  return saetze;
}

/** Der Satz beim n-ten Ansprechen (ab 0), reihum; null ohne Sätze. */
export function satzBeim(saetze: readonly string[], besuch: number): string | null {
  if (saetze.length === 0) return null;
  return saetze[besuch % saetze.length] ?? null;
}

/**
 * Pfad des Statistenbilds im Paket. `liesBelebung` hat das Bild schon bestimmt (Eigenschaft `bild`
 * oder die Wahl nach der Rolle); fehlt es (ein einzeln gebauter Eintrag, etwa im Test), wählt die
 * Rolle allein nach dem Namen.
 * Beispiel: bild „statist.service“ → „figuren/statist.service.png“; nur Name „bauarbeiter“ →
 * „figuren/statist.arbeiter.png“.
 */
export function statistenbild(b: Pick<Belebung, "name" | "bild">): string {
  const feld = { x: 0, y: 0 };
  const angabe = { name: b.name, feld, tun: "", bild: b.bild, rolle: null, sitzt: false };
  return `figuren/${b.bild ?? waehleStatistenbilder([angabe])[0]}.png`;
}

/**
 * Porträtname eines Statisten für die Sprechblase: der Typ seines Bildes auf der Karte.
 * Warum: Jeder Typ hat ein eigenes Gemini-Porträt (`portraets/gross/<typ>.png`, 28.11.2026); die
 * alten Vorratsbögen statist-01 bis statist-40 sind Kopien eines Typs und finden so dessen Porträt.
 * Beispiel: bild „statist-07“ → „statist.kindA“; bild „statist.service“ → „statist.service“.
 */
export function statistenportraet(b: Pick<Belebung, "name" | "bild">): string {
  const bild = statistenbild(b)
    .replace(/^figuren\//, "")
    .replace(/\.png$/, "");
  return kennbild(bild);
}

/** Was ein Statist beim Ansprechen sagt: Schlüssel des Satzes und der Antwort Ambroses. */
export interface Statistensatz {
  readonly satz: string;
  /** Ambroses Antwort (`<sagt>.ambrose`), wenn es eine gibt (höchstens bei jedem fünften). */
  readonly ambrose: string | null;
}

/**
 * Der Satz beim n-ten Ansprechen (ab 0) und Ambroses Antwort; null ohne Satz in den Texten.
 * Beispiel: sagt „statist.rivertonAussen.taubenmann“, zweites Ansprechen → „….taubenmann.1“,
 * dazu „….taubenmann.ambrose“, wenn dieser Text existiert.
 */
export function statistensatz(
  sagt: string,
  besuch: number,
  gibt: (s: string) => boolean,
): Statistensatz | null {
  const satz = satzBeim(saetzeVon(sagt, gibt), besuch);
  if (!satz) return null;
  return { satz, ambrose: gibt(`${sagt}.ambrose`) ? `${sagt}.ambrose` : null };
}
