/**
 * Karte „Gefahrenradar“ im Partie-Deck: Welche eigenen Figuren sind wirklich in Gefahr?
 *
 * Warum neu (Befund des Autors, 25.11.2026): Die Karte zeigte bisher die roten Warnsignale aus
 * Kapitel 4 (W1 ungedeckte Figur, W2 gefährliche Linie …) mit der Kennung „W1“ in der Feldecke.
 * Ein ungedeckter Turm auf h1, den nichts angriff, stand so rot umrandet da, und „W1“ erklärte
 * nichts. Ein Radar für Gefahren zeigt jetzt nur, was der Gegner sofort mit Gewinn schlagen
 * könnte: angegriffen und nicht ausreichend gedeckt, gezählt wie im Buch (Abtauschbilanz), dazu
 * bis 7.12.2026 ein drohendes Matt. Die Markierung trägt seit 7.12.2026 ein „!“ (Farbsehschwäche); eine Zeile beim Ausspielen
 * sagt, was Rot bedeutet. Seit dem 7.12.2026 wirkt die Karte 5 eigene Züge (regeln/kartendauer.ts).
 * Regel: Kapitel 1, „Werte von Angreifer und Verteidiger zählen“ (schach/drohungen.ts, schlaege:
 * Abtauschbilanz jedes Schlages, billigste Figur zuerst).
 * Rolle im Gesamtbild: gerufen von KartenleisteAnzeige.tsx. Abhängigkeiten: schach/drohungen.ts,
 * schach/stellung.ts, analyse/werkzeug.ts (Typ), texte/texte.ts.
 */
import type { Color } from "chessops/types";
import type { Markierung } from "../../analyse/werkzeug";
import { nullzug, schlaege } from "../../schach/drohungen";
import { feldname, gegner, stellungAusFen } from "../../schach/stellung";
import { tSpiel } from "../texte/texte";

/** Was die Karte am Brett zeigt und als Zeile dazu sagt. */
export interface Radarbild {
  readonly markierungen: readonly Markierung[];
  readonly text: string;
}

/**
 * Die eigenen Figuren in Gefahr, als rote Felder mit „!“, und die Zeile dazu.
 * Eingaben: FEN der Partie, eigene Farbe. Beispiel: weißer Turm h1 ungedeckt, aber von nichts
 * angegriffen → keine Markierung, „Gerade ist keine deiner Figuren in Gefahr.“; schwarzer Läufer
 * greift den ungedeckten Springer c3 an → c3 rot.
 * Vereinfacht (Wunsch des Autors, 7.12.2026: „nicht überfrachtet“): Markiert werden nur eigene
 * Figuren, die angegriffen und nicht ausreichend gedeckt sind, sonst nichts. Kein König bei Schach
 * oder drohendem Matt mehr; dafür gibt es „Was droht?“. Gezählt wird mit Wert, wie im Buch: Die
 * Figur ist in Gefahr, wenn der Gegner sie mit positiver Abtauschbilanz schlagen könnte.
 * Sonderfälle: Steht der eigene König im Schach, gilt dieselbe Frage (der König selbst zählt nie);
 * eine unlesbare Stellung ergibt nichts und keine Zeile.
 */
export function gefahrenradar(fen: string, eigene: Color): Radarbild {
  const stellung = stellungAusFen(fen);
  const regeln = stellung.ok ? stellung.wert.regeln : null;
  if (!regeln) return { markierungen: [], text: "" };
  const felder = new Set(
    schlaege(nullzug(regeln, gegner(eigene)))
      .filter((zug) => zug.bilanz > 0 && zug.geschlagen !== "king")
      .map((zug) => zug.nach),
  );
  const markierungen = [...felder].map((f) => rot(feldname(f)));
  const schluessel = markierungen.length > 0 ? "gefahr" : "keine";
  return { markierungen, text: tSpiel(`karte.gefahrenradar.${schluessel}`) };
}

/**
 * Zeichen in der Feldecke: Rot allein erkennt nicht jeder (Spieltest P4, 7.12.2026: bei
 * Rot-Schwäche kaum vom dunklen Feld zu unterscheiden). Das Ausrufezeichen erklärt sich selbst,
 * anders als die frühere Kennung „W1“.
 */
const GEFAHRZEICHEN = "!";

/** Ein rotes Feld mit Ausrufezeichen. */
function rot(feld: string): Markierung {
  return { typ: "feld", farbe: "rot", feld, text: GEFAHRZEICHEN };
}
