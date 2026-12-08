/**
 * Steckbriefzeilen eines Gegners als Text (Vorschlag C7, docs/spiel/11, I1 „Lupe des Uhrmachers“).
 *
 * Rolle im Gesamtbild: Die Deckwahl zeigt mit der Lupe vor der Partie zwei Zeilen aus dem Steckbrief
 * und die Sprüche, gegen die der Gegner immun ist (docs/spiel/10, S4). Zeilen, die Quests und
 * Dialoge freischalten (Spielstand je Gegner, N2621), zeigen Deckwahl und Tagebuch auch ohne Lupe. Die Zeilen stehen in
 * gegner.json als Art und Wert; die Namen der Fehlerarten und Stile kommen aus den Texten der App
 * (dieselben Bots, Entscheidung A3), Flecken, Eröffnungen und freie Sätze (Art „text“) aus den
 * Texten des Spiels.
 * Abhängigkeiten: i18n/sprache.ts, texte/texte.ts, daten/laden.ts, inhalte/de/eroeffnungsfamilien.json.
 */
import { istTextschluessel, t } from "../../i18n/sprache";
import type { Gegnerdaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import familien from "../../../../inhalte/de/eroeffnungsfamilien.json";
import { spielsprache, tSpiel } from "../texte/texte";

/** So viele Zeilen verrät die Lupe. */
export const LUPENZEILEN = 2;
/** Präfix der Eröffnungen aus der Praxis („praxis:Italian Game“). */
const PRAXIS = "praxis:";

/** Lichess-Familien, längste zuerst (sonst träfe „Queen's Gambit“ vor „… Declined“). */
const FAMILIEN: readonly (readonly [string, string])[] = Object.entries(
  familien.familien as Record<string, string>,
).sort((a, b) => b[0].length - a[0].length);

/**
 * Der Eröffnungsname im Steckbrief in der Spielsprache: im Deutschen die Familie übersetzt
 * (inhalte/de/eroeffnungsfamilien.json), die Variante bleibt englisch (Entscheidung R12, wie
 * schach/theorienamen.ts). Warum (Spieltest Akt 3 und 4): Die Lupe zeigte „Queen's Gambit Declined“.
 * Beispiel: „praxis:Queen's Gambit Declined“ → „Abgelehntes Damengambit“; „Italian Game: Two
 * Knights“ → „Italienische Partie: Two Knights“; Englisch bleibt, wie es ist.
 */
export function eroeffnungsname(wert: string): string {
  const name = wert.replace(PRAXIS, "");
  if (spielsprache() !== "de") return name;
  const treffer = FAMILIEN.find(([englisch]) => name.startsWith(englisch));
  return treffer ? treffer[1] + name.slice(treffer[0].length) : name;
}

/**
 * Name einer Eröffnung des Steckbriefs in der Sprache des Spiels (Schlussrunde 8.12.2026: die Lupe
 * zeigte die englischen Lichess-Namen). Warum eigene Texte statt der Eröffnungsbänder der App:
 * Die Lupe zeigt vor der Partie, die Bänder laden erst mit dem Praxisbuch.
 * Eingabe: Wert aus gegner.json, etwa „praxis:French Defense“ oder „Italienisch“.
 * Ausgabe: „Französische Verteidigung“ (englisch „French Defense“); ohne Text der Wert selbst.
 */
export function eroeffnungsname(wert: string): string {
  const name = wert.replace(PRAXIS, "");
  const schluessel = `steckbrief.eroeffnungsname.${name.toLowerCase().replace(/[^a-z]/g, "")}`;
  const text = tSpiel(schluessel);
  return text === schluessel ? name : text;
}

/**
 * Eine Zeile als Satz. Beispiel: { art: „fehlerart“, wert: „figurHaengen“ } → „Schwäche: eine
 * Figur hängen lassen (W1)“; { art: „stil“, wert: „angreifer“ } → „Stil: Angreifer“.
 */
export function steckbriefzeile(zeile: Gegnerdaten["steckbrief"][number]): string {
  switch (zeile.art) {
    case "fehlerart": {
      const schluessel = `fehlerart.${zeile.wert}`;
      return tSpiel("steckbrief.schwaeche", {
        text: istTextschluessel(schluessel) ? t(schluessel) : zeile.wert,
      });
    }
    case "stil": {
      const schluessel = `stil.${zeile.wert}`;
      return tSpiel("steckbrief.stil", {
        text: istTextschluessel(schluessel) ? t(schluessel) : zeile.wert,
      });
    }
    case "fleck":
      return tSpiel(`steckbrief.fleck.${zeile.wert}`);
    case "eroeffnung":
      return tSpiel("steckbrief.eroeffnung", { text: eroeffnungsname(zeile.wert) });
    case "text":
      // Freier Satz (Mrs. Okafor: Lagos); der Wert ist ein Textschlüssel der Spieltexte.
      return tSpiel(zeile.wert);
  }
}

/**
 * Was die Lupe vor der Partie verrät: die ersten Zeilen des Steckbriefs und die Immunität gegen
 * Sprüche. Beispiel Rosa: „Stil: Verteidiger“, „…“, „Sprüche verpuffen: Großes Maul, Grübelfalle“.
 */
export function lupenzeilen(gegner: Gegnerdaten): readonly string[] {
  const zeilen = gegner.steckbrief.slice(0, LUPENZEILEN).map(steckbriefzeile);
  return [...zeilen, ...immunzeile(gegner)];
}

/** Die Zeile „Diese Sprüche verpuffen hier: …“, leer ohne Immunität. */
function immunzeile(gegner: Gegnerdaten): readonly string[] {
  const immun = gegner.immunGegen ?? [];
  if (immun.length === 0) return [];
  const namen = immun.map((k) => tSpiel(`karte.${k}.name`)).join(", ");
  return [tSpiel("steckbrief.immun", { karten: namen })];
}

/**
 * Die freigeschalteten Zeilen eines Gegners als Sätze, in der Reihenfolge des Freischaltens.
 * Beispiel: Jo nach der Limo (Zeile 0) → „Blinder Fleck: übersieht Rückzüge“. Unbekannte Nummern
 * (Daten geändert) fallen weg.
 */
export function freigeschalteteZeilen(stand: Abenteuerstand, gegner: Gegnerdaten): string[] {
  const nummern = stand.figuren.find((f) => f.kennung === gegner.kennung)?.steckbrief ?? [];
  return nummern.flatMap((i) => {
    const zeile = gegner.steckbrief[i];
    return zeile ? [steckbriefzeile(zeile)] : [];
  });
}

/** Der Steckbrief über der Deckwahl: Überschrift und Zeilen (leer: kein Kasten). */
export interface Deckwahlsteckbrief {
  readonly titel: string;
  readonly zeilen: readonly string[];
}

/**
 * Was die Deckwahl über den Gegner zeigt: mit der Lupe ihre Zeilen, dazu immer die
 * freigeschalteten, ohne Doppelungen; die Immunität nur mit der Lupe. Beispiel: Jo ohne Lupe nach
 * der Limo → „Was du über den Gegner weißt“ mit „Blinder Fleck: übersieht Rückzüge“.
 */
export function deckwahlsteckbrief(
  stand: Abenteuerstand,
  gegnerliste: readonly Gegnerdaten[],
  kennung: string,
  mitLupe: boolean,
): Deckwahlsteckbrief {
  const gegner = gegnerliste.find((g) => g.kennung === kennung);
  if (!gegner) return { titel: "", zeilen: [] };
  const lupe = mitLupe ? gegner.steckbrief.slice(0, LUPENZEILEN).map(steckbriefzeile) : [];
  const zeilen = [...new Set([...lupe, ...freigeschalteteZeilen(stand, gegner)])];
  return {
    titel: tSpiel(mitLupe ? "steckbrief.titel" : "steckbrief.titelBekannt"),
    zeilen: mitLupe ? [...zeilen, ...immunzeile(gegner)] : zeilen,
  };
}

/** Ein Gegner im Tagebuch: Name, freigeschaltete Zeilen und ob er vorbereitet ist. */
export interface Gegnerakte {
  readonly kennung: string;
  readonly name: string;
  readonly zeilen: readonly string[];
  readonly analysiert: boolean;
}

/**
 * Die Gegner, über die der Leser etwas weiß (Abschnitt „Gegner“ im Tagebuch, N2621): jede Figur
 * mit freigeschalteten Zeilen oder dem Zustand „analysiert“, in der Reihenfolge des Spielstands.
 * Beispiel: nach Sams Runde Sam mit „Schwäche: …“ und Coach Delgado als „vorbereitet“.
 */
export function gegnerakten(
  stand: Abenteuerstand,
  gegnerliste: readonly Gegnerdaten[],
): Gegnerakte[] {
  return stand.figuren.flatMap((f) => {
    const gegner = gegnerliste.find((g) => g.kennung === f.kennung);
    if (!gegner) return [];
    const zeilen = freigeschalteteZeilen(stand, gegner);
    if (zeilen.length === 0 && !f.analysiert) return [];
    return [{ kennung: f.kennung, name: tSpiel(gegner.name), zeilen, analysiert: f.analysiert }];
  });
}
