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
 * Aus dem Spiel: erst ein Sieg in einer Variantenbegegnung (Festlegung des Autors 14.12.2026;
 * „gelernt“ heißt im Spiel nur „gezeigt bekommen“). Das Spiel schreibt ihn in `freieVarianten`
 * des Spielstands (abenteuer/regeln/freievarianten.ts); die App spiegelt jeden Eintrag in ihr Feld
 * `spielvarianten` (spiegleSpielvarianten), damit das Löschen eines Spielstands nichts wegnimmt.
 * Frei ist, was in irgendeinem Spielstand oder im Spiegel steht.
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
  /**
   * Wo der Leser ihr im Schach-Abenteuer zuerst begegnet (Kennung in inhalte/abenteuer/
   * begegnungen.json): nur der Hinweis in der Liste. Frei macht ein Sieg in jeder Begegnung mit
   * dieser Variante. Fehlt bei immer freien Varianten.
   */
  readonly ersteBegegnung?: string;
}

/**
 * Die Varianten der App in der Reihenfolge der Liste, leichte Ziele zuerst. Begründungen:
 * - Drei-Schach: dreht sich ums Schachgeben; wer einmal mattgesetzt hat, kennt die Jagd auf den König.
 * - Königsrennen: Wettlauf zur letzten Reihe wie ein Bauer, der umwandelt (Abzeichen Umwandlung).
 * - Räuberschach: Schlagzwang heißt Köder legen; wer Fallen kennt (Thema Fallen in Silber), sieht sie.
 * - Atomschach: Jeder Schlag ist eine kleine Kombination (ein Taktikthema in Silber).
 * - König der Hügel: Der König will ins Zentrum, wie im Endspiel (ein Endspielthema in Gold).
 * - Falke und Bison: neue Figuren verlangen sichere Grundlagen (drei Kapiteltests bestanden).
 * - Drache: der stärkste Gegner zuletzt, für alle, die schon einmal einen Stärkeren besiegt haben.
 *
 * Räuberschach und Atomschach verlangten bis 27.12.2026 Gold (Atomschach in drei Themen). Seit man
 * ihnen im Abenteuer schon in Akt 1 begegnet (Wunsch des Autors, 27.12.2026), sollen auch die
 * App-Ziele so früh erreichbar sein. Nur gesenkt, nie getauscht: Wer das alte Ziel erreicht hatte,
 * erfüllt das neue auch, niemand verliert eine Variante.
 */
export const APPVARIANTEN: readonly Appvariantenangabe[] = [
  { kennung: "blind", ziel: null },
  { kennung: "schach960", ziel: null },
  {
    kennung: "dreischach",
    ziel: { art: "abzeichen", kennung: "erstesMatt" },
    ersteBegegnung: "wegPinewoodGhost.dreischach",
  },
  {
    kennung: "koenigsrennen",
    ziel: { art: "abzeichen", kennung: "umwandlung" },
    ersteBegegnung: "mapleFalls.koenigsrennen",
  },
  {
    kennung: "raeuberschach",
    ziel: { art: "meisterschaft", stufe: "silber", anzahl: 1, praefix: "falle" },
    ersteBegegnung: "pinewoodCamp.raeuberschach",
  },
  {
    kennung: "atomschach",
    ziel: { art: "meisterschaft", stufe: "silber", anzahl: 1, praefix: "taktik" },
    ersteBegegnung: "siliconBay.atomschach",
  },
  {
    kennung: "koenigDerHuegel",
    ziel: { art: "meisterschaft", stufe: "gold", anzahl: 1, praefix: "endspiel" },
    ersteBegegnung: "wegGhostCapital.koenigDerHuegel",
  },
  {
    kennung: "falkeUndBison",
    ziel: { art: "kapiteltests", anzahl: 3 },
    ersteBegegnung: "hochebene.falkeUndBison",
  },
  {
    kennung: "drache",
    ziel: { art: "abzeichen", kennung: "siegGegenStaerkeren" },
    ersteBegegnung: "summitCity.drachenfest",
  },
];

/** Ein Spielstand des Abenteuers, so weit die Freigabe ihn liest (lose, alles freiwillig). */
export interface Spielfreigabe {
  readonly freieVarianten?: unknown;
}

/** Nur die Texte einer losen Liste. Beispiel: ["a", 3, "b"] → ["a", "b"]; kein Feld → []. */
export function spielvariantenAus(roh: unknown): string[] {
  return Array.isArray(roh) ? roh.filter((k): k is string => typeof k === "string") : [];
}

/**
 * Die Varianten, die das Spiel freigegeben hat: der Spiegel der App und die Listen
 * `freieVarianten` aller Spielstände (gespielter und ruhende). Ohne Spiel leer.
 * Beispiel: Spiegel ["drache"], Stand { freieVarianten: ["atomschach"] } → {drache, atomschach}.
 */
export function ausDemSpiel(
  spiegel: readonly string[],
  staende: readonly (Spielfreigabe | null)[],
): ReadonlySet<string> {
  const frei = new Set(spiegel);
  for (const stand of staende) {
    for (const k of spielvariantenAus(stand?.freieVarianten)) frei.add(k);
  }
  return frei;
}

/** Nutzerdaten, so weit der Spiegel sie braucht. */
interface Spiegeldaten {
  readonly spielvarianten: readonly string[];
  readonly abenteuer: Spielfreigabe | null;
}

/**
 * Spiegelt die freien Varianten des gespielten Spielstands in das Feld `spielvarianten` der App,
 * ohne Doppel. Warum: Löscht der Leser den Spielstand, bleibt die Freigabe (Vorschlag an den
 * Hauptchat, bestätigt 14.12.2026). Ausgabe: dieselben Daten, wenn nichts Neues dazukommt.
 * Beispiel: Spiegel [], Stand ["dreischach"] → Spiegel ["dreischach"].
 */
export function spiegleSpielvarianten<T extends Spiegeldaten>(d: T): T {
  const neu = spielvariantenAus(d.abenteuer?.freieVarianten).filter(
    (k) => !d.spielvarianten.includes(k),
  );
  return neu.length === 0 ? d : { ...d, spielvarianten: [...d.spielvarianten, ...new Set(neu)] };
}

/** Wie eine Variante frei ist: immer, durch das Spiel, durch das Ziel der App, oder gesperrt. */
export type Freigabeweg = "immer" | "spiel" | "ziel" | "gesperrt";

/**
 * Der Weg, auf dem eine Variante frei ist (das Ziel der App vor dem Spiel, damit es auch in der
 * Fassung ohne Spiel gleich aussieht).
 * Beispiel: Drei-Schach mit Abzeichen „Erstes Matt“ → "ziel"; ohne, aber im Spiel gewonnen → "spiel".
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
