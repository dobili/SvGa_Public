/**
 * Jahreszeit und Wetter nach dem Stand der Geschichte (P6 Akt 2, 8.12.2026): Der erste Schnee fällt
 * mit dem Kauf des Werks in Ironwood und liegt im ganzen Norden bis zum Ende von Akt 3.
 *
 * Warum: Bisher hatte jede Kartenfassung ihre feste Jahreszeit. Riverton lag in der Fassung
 * „tische-kaputt“ im Schnee, Kanalweg, Brücke und Ironwood waren zur selben Stunde grünes
 * Sommergras (Spieltest P6, Funde B10). Statt jede Karte als Winterkopie zu führen, sagt orte.json
 * je Karte `jahreszeit_zustaende` (Bedingung → winter oder winter_mild, letzter passender Eintrag
 * gewinnt); die Pipeline zeichnet dazu den Hintergrund `<kennung>-<zustand>.<jahreszeit>.png`
 * (kartenbild.py, Liste in jahreszeit.py, `alternativen`). Prüfung: pipeline/abenteuer/jahreszeit.py.
 *
 * Die Wahl wirkt auf die geladene Tiled-Karte: Eigenschaft `jahreszeit` gesetzt (danach färbt
 * jahreszeitfarben.ts die Möbel und schneit es), Blumen, Pilze und im Schnee Pfützen fort (dieselbe
 * Regel wie winter.py, winterbefunde). Die Dialogvariable `wetter` („schnee“, „regen“ oder leer)
 * sagt Ink, was draußen zu sehen ist (`{wetter == "schnee": …|…}`); Innenräume behalten das Wetter
 * der Außenkarte, von der man kam.
 *
 * Rolle im Gesamtbild: reine Logik für weltdaten.ts und useWeltladen.ts, ohne Phaser.
 */
import { erfuellt } from "../regeln/bedingung";
import { HALLENSCHNEE, jahreszeitDer, type Jahreszeit } from "./jahreszeitfarben";

/** Dialogvariable mit dem Wetter der letzten Außenkarte. */
export const WETTER = "wetter";
/** Werte der Dialogvariable `wetter`. */
export type Wetter = "schnee" | "regen" | "";

/** Was diese Regel von einer Karte in orte.json liest. */
export interface Jahreszeitangabe {
  readonly jahreszeit_zustaende?: Readonly<Record<string, Jahreszeit>>;
  /** Innenraum ohne Wände (Pavillon von Riverton): Die Jahreszeit gilt nur für den Hintergrund. */
  readonly offen?: boolean;
}

/**
 * Blumen, Löwenzahn, Pilze (nicht der Pilzkiosk) und die reifen Kürbisse im Feld (nicht die Ware im
 * Korb) stehen in keinem Winter, ebenso Korn und Mais auf den Feldern der Landstraße: geerntet, es
 * bleibt der Acker (winter.py, BLUEHT).
 */
const BLUEHT =
  /blume|pilz(?!kiosk)|loewenzahn|^(n1|wr5)Kuerbis$|KuerbisFeld$|^ccKorn$|^(cc|n\d|wr8)Mais/i;
/** Offene Pfützen und Seerosen gibt es nicht im Schnee (winter.py, PFUETZE). */
const PFUETZE = /pfuetze|seerose/i;
/**
 * Tiere, die man im Winter (mit und ohne Schnee) nicht sieht: Insekten, Frösche, Echsen, Schildkröten,
 * Fledermäuse, Murmeltiere (Spieltest 8.12.2026: Libellen im Schneetreiben am Kanalweg). Gleiche Regel
 * in pipeline/abenteuer/winter.py (SOMMERTIER).
 */
const SOMMERTIER = /libell|schmetterling|nachtfalter|frosch|echse|schildkroete|flederm|murmeltier/i;

/**
 * Statisten, die etwas tun, was es nur in der warmen Zeit gibt: Pilze suchen, picknicken, ernten (Hinweis von
 * S2, 25.12.2026). Im Winter ohne Schnee standen sie zwischen kahlen Bäumen.
 */
const SOMMERSTATIST = /pilzsammler|picknick|erntehelfer|apfelpflueckerin/i;

/**
 * Die Jahreszeit, die der Stand vorgibt: letzter Eintrag von `jahreszeit_zustaende`, dessen
 * Bedingung gilt, sonst null (die Szene behält ihre eigene). Beispiel: Riverton mit
 * kaufGesehen = true, nadelDesertSprings = 0 → „winter“; vor dem Kauf → null.
 */
export function jahreszeitvorgabe(
  karte: Jahreszeitangabe | undefined,
  variablen: Readonly<Record<string, unknown>>,
): Jahreszeit | null {
  const passend = Object.entries(karte?.jahreszeit_zustaende ?? {}).filter(([b]) =>
    erfuellt(b, variablen),
  );
  return passend[passend.length - 1]?.[1] ?? null;
}

interface Eigenschaft {
  readonly name?: unknown;
  readonly value?: unknown;
}
interface Ebene {
  readonly objects?: readonly { readonly name?: unknown; readonly type?: unknown }[];
}

/** Gehört dieses Möbel nicht in diese Jahreszeit? Beispiel: „wc5Wildblumen“ im Winter → true. */
export function winterfremd(name: string, jahreszeit: Jahreszeit): boolean {
  if (jahreszeit === "herbst") return false; // im Herbst bleiben Blumen und Pfützen
  return BLUEHT.test(name) || (jahreszeit === "winter" && PFUETZE.test(name));
}

