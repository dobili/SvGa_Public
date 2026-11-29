/**
 * Bewerter der Kipppunktsuche (Regelwerk R14) je Partie: gewöhnliche Auswertungs-Engine oder
 * Fairy-Stockfish, je nach den Regeln der Partie.
 *
 * Rolle im Gesamtbild: dienste.ts fragt hier nach dem Bewerter für sucheKipppunkt (kipppunkt.ts).
 * Warum getrennt: Nach einer verlorenen Drachenpartie in Summit City (Taschen „[Dd]“, Drache „D“)
 * gingen die Stellungen an die gewöhnliche Stockfish-Engine; sie las die FEN nicht und beendete
 * ihren Worker (Befund im Spieler-Durchlauf, 29.11.2026: „Engine-Fehler: Uncaught [object Object]“
 * und die Ausnahme „k“). Varianten, die Fairy-Stockfish spielt (Engineangabe „fairy“), bewertet
 * jetzt auch Fairy-Stockfish, mit derselben Tiefe und Zeit.
 * Abhängigkeiten: engine/engineDienst.ts, engine/fallenurteil.ts, spiel/varianten/alle.ts,
 * spiel/varianten/variantenengine.ts, kipppunkt.ts.
 */
import type { EngineDienst } from "../../engine/engineDienst";
import { wertFuer } from "../../engine/fallenurteil";
import type { Wert } from "../../engine/uci";
import { varianteVon } from "../../spiel/varianten/alle";
import type { Engineangabe } from "../../spiel/varianten/variante";
import type { Variantenengine, Variantenkandidat } from "../../spiel/varianten/variantenengine";
import type { Bewerter } from "./kipppunkt";

/** Rechenzeit und Tiefe je Stellung bei der Kipppunktsuche (klein, damit das Angebot schnell kommt). */
export const KIPPPUNKT_MS = 600;
export const KIPPPUNKT_TIEFE = 10;
const CENTIPAWNS_JE_BAUER = 100;

/** Bewertung mit der gewöhnlichen Engine (Auswertungs-Engine der App), aus Sicht des Lesers. */
export function stockfishBewerter(dienst: Pick<EngineDienst, "bewerte">): Bewerter {
  return async (fen, farbe) => {
    const bewertung = await dienst.bewerte(fen, KIPPPUNKT_MS, 1, {
      art: "tiefe",
      tiefe: KIPPPUNKT_TIEFE,
    });
    const wert = bewertung.varianten[0]?.wert;
    return wert ? wertFuer(wert, farbe) : 0;
  };
}

/** Wert eines Kandidaten (Sicht der Seite am Zug) als Wert aus Sicht von Weiß. */
function wertAusSichtWeiss(k: Variantenkandidat, weissAmZug: boolean): Wert {
  const vorzeichen = weissAmZug ? 1 : -1;
  return "cp" in k.wert
    ? { art: "bauern", bauern: (vorzeichen * k.wert.cp) / CENTIPAWNS_JE_BAUER }
    : { art: "matt", zuege: vorzeichen * k.wert.matt };
}

/**
 * Bewertung mit Fairy-Stockfish für eine Variante mit eigener Engineangabe.
 * Sonderfall: Ist die Variantenengine nicht angemeldet (Zusatzpaket fehlt), lehnt der Bewerter
 * ab; die Kipppunktsuche liefert dann keinen Kipppunkt (usePartiestart.ts fängt das ab).
 */
export function fairyBewerter(
  angabe: Engineangabe,
  holeEngine: () => Variantenengine | null,
): Bewerter {
  return async (fen, farbe) => {
    const engine = holeEngine();
    if (!engine) throw new Error("Die Variantenengine ist nicht geladen.");
    const [bester] = await engine.analysiere({
      fen,
      engine: angabe,
      ms: KIPPPUNKT_MS,
      kandidaten: 1,
      staerke: { tiefe: KIPPPUNKT_TIEFE },
    });
    if (!bester) return 0;
    return wertFuer(wertAusSichtWeiss(bester, fen.split(" ")[1] !== "b"), farbe);
  };
}

/**
 * Der passende Bewerter für eine Partie.
 * Eingaben: Kennung der Variante (oder undefined), gewöhnliche Engine, Zugang zur Variantenengine.
 * Ausgabe: Bewerter für sucheKipppunkt.
 * Beispiel: Drachenfest (Variante „drache“, Engine „fairy“) → Fairy-Stockfish; Clubkampf ohne
 * Variante oder Schach960 (Engine „stockfish“) → Auswertungs-Engine.
 */
export function kipppunktBewerter(
  variante: string | undefined,
  dienst: Pick<EngineDienst, "bewerte">,
  holeEngine: () => Variantenengine | null,
): Bewerter {
  const angabe = varianteVon(variante)?.engine;
  return angabe?.engine === "fairy" ? fairyBewerter(angabe, holeEngine) : stockfishBewerter(dienst);
}
