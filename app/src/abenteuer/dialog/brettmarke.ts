/**
 * Brettbeispiel im Dialog (Wunsch des Autors, 22.11.2026): aus der Marke `#brett:kennung` oder
 * `#brett:kennung.bild` das Beispiel und Bild bestimmen, und aus den Daten die Stellung mit Pfeilen.
 *
 * Warum: Erklärt eine Figur ein Schachkonzept (Gabel, Fesselung, Opposition …), zeigt sie es an einem
 * kleinen Brett. Wie das Großbild (dialog/grossbild.ts) gehört das Brett zur Zeile, die die Marke
 * trägt; „Weiter“ führt zur nächsten Zeile und schließt es, wenn diese keine Marke hat.
 * Daten: inhalte/abenteuer/brettbeispiele.json (im Paket daten/brettbeispiele.json), schachlich
 * geprüft von pipeline/abenteuer/brettbeispiel_pruefung.py.
 * Abhängigkeiten: dialog/geschichte.ts (Tags), training/uebungsaufgabe.ts, schach/weiterspielen.ts.
 */
import { Chess } from "chessops/chess";
import { parseFen } from "chessops/fen";
import { makeSquare } from "chessops/util";
import type { Markierung } from "../../analyse/werkzeug";
import type { Beispiel } from "../../daten/generiert/abenteuer-brettbeispiele";
import { zugFelder } from "../../schach/weiterspielen";
import { stellungNach } from "../../training/uebungsaufgabe";
import type { Dialogzeile } from "./geschichte";

// Kennung, wahlweise mit Vorsilbe „fund.“ (lose Seite, fundbeispiel.ts), dann die Bildnummer.
const MARKE = /^((?:fund\.)?[a-z][a-zA-Z0-9]*)(?:\.(\d+))?$/;

/** Was eine Marke zeigen will. */
export interface Brettmarke {
  readonly kennung: string;
  readonly bild: number;
}

/**
 * Die Marke einer Zeile oder null. Beispiel: `#brett:springergabel` → { springergabel, 0 },
 * `#brett:mamaspiess.2` → { mamaspiess, 2 }, `#brett:fund.seite03` → { fund.seite03, 0 } (lose
 * Seite, seit 19.12.2026). Sonderfälle: `#brett:aus` und Unsinn → null.
 */
export function brettmarke(tags: Dialogzeile["tags"]): Brettmarke | null {
  const wert = tags.brett?.trim() ?? "";
  const treffer = MARKE.exec(wert);
  if (!treffer?.[1] || treffer[1] === "aus") return null;
  return { kennung: treffer[1], bild: Number(treffer[2] ?? 0) };
}

/** Was das Brett zeichnet: Stellung, Pfeile und Felder, der zuletzt gezeigte Zug. */
export interface Brettbild {
  readonly fen: string;
  readonly markierungen: readonly Markierung[];
  readonly letzterZug: { von: string; nach: string } | null;
  /** Zielfelder als Punkte (seit 16.12.2026: wohin eine Figur ziehen kann). */
  readonly ziele: readonly string[];
  /** Feld des Königs, der matt ist, sonst null (wird rot markiert, Auftrag 16.12.2026). */
  readonly matt: string | null;
}

/** Ein Zwischenstand beim Nachspielen mehrerer Züge: Stellung und der Zug dorthin. */
export interface Zwischenstand {
  readonly fen: string;
  readonly letzterZug: { von: string; nach: string } | null;
}

/**
 * Feld des mattgesetzten Königs oder null. Beispiel: Schäfermatt nach Dxf7# → „e8“.
 * Sonderfälle: kaputte FEN, Patt und Schach ohne Matt → null.
 */
export function mattfeld(fen: string): string | null {
  const setup = parseFen(fen);
  if (setup.isErr) return null;
  const pos = Chess.fromSetup(setup.value);
  if (pos.isErr || !pos.value.isCheckmate()) return null;
  const koenig = pos.value.board.kingOf(pos.value.turn);
  return koenig === undefined ? null : makeSquare(koenig);
}

/**
 * Die Stellungen zwischen zwei Bildern, je Zug eine (Wunsch des Autors, 16.12.2026: der Zug wird
 * gezeigt, nicht nur das Ergebnis). Beispiel: Bild nach 0 → Bild nach 2 ergibt zwei Stände mit je
 * einem Zug. Sonderfälle: Zurück oder kein Fortschritt → leer (das Brett springt).
 */
export function zwischenstaende(b: Beispiel, vonNach: number, bisNach: number): Zwischenstand[] {
  if (bisNach <= vonNach) return [];
  const staende: Zwischenstand[] = [];
  for (let n = vonNach + 1; n <= bisNach; n++) {
    const davor = stellungNach(b.fen, b.zuege.slice(0, n - 1));
    const san = b.zuege[n - 1];
    staende.push({
      fen: stellungNach(b.fen, b.zuege.slice(0, n)),
      letzterZug: san ? zugFelder(davor, san) : null,
    });
  }
  return staende;
}

/**
 * Das Bild eines Beispiels: Stellung nach `nach` Zügen, Pfeile und Felder; null, wenn es das Bild
 * nicht gibt. Beispiel: bauerngabel, Bild 1 → Stellung nach d5, Pfeile d5-c6 und d5-e6, Zug d4-d5.
 */
export function brettbild(b: Beispiel, bild: number): Brettbild | null {
  const angabe = b.bilder[bild];
  if (!angabe) return null;
  const zuege = b.zuege.slice(0, angabe.nach);
  const fen = stellungNach(b.fen, zuege);
  const letzter = zuege.at(-1);
  const letzterZug = letzter ? zugFelder(stellungNach(b.fen, zuege.slice(0, -1)), letzter) : null;
  const matt = mattfeld(fen);
  const markierungen: Markierung[] = [
    ...angabe.felder.map((f) => ({ typ: "feld" as const, farbe: f.farbe, feld: f.feld })),
    ...(matt ? [{ typ: "feld" as const, farbe: "rot" as const, feld: matt }] : []),
    ...angabe.pfeile.map((p) => ({
      typ: "pfeil" as const,
      farbe: p.farbe,
      von: p.von,
      nach: p.nach,
    })),
  ];
  return { fen, markierungen, letzterZug, ziele: angabe.ziele ?? [], matt };
}