/**
 * Ruht dieses Tier in dieser Jahreszeit? Beispiel: „libellen“ im Winter → true, im Herbst → false;
 * „enten“ → false.
 */
export function ruhendesTier(name: string, jahreszeit: Jahreszeit): boolean {
  return jahreszeit !== "herbst" && SOMMERTIER.test(name);
}

/** Bleibt ein Objekt der Karte in dieser Jahreszeit? Möbel, Tiere, Statisten. */
function bleibt(
  o: { readonly name?: unknown; readonly type?: unknown },
  jahreszeit: Jahreszeit,
): boolean {
  const name = String(o.name ?? "");
  if (o.type === "moebel") return !winterfremd(name, jahreszeit);
  if (o.type === "tier") return !ruhendesTier(name, jahreszeit);
  if (o.type === "statist") return jahreszeit === "herbst" || !SOMMERSTATIST.test(name);
  return true;
}

/**
 * Die Tiled-Karte in der Jahreszeit `jahreszeit`: Eigenschaft gesetzt, winterfremde Möbel und ruhende
 * Tiere fort.
 * Ohne Vorgabe (null) bleibt die Karte, wie sie ist. Beispiel: Kanalweg mit „winter“ →
 * Eigenschaft jahreszeit = winter, Wildblumen am Ufer fort.
 */
export function mitJahreszeit<T extends object>(karte: T, jahreszeit: Jahreszeit | null): T {
  if (!jahreszeit) return karte;
  const roh = karte as { properties?: readonly Eigenschaft[]; layers?: readonly Ebene[] };
  const eigenschaften = (roh.properties ?? []).filter((e) => e.name !== "jahreszeit");
  const ebenen = (roh.layers ?? []).map((e) =>
    e.objects
      ? {
          ...e,
          objects: e.objects.filter((o) => bleibt(o, jahreszeit)),
        }
      : e,
  );
  return {
    ...karte,
    properties: [...eigenschaften, { name: "jahreszeit", type: "string", value: jahreszeit }],
    layers: ebenen,
  };
}

/** Eine offene Halle im Schnee trägt nur HALLENSCHNEE, keine Jahreszeit (sonst schneite es darin). */
function halleMit<T extends object>(karte: T, jahreszeit: Jahreszeit | null): T {
  if (jahreszeit !== "winter") return karte;
  const { properties = [] } = karte as { properties?: readonly Eigenschaft[] };
  const schnee = { name: HALLENSCHNEE, type: "bool", value: true };
  return { ...karte, properties: [...properties, schnee] };
}

/**
 * Pfad des Hintergrunds: grafik/karten/<kennung>[-<zustand>][.<jahreszeit>].png; die Jahreszeit
 * nur, wenn der Stand sie vorgibt und sie von der eigenen der Szene abweicht.
 * Beispiel: („riverton.aussen“, „tische-kaputt“, „winter“, null) →
 * „grafik/karten/riverton.aussen-tische-kaputt.winter.png“.
 */
export function hintergrundpfad(
  kennung: string,
  zustand: string | null,
  vorgabe: Jahreszeit | null,
  eigene: Jahreszeit | null,
): string {
  const zeit = vorgabe && vorgabe !== eigene ? `.${vorgabe}` : "";
  return `grafik/karten/${kennung}${zustand ? `-${zustand}` : ""}${zeit}.png`;
}

/**
 * Das Wetter einer Außenkarte für Ink: Schnee im Winter, sonst Regen, wenn es regnet (Teilchen
 * „regen“ aus orte.json), sonst leer. Beispiel: („winter“, „regen“) → „schnee“.
 */
export function wetterDer(jahreszeit: Jahreszeit | null, teilchen: string | null): Wetter {
  if (jahreszeit === "winter") return "schnee";
  return teilchen === "regen" ? "regen" : "";
}

/**
 * Die geladene Tiled-Karte einer Fassung in der Jahreszeit nach dem Stand und der Pfad ihres
 * Hintergrunds (für weltdaten.ts). Beispiel: Riverton, Fassung „tische-kaputt“, nach dem Kauf →
 * Karte mit jahreszeit = winter, Hintergrund riverton.aussen-tische-kaputt.winter.png.
 * Sonderfall offene Halle (`offen`): Nur der Hintergrund wechselt. Unter dem Dach schneit es nicht,
 * und Topfpflanzen und Möbel bleiben, wie sie sind (Abstimmung mit S3, 22.12.2026); im Schnee
 * verschneit dazu der Rasen in den Bildern der Geländer (HALLENSCHNEE, jahreszeitfarben.ts).
 */
export function jahreszeitlich<T extends object>(
  geladen: T,
  angabe: Jahreszeitangabe,
  variablen: Readonly<Record<string, unknown>>,
  kennung: string,
  zustand: string | null,
): { readonly karte: T; readonly hintergrund: string } {
  const vorgabe = jahreszeitvorgabe(angabe, variablen);
  return {
    karte: angabe.offen ? halleMit(geladen, vorgabe) : mitJahreszeit(geladen, vorgabe),
    hintergrund: hintergrundpfad(kennung, zustand, vorgabe, jahreszeitDer(geladen)),
  };
}
