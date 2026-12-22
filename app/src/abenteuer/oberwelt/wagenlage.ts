/**
 * Lage jedes Wagens eines Fahrzeugs auf seiner Route (Bildmitte, Bodengrundriss, Zeichentiefe aus
 * dem Grundriss, fahrzeuggrundriss.ts fahrzeugtiefe): von vorn nach hinten, je Wagen die Tangente an
 * seiner Mitte (Züge biegen so sauber um die Ecke), Züge mit `gleismitte` auf dem Gleis, Straßen-
 * fahrzeuge in ihrer Spur (fahrbahn.ts, spurlage).
 * Warum eine eigene Datei (21.12.2026): Bild und Körper müssen genau dieselbe Lage haben; bisher
 * rechnete nur das Zeichnen sie (verkehrsschicht.ts, zeigeBoegen), der Körper lag auf der Routenreihe
 * (Befund des Autors 21.12.2026: Juno stand mitten im Bus). Der Körper prüft damit auch die Lage
 * eines Schritts im Voraus (fahrzeugkoerper.ts).
 * Abhängigkeiten: fahrzeugbogen.ts, fahrbahn.ts, verkehrsroute.ts, verkehr.ts (Typ).
 */
import { spurlage, type Fahrbahn } from "./fahrbahn";
import {
  gleislage,
  himmelVon,
  KUPPLUNG_PX,
  teileVon,
  wagenlaenge,
  type Fahrzeugbild,
} from "./fahrzeugbogen";
import {
  ersatzgrundriss,
  fahrzeugtiefe,
  grundriss,
  kupplung,
  type Rechteck,
  type Umrisse,
} from "./fahrzeuggrundriss";
import type { Fahrzeug } from "./verkehr";
import { lageBei, type Lage } from "./verkehrsroute";

/** Ein Wagen an einer Stelle: Bogen, Lage auf der Route, Bildmitte und Tiefe in Kartenpixeln. */
export interface Wagenlage {
  /** Nummer des Wagens im Fahrzeug (Bild in der Darstellung). */
  readonly index: number;
  readonly teil: string;
  readonly bogen: Fahrzeugbild;
  readonly lage: Lage;
  /** Strecke seiner Mitte auf der Route (Felder). */
  readonly strecke: number;
  readonly x: number;
  readonly y: number;
  /** Zeichentiefe aus dem Grundriss (fahrzeugtiefe), für Bild und Prüfung dieselbe. */
  readonly tiefe: number;
  /** Bodengrundriss des Wagens (gemessen, sonst Ersatz über seine Länge). */
  readonly grundriss: Rechteck;
}

/**
 * Die Wagen des Fahrzeugs, wenn seine Mitte bei `strecke` steht. Wagen ohne Bogen fehlen.
 * Beispiel: Zug „lok+personenwagen“, Mitte bei 20, Lok 3 Felder, Wagen 3 Felder → Lok bei 21,5,
 * Wagen bei 18,4 (mit Kupplung).
 */
export function wagenlagen(
  f: Pick<Fahrzeug, "bild" | "laenge" | "route">,
  strecke: number,
  boegen: Readonly<Record<string, Fahrzeugbild>>,
  fahrbahnen: readonly Fahrbahn[],
  k: number,
  umrisse: ReadonlyMap<string, Umrisse> = new Map(),
): Wagenlage[] {
  let vorn = strecke + f.laenge / 2;
  const zug = f.route.art === "zug";
  const aus: Wagenlage[] = [];
  teileVon(f.bild).forEach((teil, index) => {
    const bogen = boegen[teil];
    if (!bogen) return;
    const lang = wagenlaenge(bogen.angabe) / k;
    const mitte = vorn - lang / 2;
    const lage = lageBei(f.route, mitte);
    vorn -= lang + KUPPLUNG_PX / k;
    const punkt = (zug && gleislage(bogen.angabe, lage, k)) || spurlage(bogen, lage, k, fahrbahnen);
    const u = umrisse.get(teil)?.[himmelVon(lage.richtung)];
    const g = u ? grundriss(u, bogen.angabe, punkt) : ersatzgrundriss(lage, lang, k);
    aus.push({
      index,
      teil,
      bogen,
      lage,
      strecke: mitte,
      x: punkt.x,
      y: punkt.y,
      grundriss: g,
      tiefe: fahrzeugtiefe(g),
    });
  });
  return aus;
}

/**
 * Grundrisse der Wagen, wenn die Mitte des Fahrzeugs bei `strecke` steht: je Wagen sein gemessener
 * Umriss der Blickrichtung (fahrzeuggrundriss.ts), ohne Messung der Ersatz über seine Länge; ohne
 * jeden Bogen (Katalogbild, Platzhalter) ein Ersatz über das ganze Fahrzeug. Die Wagen kommen zuerst
 * (in ihrer Reihenfolge), danach die Kupplungen über Spalten zwischen ihnen.
 */
export function wagengrundrisse(
  f: Pick<Fahrzeug, "bild" | "laenge" | "route">,
  strecke: number,
  boegen: Readonly<Record<string, Fahrzeugbild>>,
  umrisse: ReadonlyMap<string, Umrisse>,
  fahrbahnen: readonly Fahrbahn[],
  k: number,
): Rechteck[] {
  if (!teileVon(f.bild).every((t) => boegen[t])) {
    return [ersatzgrundriss(lageBei(f.route, strecke), f.laenge, k)];
  }
  const wagen = wagenlagen(f, strecke, boegen, fahrbahnen, k, umrisse).map((w) => w.grundriss);
  // Zwischen zwei Wagen schließt eine Kupplung jeden Spalt (Kurven, fahrzeuggrundriss.ts).
  const kupplungen = wagen.slice(1).flatMap((b, i) => {
    const a = wagen[i];
    const r = a ? kupplung(a, b) : null;
    return r ? [r] : [];
  });
  return [...wagen, ...kupplungen];
}
