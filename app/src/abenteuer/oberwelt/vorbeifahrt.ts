/**
 * Fahrzeuge, die nur vorbeifahren (Befund des Autors, 23.12.2026, Bahndamm: „Hier spielt im
 * Hintergrund Musik eines heranfahrenden Zugs, es kommt aber nie einer“): Einsatz einer Story-Fahrt
 * ohne Halt und das Geräusch dazu, an die Fahrt gekoppelt.
 *
 * Regeln:
 * - `#fahrzeug:ROUTE>vorbei` setzt das Fahrzeug so weit vor dem Helden ein, dass seine Front nach
 *   VORLAUF_S bei ihm ist. Der Dialog wartet nicht: Wer weitertippt, überspringt den Zug.
 * - `#fahrzeug:ROUTE>da` wartet, bis die Front beim Helden ist, höchstens DA_FRIST_MS: Wer zügig
 *   tippt, las sonst „rattert vorbei“ vor leerem Gleis (Verifizierer, 24.12.2026).
 * - `#fahrzeug:ROUTE>fort` wartet, bis das Fahrzeug außer Sicht ist („Der letzte Wagen ist längst
 *   vorbei“), höchstens FORT_FRIST_MS.
 * - Eine Route mit `klang` klingt nur, wenn auf ihr wirklich etwas fährt: Der Klang setzt so ein, dass
 *   seine laute Stelle (KLANG_SPITZE_S) mit der Front beim Helden zusammenfällt, leiser mit dem
 *   Abstand des Helden zum Gleis.
 * Rolle im Gesamtbild: fahrzeugregie.ts (Tags) und verkehrsschicht.ts (Klang je Bild).
 * Abhängigkeiten: verkehr.ts, verkehrsroute.ts, verkehrssicht.ts, ton/tonregie.ts.
 * Beispiel: Bahndamm, Güterzug mit Tempo 9, Held bei Strecke 93 → Front beginnt bei 48.
 */
import { tonregie } from "../ton/tonregie";
import type { Feld } from "./belebung";
import { setzeEin, type Fahrzeug, type Sicht, type Verkehr } from "./verkehr";
import { lageBei, streckeZu, type Route } from "./verkehrsroute";
import { fahrzeugAusserSicht } from "./verkehrssicht";

/** So lange (Sekunden) hört man den Zug, bevor seine Front beim Helden ist. */
export const VORLAUF_S = 5;
/** Die lauteste Stelle des Klangs beginnt so viele Sekunden nach seinem Anfang (gueterzug: 10 s). */
export const KLANG_SPITZE_S = 10;
/** Bis zu diesem Abstand (Felder) zum Gleis klingt der Zug voll, danach leiser bis KLANG_FERN. */
const KLANG_NAH = 5;
const KLANG_WEITE = 20;
const KLANG_FERN = 0.2;
/** Länger wartet keine Zeile auf die Front des Zugs (ms); er steht dann wohl vor jemandem. */
export const DA_FRIST_MS = 6000;
/** Länger wartet keine Zeile darauf, dass der letzte Wagen fort ist (ms). */
export const FORT_FRIST_MS = 8000;

/** Strecke (Mitte des Fahrzeugs), auf der eine Vorbeifahrt einsetzt; kurze Route → 0. */
export function vorbeibeginn(r: Route, laenge: number, held: Feld): number {
  return Math.max(0, streckeZu(r, held) - laenge / 2 - r.tempo * VORLAUF_S);
}

/**
 * Setzt das Fahrzeug einer Route für eine Vorbeifahrt ein. Fährt auf demselben Gleis schon ein Zug
 * auf den Helden zu (Zug im Takt), ist er es. Ausgabe: das Fahrzeug, oder null (Route fehlt, besetzt).
 */
export function fahreVorbei(v: Verkehr, routenname: string, held: Feld): Fahrzeug | null {
  const r = v.routen.find((x) => x.name === routenname);
  if (!r) return null;
  const kommt = v.fahrzeuge.find(
    (f) => gleicherWeg(f.route, r) && f.strecke + f.laenge / 2 < streckeZu(r, held),
  );
  if (kommt) return kommt;
  const bild = r.bilder[0] ?? r.art;
  return setzeEin(v, r, () => false, null, vorbeibeginn(r, v.laengeVon(bild, r), held));
}

/** Führen beide Routen über dieselben Eckpunkte (Story-Zug und Zug im Takt)? */
const gleicherWeg = (a: Route, b: Route): boolean =>
  JSON.stringify(a.punkte) === JSON.stringify(b.punkte);

/** Ist die Front eines Zugs auf diesem Gleis beim Helden (oder fährt dort keiner mehr)? */
export function istDa(v: Verkehr, routenname: string, held: Feld): boolean {
  const r = v.routen.find((x) => x.name === routenname);
  if (!r) return true;
  const zuege = v.fahrzeuge.filter((f) => gleicherWeg(f.route, r));
  const bei = streckeZu(r, held);
  return zuege.length === 0 || zuege.some((f) => f.strecke + f.laenge / 2 >= bei);
}

/** Ist von der Route (und vom Zug im Takt auf demselben Gleis) nichts mehr zu sehen? */
export function istFort(v: Verkehr, routenname: string, sicht: Sicht): boolean {
  const r = v.routen.find((x) => x.name === routenname);
  return !r || v.fahrzeuge.every((f) => !gleicherWeg(f.route, r) || fahrzeugAusserSicht(f, sicht));
}

/** Wie der Klang einer Vorbeifahrt einsetzt. */
export interface Vorbeiklang {
  /** Sekunden ab dem Anfang der Datei. */
  readonly versatz: number;
  /** Anteil der Lautstärke, 0 bis 1. */
  readonly pegel: number;
}

/**
 * Der Klang eines Fahrzeugs jetzt: null, solange es noch weit weg ist; „vorbei“, wenn es schon durch
 * ist (dann klingt nichts mehr).
 * Beispiel: Front noch 45 Felder weg bei Tempo 9 → 5 s bis zum Helden, der Klang beginnt bei 5 s.
 */
export function vorbeiklang(f: Fahrzeug, held: Feld): Vorbeiklang | "vorbei" | null {
  const bei = streckeZu(f.route, held);
  if (f.strecke - f.laenge / 2 > bei) return "vorbei";
  const bis = (bei - f.strecke - f.laenge / 2) / f.route.tempo;
  if (bis > KLANG_SPITZE_S) return null;
  const l = lageBei(f.route, bei);
  const abstand = Math.hypot(l.x - held.x, l.y - held.y);
  const pegel = 1 - Math.max(0, abstand - KLANG_NAH) / KLANG_WEITE;
  return { versatz: KLANG_SPITZE_S - bis, pegel: Math.max(KLANG_FERN, pegel) };
}

/** Lässt jedes Fahrzeug einer Route mit `klang` einmal klingen, während es am Helden vorbeifährt. */
export class Vorbeigeraeusch {
  private readonly erledigt = new Set<number>();

  /** Je Bild aus verkehrsschicht.ts. Ein Zug, der vor jemandem steht, wartet auch mit dem Klang. */
  melde(fahrzeuge: readonly Fahrzeug[], held: Feld): void {
    for (const f of fahrzeuge) {
      const { klang } = f.route;
      if (!klang || f.tempo === 0 || this.erledigt.has(f.id)) continue;
      const wie = vorbeiklang(f, held);
      if (wie === null) continue;
      this.erledigt.add(f.id);
      if (wie !== "vorbei") tonregie.klangEinmal(klang, wie);
    }
  }
}
