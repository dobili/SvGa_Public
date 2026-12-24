/**
 * Routen des Verkehrs (Wunsch des Autors, 11.12.2026: Autos, Busse und Züge fahren über die Karten):
 * Lesen aus der Tiled-Karte, Geometrie (Strecke, Lage, Richtung) und die Dichte je Route.
 *
 * Rolle im Gesamtbild: reine Regeln für verkehr.ts (Fahrzeuge) und verkehrsschicht.ts (Phaser).
 * Der Kartenbau (pipeline/abenteuer/kartenverkehr.py) schreibt jede Route der Szene (`verkehr`)
 * als Objekt `type: "verkehr"` mit den Eigenschaften `route` („x,y;x,y;…“ in Feldern), `art`,
 * `dichte`, `tempo`, `bilder`, `takt` („min,max“ in Sekunden), `halt` („x,y“), `wenn`, `gegen`,
 * `klang` (Geräusch der Vorbeifahrt, vorbeifahrt.ts), `nur_bei` („von,bis“ in Spalten), `steht` (Bedingung: Story-Fahrzeug steht beim Betreten am Halt; regeln/figurbedingung.ts setzt
 * sie beim Laden auf „true“ oder entfernt sie).
 * Abhängigkeiten: achtrichtung.ts, ausloeserebene.ts (Tiledobjekt), belebung.ts (Feld).
 * Beispiel: Route [[0,21],[30,21]] → Länge 30 Felder, Lage nach 10 Feldern (10, 21), Richtung rechts.
 */
import type { Achtrichtung } from "./achtrichtung";
import type { Tiledobjekt } from "./ausloeserebene";
import type { Feld } from "./belebung";

/** Wie dicht eine Route befahren ist (Autor: Stadt und Land wenig, Highway viel). */
export type Dichte = "stadt" | "land" | "highway";

/** Vorgaben je Dichte: Takt in Sekunden (zufällig im Bereich), höchstens so viele Fahrzeuge zugleich. */
export const DICHTEN: Readonly<
  Record<Dichte, { readonly takt: readonly [number, number]; readonly hoechstens: number }>
> = {
  stadt: { takt: [60, 120], hoechstens: 2 },
  land: { takt: [60, 120], hoechstens: 2 },
  highway: { takt: [6, 16], hoechstens: 6 },
};

/** Tempo in Feldern je Sekunde, wenn die Szene keines nennt (der Held geht etwa 3,5). */
const TEMPO_VORGABE = 4;

/** Eine Route des Verkehrs. */
export interface Route {
  readonly name: string;
  readonly art: string;
  readonly punkte: readonly Feld[];
  /** Bogenhalbmesser je Punkt in Feldern (Eckpunkt „x,y,r“; 0: spitze Ecke), verkehrsbogen.ts. */
  readonly radien: readonly number[];
  readonly dichte: Dichte;
  readonly takt: readonly [number, number];
  readonly hoechstens: number;
  readonly tempo: number;
  readonly bilder: readonly string[];
  readonly halt: Feld | null;
  readonly wenn: string | null;
  /** Gegenverkehr auf einer eigenen Spur, um so viele Felder versetzt (0: keiner). */
  readonly gegen: number;
  /** Nur Story-Fahrten (`#fahrzeug:ROUTE>…`, fahrzeugregie.ts), kein Takt: Fernbus, Morgenzug. */
  readonly story?: boolean;
  /** Steht beim Betreten schon am Halt, bis `#fahrzeug:ROUTE>abfahrt` (Wunsch S2, 19.12.2026). */
  readonly stehtAmHalt?: boolean;
  /** Geräusch, das jedes Fahrzeug der Route beim Vorbeifahren macht (vorbeifahrt.ts). */
  readonly klang?: string;
  /**
   * Im Takt kommt nur ein Fahrzeug, wenn die Bildmitte zwischen diesen Spalten liegt; geht der Held
   * hinaus, verschwindet es, sobald es außer Sicht ist. Bahndamm: Die
   * S-Kurve im Osten ist für die langen Wagen zu eng, dort sähe man sie neben dem Gleis (23.12.2026).
   */
  readonly nurBei?: readonly [number, number];
  /**
   * Endpunkt oder Anfang liegt auf der Karte (Station, Sackgasse), nicht jenseits des Rands
   * (verkehrsschicht.ts setzt es nach der Kartengröße). Dort hält das Fahrzeug und verschwindet erst
   * außer Sicht; dort taucht es nur außer Sicht auf (Wunsch des Autors 21.12.2026, verkehr.ts).
   */
  readonly endeInnen?: boolean;
  readonly startInnen?: boolean;
}

