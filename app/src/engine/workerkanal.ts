/**
 * Die Engines der App als Web Worker: Stockfish für alles und Fairy-Stockfish als Ersatz für
 * Stellungen, die Stockfish 19 ablehnt.
 *
 * Rolle im Gesamtbild: Der austauschbare Kanal des Engine-Dienstes im Browser (Tests nehmen Node).
 * Fairy-Stockfish liegt für die Schachvarianten ohnehin in der App und spricht dasselbe UCI; ohne
 * UCI_Variant spielt es gewöhnliches Schach.
 * Abhängigkeiten: engineDienst.ts (nur der Typ Kanal), daten/generiert/fairyfassung.ts.
 */
import { FAIRY_JS } from "../daten/generiert/fairyfassung";
import type { Kanal } from "./engineDienst";

/** Adresse der Engine-Datei; die WASM-Datei liegt daneben (siehe skripte/kopiere-engine.mjs). */
const ENGINE_ADRESSE = "/engine/stockfish-19-lite-single.js";

/** Öffnet eine Engine im Browser als Web Worker. */
function workerKanal(adresse: string): Kanal {
  const worker = new Worker(adresse);
  return {
    senden: (befehl) => worker.postMessage(befehl),
    beiZeile: (empfaenger) => {
      worker.onmessage = (ereignis: MessageEvent<unknown>) => {
        if (typeof ereignis.data === "string") empfaenger(ereignis.data);
      };
      worker.onerror = (ereignis) => {
        console.error("Engine-Fehler:", ereignis.message);
      };
    },
    beenden: () => worker.terminate(),
  };
}

/** Kanal zu Stockfish 19 lite. */
export const stockfishKanal = (): Kanal => workerKanal(ENGINE_ADRESSE);

/** Kanal zu Fairy-Stockfish (Pfad wie in fairyEngine.ts, mit Fassung im Namen). */
export const fairyKanal = (): Kanal =>
  workerKanal(`${import.meta.env.BASE_URL}engine-varianten/${FAIRY_JS}`);
