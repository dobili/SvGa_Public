/**
 * Wann ist eine Person wieder an ihrem Platz? Für Dinge, deren Szene sie brauchen
 * (regeln/brauchtfigur.ts): Der Satz am Ding und „Was jetzt?“ sagen dasselbe (Hauptchat, 23.12.2026).
 *
 * Rechnet wie die Aufstellung der Karte (tagesaufstellung.ts, geschichtslage) Stunde für Stunde, ohne
 * die Karte zu laden. Beispiel: Fahrrad im Schuppen, 3 Uhr → „Mrs. Albescu“, ab 7 Uhr.
 * Rolle im Gesamtbild: reine Regel für useAusloeser.ts und zielruhe.ts. Abhängigkeiten:
 * tagesaufstellung.ts, regeln/tagesablauf.ts.
 */
import type { Ortdaten, Spieldaten } from "../daten/laden";
import { STUNDEN_JE_TAG } from "../regeln/spieluhr";
import { blockZur, type Tagesablaeufe } from "../regeln/tagesablauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { passtZurStunde, type Tageszeit } from "./belebung";
import { geschichtslage } from "./tagesaufstellung";
import { figurZu } from "./weltdaten";

/** Dialogvariablen für ansehen-dinge.niemand_da. */
export const WER_FEHLT = "werFehlt";
export const WIEDER_UM = "wiederUm";

/**
 * Personen ohne eigene Variable „…Getroffen“, die der Spieler sicher kennt, wenn ihr Ding sie braucht:
 * Remy am Musikhaus-Schild (Verifizierer, 24.12.2026: „niemand hier“, obwohl Odile daneben stand),
 * {rivale} an der Aussicht.
 */
const IMMER_BEKANNT: ReadonlySet<string> = new Set(["remy", "victor"]);

/** Was die Rechnung vom Spiel braucht. */
export interface Lage {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
  readonly ablaeufe: Tagesablaeufe;
  /** Dialogvariablen mit denen aus dem Besitz (regeln/dialogvariablen.ts). */
  readonly variablen: Readonly<Record<string, unknown>>;
}

/** Wer fehlt (null: man kennt die Person noch nicht) und ab welcher Stunde sie da ist (null: unklar). */
export interface Fehlende {
  readonly name: string | null;
  readonly um: number | null;
}

/** Steht das Objekt `name` zur Stunde auf der Karte? Beispiel: albescuSchuppen, 3 Uhr → false. */
export function istDort(l: Lage, ort: Ortdaten, karte: string, name: string, stunde: number) {
  const variablen = { ...l.variablen, stunde };
  const g = geschichtslage(karte, ort, l.stand, l.daten, variablen, l.ablaeufe, stunde);
  if (g.fehlt.has(name)) return false;
  const person = g.zuordnung.get(name);
  if (person === undefined || g.fest.has(person)) return true;
  if (g.anderswo.has(person)) return false;
  const ablauf = l.ablaeufe.figuren[person];
  if (!ablauf?.bloecke) return true;
  return blockZur(ablauf, stunde, variablen)?.karte === karte;
}

/**
 * Die fehlende Person zu einem Objekt der Karte: Name, wenn man sie kennt, und die nächste Stunde.
 * `wann` nur für Statisten (statistenzeiten.ts): Henrik im Gasthaus, 3 Uhr → ab 6 Uhr.
 */
export function fehlende(
  l: Lage,
  ort: Ortdaten,
  karte: string,
  name: string,
  stunde: number,
  wann?: Tageszeit,
): Fehlende {
  const figur = figurZu(ort, name);
  const da = (h: number) =>
    wann === undefined ? istDort(l, ort, karte, name, h) : passtZurStunde(wann, h);
  const person = figur?.name.split(".")[1] ?? name;
  const kennt = IMMER_BEKANNT.has(person) || l.variablen[`${person}Getroffen`] === true;
  const stunden = Array.from(
    { length: STUNDEN_JE_TAG - 1 },
    (_, i) => (stunde + i + 1) % STUNDEN_JE_TAG,
  );
  return {
    name: kennt ? tSpiel(figur?.name ?? `figur.${name}.name`) : null,
    um: stunden.find(da) ?? null,
  };
}

/** Die Dialogvariablen für den Satz am Ding (leer: unbekannt). */
export function fehlvariablen(f: Fehlende): Record<string, string> {
  return { [WER_FEHLT]: f.name ?? "", [WIEDER_UM]: f.um === null ? "" : String(f.um) };
}