/** Lage auf der Route: Mitte in Feldern (nicht gerundet), Fahrrichtung und genauer Winkel. */
export interface Lage {
  readonly x: number;
  readonly y: number;
  readonly richtung: Achtrichtung;
  /** Winkel der Fahrtrichtung im Bogenmaß (0 nach rechts, y nach unten), für Gleise im Bogen. */
  readonly winkel: number;
}

/** Acht Richtungen im Uhrzeigersinn ab rechts (Bildschirm, y nach unten). */
const RICHTUNGEN_IM_KREIS: readonly Achtrichtung[] = [
  "rechts",
  "rechtsUnten",
  "unten",
  "linksUnten",
  "links",
  "linksOben",
  "oben",
  "rechtsOben",
];
const ACHTEL = Math.PI / 4;

/** Die nächste der acht Richtungen zu einem Winkel (Bögen: Bild nach der Tangente). */
export function richtungZuWinkel(winkel: number): Achtrichtung {
  const index = Math.round(winkel / ACHTEL);
  return RICHTUNGEN_IM_KREIS[((index % 8) + 8) % 8] ?? "rechts";
}

function eigenschaft(o: Tiledobjekt, name: string): string | null {
  const wert = o.properties?.find((e) => e.name === name)?.value;
  return wert === undefined || wert === null || wert === "" ? null : String(wert);
}

function feldAus(text: string): Feld | null {
  const [x, y] = text.split(",").map(Number);
  return Number.isFinite(x) && Number.isFinite(y) ? { x: x as number, y: y as number } : null;
}

/** `gegen` als Zahl der Felder: „true“ eins, eine Zahl so viele, sonst kein Gegenverkehr. */
function versatzAus(text: string | null): number {
  if (text === "true") return 1;
  const zahl = Number(text);
  return Number.isFinite(zahl) && zahl > 0 ? zahl : 0;
}

/** Eine Route aus einem Tiled-Objekt `verkehr`; ohne gültige Punkte null. */
export function routeAus(o: Tiledobjekt): Route | null {
  const teile = (eigenschaft(o, "route") ?? "").split(";").filter((t) => feldAus(t));
  const punkte = teile.flatMap((t) => feldAus(t) ?? []);
  if (punkte.length < 2) return null;
  const radien = teile.map((t) => Math.max(0, Number(t.split(",")[2] ?? 0) || 0));
  const dichteText = eigenschaft(o, "dichte");
  const dichte: Dichte = dichteText === "highway" || dichteText === "land" ? dichteText : "stadt";
  const taktText = eigenschaft(o, "takt");
  const takt = taktText ? (taktText.split(",").map(Number) as [number, number]) : null;
  const halt = eigenschaft(o, "halt");
  const nurBei = feldAus(eigenschaft(o, "nur_bei") ?? "");
  return {
    name: o.name ?? "",
    art: eigenschaft(o, "art") ?? "auto",
    punkte,
    radien,
    dichte,
    takt: takt && takt.every(Number.isFinite) ? takt : DICHTEN[dichte].takt,
    hoechstens: DICHTEN[dichte].hoechstens,
    tempo: Number(eigenschaft(o, "tempo") ?? TEMPO_VORGABE) || TEMPO_VORGABE,
    bilder: (eigenschaft(o, "bilder") ?? "").split(",").filter(Boolean),
    halt: halt ? feldAus(halt) : null,
    wenn: eigenschaft(o, "wenn"),
    gegen: versatzAus(eigenschaft(o, "gegen")),
    ...(eigenschaft(o, "story") === "true" ? { story: true } : {}),
    ...(eigenschaft(o, "klang") ? { klang: eigenschaft(o, "klang") ?? "" } : {}),
    ...(nurBei ? { nurBei: [nurBei.x, nurBei.y] as const } : {}),
    ...(eigenschaft(o, "steht") === "true" ? { stehtAmHalt: true } : {}),
  };
}

