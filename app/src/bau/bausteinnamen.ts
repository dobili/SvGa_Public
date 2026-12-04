// Dateinamen der JS-Bausteine im Bau (vite.config.ts, chunkFileNames).
//
// Rolle im Gesamtbild: Der Service Worker erkennt Zusatzpakete am Dateinamen (src/sw/dateiliste.ts).
// Das Schach-Abenteuer heißt deshalb fest „assets/abenteuer-<hash>.js“. ffish (Regeln der
// Märchenfiguren) besteht aus zwei Bausteinen: dem Code der Bibliothek und einem kleinen Baustein,
// der nur die Adresse der WebAssembly exportiert (Import „ffish-es6/ffish.wasm?url“). Beide hießen
// vorher „assets/ffish-<hash>.js“; der Service Worker hielt sie für zwei Fassungen derselben Datei
// und löschte beim Ablegen des einen den anderen (Prüfbericht PWA, 4.12.2026). Seitdem tragen sie
// eigene Namen: „ffish-code-“ und „ffish-adresse-“.
// Abhängigkeiten: keine (reine Funktion, in Vitest prüfbar).

/** Was die Benennung von einem Baustein braucht (Teil von PreRenderedChunk aus Rolldown). */
export interface Bausteinangaben {
  readonly name: string;
  readonly moduleIds: readonly string[];
}

/** Modul der Bibliothek ffish (npm ffish-es6, Feld „main“). */
const FFISH_CODE = /\/ffish-es6\/ffish\.js$/;
/** Modul, das nur die Adresse der WebAssembly von ffish liefert (Vite, Endung „?url“). */
const FFISH_ADRESSE = /\/ffish-es6\/ffish\.wasm\?url$/;

/**
 * Dateiname eines JS-Bausteins als Muster für Rolldown.
 *
 * Zweck: Zusatzpakete und die beiden Teile von ffish am Namen unterscheidbar machen.
 * Eingabe: Name und Module des Bausteins. Ausgabe: Muster mit „[hash]“.
 * Beispiel: Baustein mit „…/node_modules/ffish-es6/ffish.js“ → „assets/ffish-code-[hash].js“;
 * Baustein „abenteuer“ → „assets/abenteuer-[hash].js“; sonst „assets/[name]-[hash].js“.
 */
export function bausteinDateiname(baustein: Bausteinangaben): string {
  if (baustein.name === "abenteuer") return "assets/abenteuer-[hash].js";
  if (baustein.moduleIds.some((id) => FFISH_ADRESSE.test(id))) {
    return "assets/ffish-adresse-[hash].js";
  }
  if (baustein.moduleIds.some((id) => FFISH_CODE.test(id))) return "assets/ffish-code-[hash].js";
  return "assets/[name]-[hash].js";
}
