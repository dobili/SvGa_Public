/**
 * Spurlage der Straßenfahrzeuge (Wunsch des Autors, 12.12.2026: „In der hinteren Spur stehen die
 * Reifen leicht oberhalb der Mittelmarkierung, in der vorderen liegt die Unterkante etwas oberhalb
 * des unteren Bordsteins, nie darauf“). Der Kartenbau misst je Straßenabschnitt Bordsteine und
 * Mittelstrich (pipeline/abenteuer/kartenfahrbahn.py, Karteneigenschaft `fahrbahnen`); hier wird
 * daraus die Lage eines Fahrzeugs: waagrecht die Radlinie, senkrecht die Mitte der Spur.
 *
 * Rolle im Gesamtbild: reine Regeln für verkehrsschicht.ts; ohne Angabe (alte Karte, Platz statt
 * Straße) gilt die Unterkante der Routenreihe.
 * Abhängigkeiten: fahrzeugbogen.ts (Typen), verkehrsroute.ts (Lage).
 * Beispiel: Maple Falls, Straße 400 bis 448 px, Mittelstrich 424: Westwärts (Reihe 25) Räder auf
 * 422, ostwärts (Reihe 27) auf 445.
 */
import { dichteVon, himmelVon, type Fahrzeugbild, type Gleislage } from "./fahrzeugbogen";
import type { Lage } from "./verkehrsroute";

/** Ein gemessener Straßenquerschnitt (Pixel; von/bis in Feldern entlang der Straße). */
export interface Fahrbahn {
  readonly a: "w" | "s";
  readonly von: number;
  readonly bis: number;
  /** Waagrecht: obere und untere Bordsteinkante; senkrecht: linke und rechte. */
  readonly oben?: number;
  readonly unten?: number;
  readonly links?: number;
  readonly rechts?: number;
  /** Mittelstrich quer zur Fahrtrichtung. */
  readonly linie: number;
}

/** Abstand der Radunterkante über dem Mittelstrich (hintere Spur), Pixel. */
export const UEBER_MITTE_PX = 2;
/** Abstand der Radunterkante über dem unteren Bordstein (vordere Spur), Pixel. */
export const UEBER_BORD_PX = 3;
/** Ab diesem Anteil (cos² oder sin²) gilt ein Stück als waagrecht bzw. senkrecht. */
const GERADE = 0.9;

/** Die Fahrbahnen einer Tiled-Karte (Eigenschaft `fahrbahnen`); fehlt sie oder ist sie kaputt: keine. */
export function liesFahrbahnen(karte: object): Fahrbahn[] {
  const eigen = (karte as { properties?: readonly { name?: string; value?: unknown }[] })
    .properties;
  const wert = eigen?.find((e) => e.name === "fahrbahnen")?.value;
  if (typeof wert !== "string") return [];
  try {
    const liste: unknown = JSON.parse(wert);
    return Array.isArray(liste) ? (liste as Fahrbahn[]) : [];
  } catch (fehler) {
    console.warn("Karteneigenschaft fahrbahnen ist kein JSON", fehler);
    return [];
  }
}

/** Die Fahrbahn unter einer Lage (Feldkoordinaten), passend zur Richtung, oder null. */
export function fahrbahnBei(liste: readonly Fahrbahn[], l: Lage, k: number): Fahrbahn | null {
  const waagrecht = Math.cos(l.winkel) ** 2 >= GERADE;
  const senkrecht = Math.sin(l.winkel) ** 2 >= GERADE;
  const mitte = { x: (l.x + 0.5) * k, y: (l.y + 0.5) * k };
  return (
    liste.find((f) => {
      const entlang = f.a === "w" ? l.x : l.y;
      if (entlang < f.von - 0.5 || entlang > f.bis + 0.5) return false;
      if (f.a === "w") return waagrecht && mitte.y > (f.oben ?? 0) && mitte.y < (f.unten ?? 0);
      return senkrecht && mitte.x > (f.links ?? 0) && mitte.x < (f.rechts ?? 0);
    }) ?? null
  );
}

/**
 * Wo ein Straßenfahrzeug gezeichnet wird: auf einer gemessenen Fahrbahn in seiner Spur (siehe
 * Dateikopf), sonst mit den Rädern auf der Unterkante der Routenreihe. Tiefe: die Radlinie.
 */
export function spurlage(
  b: Fahrzeugbild,
  l: Lage,
  k: number,
  fahrbahnen: readonly Fahrbahn[],
): Gleislage {
  const unten = b.angabe.unten[himmelVon(l.richtung)] ?? b.angabe.zelle;
  const f = fahrbahnBei(fahrbahnen, l, k);
  let x = (l.x + 0.5) * k;
  let fuss = (l.y + 1) * k;
  if (f?.a === "w") {
    const hinten = (l.y + 0.5) * k < f.linie;
    fuss = hinten ? f.linie - UEBER_MITTE_PX : (f.unten ?? fuss) - UEBER_BORD_PX;
  } else if (f?.a === "s") {
    const links = x < f.linie;
    x = links ? ((f.links ?? x) + f.linie) / 2 : (f.linie + (f.rechts ?? x)) / 2;
  }
  const versatz = (unten - b.angabe.mitte[1]) / dichteVon(b.angabe);
  return { x, y: fuss - versatz, tiefe: fuss };
}
