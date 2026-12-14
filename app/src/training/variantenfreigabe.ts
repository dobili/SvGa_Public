/**
 * Welche Schachvarianten der Leser in der App spielen darf (Freigabe des Autors 14.12.2026,
 * „Varianten in der App“): Blindschach und Schach960 sind immer frei, die sieben anderen kommen
 * frei durch das Schach-Abenteuer ODER durch ein Ziel der App.
 *
 * Warum ein zweiter Weg über die App: Es wird eine Fassung für den App-Store ohne das Spiel geben
 * (pwa/fassung.ts, „buch“). Dort muss jede Variante auch ohne Spielstand erreichbar sein. Die Ziele
 * nutzen die Bedingungen der Extras (training/extratypen.ts, Profil › Abzeichen, Themen,
 * Kapiteltests), damit es kein zweites Regelwerk gibt und der Leser sie im Profil schon kennt.
 * Jede Bedingung passt zur Idee der Variante (Begründung je Zeile, Liste an den Hauptchat).
 * Aus dem Spiel: die Liste `freieVarianten` des Spielstands (Sieg in einer Variantenbegegnung,
 * abenteuer/regeln/freievarianten.ts) und für ältere Spielstände die Dialogvariablen `variante…Gelernt` (abenteuer/regeln/variantenbuch.ts).
 * Variantenpartien selbst zählen nie für Abzeichen (ui/komponenten/fortschritt/erfahrung.ts,
 * istEigenePartie): Kein Ziel lässt sich mit einer Variante erspielen.
 * Abhängigkeiten: training/extras.ts (bedingungErfuellt), training/extratypen.ts (Typen).
 */
import { bedingungErfuellt, type Bedingung, type Extralage } from "./extras";

/** Eine Variante der App: Kennung (wie spiel/varianten/) und wie sie frei wird. */
export interface Appvariantenangabe {
  readonly kennung: string;
  /** Ziel der App, das sie freischaltet; null: immer frei. */
  readonly ziel: Bedingung | null;
  /** Dialogvariable des Spiels, wenn ein Lehrer sie erklärt hat (variantenbuch.ts). */
  readonly gelernt: string | null;
}

/**
 * Die Varianten der App in der Reihenfolge der Liste, leichte Ziele zuerst. Begründungen:
 * - Drei-Schach: dreht sich ums Schachgeben; wer einmal mattgesetzt hat, kennt die Jagd auf den König.
 * - König der Hügel: Der König will ins Zentrum, wie im Endspiel (ein Endspielthema in Gold).
 * - Königsrennen: Wettlauf zur letzten Reihe wie ein Bauer, der umwandelt (Abzeichen Umwandlung).
 * - Räuberschach: Schlagzwang heißt Köder legen; wer Fallen kennt (Thema Fallen in Gold), sieht sie.
 * - Atomschach: Jeder Schlag ist eine kleine Kombination (drei Taktikthemen in Gold).
 * - Falke und Bison: neue Figuren verlangen sichere Grundlagen (drei Kapiteltests bestanden).
 * - Drache: der stärkste Gegner zuletzt, für alle, die schon einmal einen Stärkeren besiegt haben.
 */
export const APPVARIANTEN: readonly Appvariantenangabe[] = [
  { kennung: "blind", ziel: null, gelernt: null },
  { kennung: "schach960", ziel: null, gelernt: null },
  {
    kennung: "dreischach",
    ziel: { art: "abzeichen", kennung: "erstesMatt" },
    gelernt: "varianteDreischachGelernt",
  },
  {
    kennung: "koenigDerHuegel",
    ziel: { art: "meisterschaft", stufe: "gold", anzahl: 1, praefix: "endspiel" },
    gelernt: "varianteKoenigDerHuegelGelernt",
  },
  {
    kennung: "koenigsrennen",
    ziel: { art: "abzeichen", kennung: "umwandlung" },
    gelernt: "varianteKoenigsrennenGelernt",
  },
  {
    kennung: "raeuberschach",
    ziel: { art: "meisterschaft", stufe: "gold", anzahl: 1, praefix: "falle" },
    gelernt: "varianteRaeuberschachGelernt",
  },
  {
    kennung: "atomschach",
    ziel: { art: "meisterschaft", stufe: "gold", anzahl: 3, praefix: "taktik" },
    gelernt: "varianteAtomschachGelernt",
  },
  {
    kennung: "falkeUndBison",
    ziel: { art: "kapiteltests", anzahl: 3 },
    gelernt: "varianteFalkeUndBisonGelernt",
  },
  {
    kennung: "drache",
    ziel: { art: "abzeichen", kennung: "siegGegenStaerkeren" },
    gelernt: "varianteDracheGelernt",
  },
];

/** Was die Freigabe aus dem Spielstand des Abenteuers liest (alles freiwillig). */
export interface Spielfreigabe {
  readonly freieVarianten?: unknown;
  readonly dialogvariablen?: Readonly<Record<string, unknown>>;
}

/**
 * Die Varianten, die das Spiel freigegeben hat: die Liste `freieVarianten` und die gelernten
 * Varianten (Dialogvariablen). Ohne Spielstand leer.
 * Beispiel: { freieVarianten: ["drache"] } → {drache}; { dialogvariablen: { varianteAtomschachGelernt:
 * true } } → {atomschach}.
 */
export function ausDemSpiel(stand: Spielfreigabe | null): ReadonlySet<string> {
  if (!stand) return new Set();
  const liste = Array.isArray(stand.freieVarianten) ? stand.freieVarianten : [];
  const frei = new Set(liste.filter((k): k is string => typeof k === "string"));
  for (const v of APPVARIANTEN) {
    if (v.gelernt && stand.dialogvariablen?.[v.gelernt] === true) frei.add(v.kennung);
  }
  return frei;
}

/** Wie eine Variante frei ist: immer, durch das Spiel, durch das Ziel der App, oder gesperrt. */
export type Freigabeweg = "immer" | "spiel" | "ziel" | "gesperrt";

/**
 * Der Weg, auf dem eine Variante frei ist (das Ziel der App vor dem Spiel, damit es auch in der
 * Fassung ohne Spiel gleich aussieht).
 * Beispiel: Drei-Schach mit Abzeichen „Erstes Matt“ → "ziel"; ohne, aber im Spiel gelernt → "spiel".
 */
export function freigabeweg(
  v: Appvariantenangabe,
  lage: Extralage,
  spiel: ReadonlySet<string>,
): Freigabeweg {
  if (!v.ziel) return "immer";
  if (bedingungErfuellt(v.ziel, lage)) return "ziel";
  return spiel.has(v.kennung) ? "spiel" : "gesperrt";
}

/** Die Kennungen aller freien Varianten. Beispiel: ohne Fortschritt → {blind, schach960}. */
export function freieAppvarianten(
  lage: Extralage,
  spiel: ReadonlySet<string>,
): ReadonlySet<string> {
  return new Set(
    APPVARIANTEN.filter((v) => freigabeweg(v, lage, spiel) !== "gesperrt").map((v) => v.kennung),
  );
}