/** Alle Routen einer Tiled-Karte (Objekte mit type „verkehr“ in irgendeiner Objektebene). */
export function liesRouten(karte: object): Route[] {
  const ebenen = (karte as { layers?: readonly { objects?: readonly Tiledobjekt[] }[] }).layers;
  return (ebenen ?? [])
    .flatMap((e) => e.objects ?? [])
    .filter((o) => o.type === "verkehr")
    .flatMap((o) => routeAus(o) ?? []);
}

/** Länge der Route in Feldern (Summe der Abschnitte). */
export function laenge(r: Pick<Route, "punkte">): number {
  let summe = 0;
  for (let i = 1; i < r.punkte.length; i++) {
    const a = r.punkte[i - 1] as Feld;
    const b = r.punkte[i] as Feld;
    summe += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return summe;
}

/**
 * Abschnitts, auf 8 Richtungen gerundet (nach dem Winkel; in Bögen nach der Tangente).
 * Abschnitts, auf 8 Richtungen gerundet (Vorzeichen, wie achtrichtung.ausVorzeichen).
 */
export function lageBei(r: Pick<Route, "punkte">, strecke: number): Lage {
  let rest = Math.max(0, strecke);
  for (let i = 1; i < r.punkte.length; i++) {
    const a = r.punkte[i - 1] as Feld;
    const b = r.punkte[i] as Feld;
    const stueck = Math.hypot(b.x - a.x, b.y - a.y);
    const winkel = Math.atan2(b.y - a.y, b.x - a.x);
    if (rest <= stueck || i === r.punkte.length - 1) {
      const t = stueck === 0 ? 0 : Math.min(1, rest / stueck);
      const richtung = richtungZuWinkel(winkel);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, richtung, winkel };
    }
    rest -= stueck;
  }
  const p = r.punkte[0] as Feld;
  return { x: p.x, y: p.y, richtung: "rechts", winkel: 0 };
}

/** Strecke bis zum Punkt der Route, der `ziel` am nächsten liegt (für den Haltepunkt). */
export function streckeZu(r: Pick<Route, "punkte">, ziel: Feld): number {
  const gesamt = laenge(r);
  let beste = 0;
  let abstand = Infinity;
  for (let s = 0; s <= gesamt; s += 0.25) {
    const l = lageBei(r, s);
    const d = Math.hypot(l.x - ziel.x, l.y - ziel.y);
    if (d < abstand) [beste, abstand] = [s, d];
  }
  return beste;
}

/** Rechts von der Fahrtrichtung a → b (Bildschirm, y nach unten): (-dy, dx), Vorzeichen. */
function rechtsVon(a: Feld, b: Feld): Feld {
  return { x: -Math.sign(b.y - a.y), y: Math.sign(b.x - a.x) };
}

/**
 * Die Gegenspur: dieselben Punkte rückwärts, um `gegen` Felder nach rechts zur neuen Fahrtrichtung
 * versetzt (Rechtsverkehr). An einer Ecke zählen beide Abschnitte, damit die Spur gerade bleibt.
 * Beispiel: [[0,20],[43,20],[43,28]] mit gegen 2 → [[45,28],[45,18],[0,18]].
 */
export function gegenspur(r: Route): Route {
  const rueck = [...r.punkte].reverse();
  const weite = r.gegen || 1;
  const punkte = rueck.map((p, i) => {
    const rein = i > 0 ? rechtsVon(rueck[i - 1] as Feld, p) : null;
    const raus = i < rueck.length - 1 ? rechtsVon(p, rueck[i + 1] as Feld) : null;
    const gleich = !rein || !raus || (rein.x === raus.x && rein.y === raus.y);
    const n = gleich
      ? (rein ?? raus ?? { x: 0, y: 0 })
      : { x: rein.x + raus.x, y: rein.y + raus.y };
    return { x: p.x + n.x * weite, y: p.y + n.y * weite };
  });
  const radien = [...r.radien].reverse();
  return { ...r, name: `${r.name}:gegen`, punkte, radien, halt: null, gegen: 0 };
}
