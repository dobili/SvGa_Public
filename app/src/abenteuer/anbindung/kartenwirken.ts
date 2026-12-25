/**
 * Was eine Karte am Brett zeigt, wenn sie gespielt oder eingesetzt wird: Fingerzeig, Flüstern,
 * Gefahrenradar, Werkzeugkarten, Was droht? und Waage; dazu die Anzeige der Karten mit Dauer in
 * jeder neuen Stellung (Wünsche des Autors, 7.12.2026, regeln/kartendauer.ts).
 *
 * Rolle im Gesamtbild: Hilfe der Kartenleiste (anbindung/KartenleisteAnzeige.tsx) und ihres Hooks
 * für Dauerwirkungen (anbindung/useKartendauer.ts). Seit dem 7.12.2026 aus der Kartenleiste
 * ausgelagert, damit dieselbe Rechnung beim Ausspielen und bei jedem weiteren eigenen Zug läuft.
 * Abhängigkeiten: engine/engineDienst.ts, anbindung/kartenwirkungen.ts, anbindung/gefahrenradar.ts,
 * spiel/partie.ts.
 */
import type { Color } from "chessops/types";
import type { Markierung } from "../../analyse/werkzeug";
import { engine } from "../../engine/engineDienst";
import type { Bewerter } from "../../engine/ruhe";
import type { Partie } from "../../spiel/partie";
import type { Kartensorte } from "../schnittstelle/karten";
import { tSpiel } from "../texte/texte";
import { gefahrenradar } from "./gefahrenradar";
import { drohung, waage, werkzeugkarte, type Kartenanzeige } from "./kartenwirkungen";

/** Rechenzeiten der Karten in Millisekunden (R23: Fingerzeig Tiefe 12). */
const FINGERZEIG_MS = 1500;
const FLUESTERN_MS = 2500;
/** Das Werkzeug der Karte „Abzählen“ (Kapitel 1, Angreifer und Verteidiger zählen). */
const ZAEHLWERKZEUG = "k1-zaehlen";

/** Die eigenen Züge der Partie (Zweite Chance erst nach dem ersten eigenen Zug, Dauer in Zügen). */
export function eigeneZuege(partie: Partie): number {
  return partie.zuege.filter((z) => z.von === "leser").length;
}

/** Nimmt den letzten eigenen Zug samt Antwort zurück, unabhängig von `ruecknahmeErlaubt`. */
export function zurueckOhneErlaubnis(partie: Partie): Partie {
  const zuege = [...partie.zuege];
  while (zuege.length > 0 && zuege[zuege.length - 1]?.von !== "leser") zuege.pop();
  zuege.pop();
  return { ...partie, zuege, ende: null, ruecknahmen: partie.ruecknahmen + 1 };
}

/** Der Fingerzeig: nur das Startfeld des besten Zuges. */
export async function fingerzeig(fen: string): Promise<Markierung[]> {
  const bewertung = await engine.bewerte(fen, FINGERZEIG_MS, 1);
  const uci = bewertung.besterZug;
  return uci ? [{ typ: "feld", farbe: "gold", feld: uci.slice(0, 2) }] : [];
}

/**
 * Flüstern: die besten `kandidaten` Züge als Pfeile, ohne Reihenfolge. Die Zahl steht in
 * karten.json (Flüstern drei, Klares Flüstern zwei; bis 25.12.2026 zeigten beide drei).
 */
export async function fluestern(
  fen: string,
  kandidaten: number,
  bewerter: Bewerter = engine,
): Promise<Markierung[]> {
  const bewertung = await bewerter.bewerte(fen, FLUESTERN_MS, kandidaten);
  return bewertung.varianten.flatMap((v) => {
    const uci = v.zuege[0];
    return uci
      ? [
          {
            typ: "pfeil" as const,
            farbe: "gold" as const,
            von: uci.slice(0, 2),
            nach: uci.slice(2, 4),
          },
        ]
      : [];
  });
}

/**
 * Abzählen (seit 7.12.2026 die ganze Partie aktiv): zählt für die Figur, die der Spieler antippt.
 * Eingaben: FEN, eigene Farbe, angetipptes Feld (undefined: der Gastgeber kennt keine Tipps, dann
 * wie bisher die am stärksten bedrohte eigene Figur). Ohne Figur auf dem Feld: kein Bild, nur der
 * Hinweis, eine Figur anzutippen.
 * Regel: Kapitel 1, Zählen von Angreifern und Verteidigern, mit Wert.
 */
export function abzaehlen(fen: string, eigene: Color, angetippt?: string | null): Kartenanzeige {
  if (angetippt === undefined) return werkzeugkarte(fen, ZAEHLWERKZEUG, eigene);
  const brett = fen.split(" ")[0] ?? "";
  if (!angetippt || !figurAuf(brett, angetippt)) {
    return { markierungen: [], text: tSpiel("karte.abzaehlen.tippen") };
  }
  return werkzeugkarte(fen, ZAEHLWERKZEUG, eigene, angetippt);
}

/** Steht auf dem Feld eine Figur? Liest das Brett der FEN („rnbqkbnr/…“), Feld „e4“. */
function figurAuf(brett: string, feld: string): boolean {
  const linie = feld.charCodeAt(0) - "a".charCodeAt(0);
  const reihe = Number(feld.slice(1));
  const zeile = brett.split("/")[8 - reihe];
  if (zeile === undefined || linie < 0) return false;
  let spalte = 0;
  for (const zeichen of zeile) {
    const leer = Number(zeichen);
    if (Number.isNaN(leer)) {
      if (spalte === linie) return true;
      spalte += 1;
    } else {
      spalte += leer;
    }
    if (spalte > linie) return false;
  }
  return false;
}

/**
 * Was eine Karte mit Anzeige in dieser Stellung zeigt: beim Ausspielen, bei jedem Einsatz und, bei
 * Karten mit Dauer, in jeder neuen Stellung. `werkzeug` wählt bei Karten mit Auswahl das Werkzeug.
 * Ausgabe: null für Karten ohne Anzeige (Zweite Chance, Mentor-Zug, Sprüche, Remis …).
 */
export async function kartenbild(
  sorte: Kartensorte,
  fen: string,
  eigene: Color,
  angetippt?: string | null,
  werkzeug?: string,
): Promise<Kartenanzeige | null> {
  const wirkung = sorte.wirkung;
  switch (wirkung.art) {
    case "fingerzeig":
      return { markierungen: await fingerzeig(fen), text: "" };
    case "fluestern":
      return { markierungen: await fluestern(fen, wirkung.kandidaten), text: "" };
    case "gefahrenradar":
      // Nur was wirklich in Gefahr ist, mit einer Zeile dazu (gefahrenradar.ts).
      return gefahrenradar(fen, eigene);
    case "werkzeug":
      if (wirkung.werkzeug === ZAEHLWERKZEUG) return abzaehlen(fen, eigene, angetippt);
      return werkzeugkarte(fen, werkzeug ?? wirkung.werkzeug, eigene);
    case "drohung":
      return drohung(fen);
    case "waage":
      return waage(fen);
    default:
      return null;
  }
}
