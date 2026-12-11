/**
 * Zeichenerklärung je Seite der Kartenlehre: jedes Zeichen am Brett (Pfeil, Feld, Feld mit
 * Kennung, je Farbe) mit Stichwort, dazu die Bedeutung jeder Kennung.
 *
 * Rolle im Gesamtbild: Befund des Autors (10.12.2026, Kartenerklärung „Sieben Warnsignale“, Seite
 * 2): Das Brett zeigte W1, W2 und W6, die Legende erklärte sie nicht. Seitdem erklärt jede Seite
 * alles, was ihr Brett trägt, und nur das. Werkzeugseiten nehmen die Zeichenreihe des Werkzeugs
 * (ui/werkzeuge/legenden.ts, dieselbe wie auf der Werkzeugkarte der App) und das Kennungsglossar
 * (ui/werkzeuge/kennungen.ts); Seiten mit einem Brettbeispiel nehmen die Stichwörter der Lehre
 * (kartenlehre.json, Feld `zeichen`). Der Dauertest kartenzeichen.test.ts prüft mit
 * `unerklaert`, dass auf keiner Seite etwas offen bleibt.
 * Abhängigkeiten: analyse/werkzeug.ts (Typen), ui/werkzeuge/legenden.ts, ui/werkzeuge/kennungen.ts,
 * i18n, texte/texte.ts.
 */
import type { Markierung } from "../../analyse/werkzeug";
import type { Lehre } from "../../daten/generiert/abenteuer-kartenlehre";
import { t, type Textwerte } from "../../i18n/sprache";
import {
  KENNUNGSTRENNER,
  kennungsglossar,
  type Kennungseintrag,
} from "../../ui/werkzeuge/kennungen";
import {
  legendenreihe,
  type Legendenfarbe,
  type Legendenzeichen,
} from "../../ui/werkzeuge/legenden";
import { tSpiel } from "../texte/texte";

/** Eine Zeile der Erklärung: Zeichen, Farbe, Stichwort. */
export interface Zeichenzeile {
  readonly zeichen: Legendenzeichen;
  readonly farbe: Legendenfarbe;
  readonly text: string;
}

/** Die Erklärung einer Seite: Zeichen und Kennungen, beide leer ohne Markierungen. */
export interface Zeichenerklaerung {
  readonly zeichen: readonly Zeichenzeile[];
  readonly kennungen: readonly Kennungseintrag[];
}

/**
 * Woher die Stichwörter kommen: ein Werkzeug (mit den Farbnamen der Sicht), die Lehre oder eine
 * fertige Liste (Karten ohne Werkzeug im Spiel, anbindung/kartenzeichen.ts).
 */
export type Zeichenquelle =
  | { readonly werkzeug: string; readonly farben: Textwerte }
  | { readonly zeichen: Lehre["zeichen"] }
  | { readonly fertig: readonly Zeichenzeile[]; readonly kennungen: readonly Kennungseintrag[] };

/** Leere Erklärung (Seite ohne Brett oder ohne Markierungen). */
export const KEINE_ERKLAERUNG: Zeichenerklaerung = { zeichen: [], kennungen: [] };

/** Das Zeichen einer Markierung: Pfeil, Feld oder Feld mit Kennung (beschriftet). */
function zeichenVon(m: Markierung): Legendenzeichen {
  if (m.typ === "pfeil") return "pfeil";
  return m.text ? "kennung" : "feld";
}

/** Schlüssel eines Zeichens in einer Farbe („pfeil.rot“). */
function art(zeichen: string, farbe: string): string {
  return `${zeichen}.${farbe}`;
}

/** Die Arten am Brett, jede einmal, in der Reihenfolge der Markierungen. */
function artenAmBrett(markierungen: readonly Markierung[]): string[] {
  return [...new Set(markierungen.map((m) => art(zeichenVon(m), m.farbe)))];
}

/** Die Beschriftungen der Felder („W1·W6“, „3x!“). */
function beschriftungen(markierungen: readonly Markierung[]): string[] {
  return markierungen.flatMap((m) => (m.typ === "feld" && m.text ? [m.text] : []));
}

/** Alle Zeilen, die die Quelle anbietet, noch ohne Auswahl. */
function angebot(quelle: Zeichenquelle): Zeichenzeile[] {
  if ("werkzeug" in quelle)
    return (legendenreihe(quelle.werkzeug) ?? []).map((e) => ({
      zeichen: e.zeichen,
      farbe: e.farbe,
      text: t(e.wort, quelle.farben),
    }));
  if ("fertig" in quelle) return [...quelle.fertig];
  return (quelle.zeichen ?? []).map((z) => ({
    zeichen: z.zeichen,
    farbe: z.farbe,
    text: tSpiel(z.text),
  }));
}

/** Die Kennungen der Beschriftungen: aus dem Werkzeug, aus der fertigen Liste, sonst keine. */
function kennungenDer(
  quelle: Zeichenquelle,
  texte: readonly string[],
): { eintraege: readonly Kennungseintrag[]; unbekannt: readonly string[] } {
  if ("werkzeug" in quelle) return kennungsglossar(quelle.werkzeug, texte);
  const liste = "fertig" in quelle ? quelle.kennungen : [];
  const teile = [...new Set(texte.flatMap((b) => b.split(KENNUNGSTRENNER)))];
  return {
    eintraege: liste.filter((k) => teile.includes(k.kennung)),
    unbekannt: teile.filter((teil) => !liste.some((k) => k.kennung === teil)),
  };
}

/**
 * Die Erklärung der Markierungen einer Seite: nur Zeichen, die am Brett stehen, in der Ordnung
 * der Quelle; Kennungen aus Werkzeug oder fertiger Liste (Brettbeispiele tragen keine).
 * Beispiel: Sieben Warnsignale auf ihrem Brett → „[rote Kennung] Signal Weiß … [roter Pfeil]
 * gefährliche Linie“, Kennungen W1 ungedeckte Figur, W2 gefährliche Linie, W6 Gabelgeometrie.
 * Sonderfall: Zeichen ohne Stichwort fehlen hier; `unerklaert` nennt sie.
 */
export function zeichenerklaerung(
  markierungen: readonly Markierung[],
  quelle: Zeichenquelle,
): Zeichenerklaerung {
  if (markierungen.length === 0) return KEINE_ERKLAERUNG;
  const amBrett = new Set(artenAmBrett(markierungen));
  const zeichen = angebot(quelle).filter((z) => amBrett.has(art(z.zeichen, z.farbe)));
  return { zeichen, kennungen: kennungenDer(quelle, beschriftungen(markierungen)).eintraege };
}

/**
 * Was am Brett steht, aber nicht erklärt ist: Arten („feld.gruen“) und Kennungen („W8“).
 * Eingaben: Markierungen, Quelle. Ausgabe: leere Liste, wenn alles erklärt ist.
 * Beispiel: k7-warnsignale vor dem Befund → ["pfeil.rot", "pfeil.gold"].
 */
export function unerklaert(markierungen: readonly Markierung[], quelle: Zeichenquelle): string[] {
  const erklaert = new Set(angebot(quelle).map((z) => art(z.zeichen, z.farbe)));
  const offen = artenAmBrett(markierungen).filter((a) => !erklaert.has(a));
  const texte = beschriftungen(markierungen);
  if (texte.length === 0) return offen;
  return [...offen, ...kennungenDer(quelle, texte).unbekannt];
}
