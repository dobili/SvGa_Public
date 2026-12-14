/**
 * Lädt die Variantenengine (Fairy-Stockfish, etwa 1 MB) und die Regeln der Märchenfiguren (ffish,
 * etwa 1 MB) einmal vorab, sobald eine Variante frei ist, die sie braucht (Teil E der Freigabe vom
 * 14.12.2026).
 *
 * Warum: Beides gehört nicht zur Installation (vite.config.ts, globIgnores; sw/dateiliste.ts), damit
 * die App klein bleibt. Der Service Worker legt jede Datei beim ersten Abruf ab
 * (sw/variantenengine.ts, sw/sprachpakete.ts); ein Abruf hier genügt, und die Varianten gehen danach
 * ohne Netz. Bisher holte nur das Paket des Abenteuers die Engine (abenteuer/paket/paketlader.ts).
 * Ausgabe: "ruht" (nichts nötig), "laedt", "bereit" oder "fehler" (etwa ohne Netz; dann zieht der
 * vorläufige Gegner, ui/komponenten/partie/variantenbotzug.ts).
 * Abhängigkeiten: engine/fairyEngine.ts, spiel/varianten/maerchenregeln.ts.
 */
import { useEffect, useState } from "react";
import { ladeFairyVorab } from "../../../../engine/fairyEngine";
import { ladeMaerchenregeln } from "../../../../spiel/varianten/maerchenregeln";

export type Vorabstand = "ruht" | "laedt" | "bereit" | "fehler";

/**
 * Der Hook. Eingaben: ob eine freie Variante die Engine braucht und ob eine Märchenfiguren braucht.
 * Beispiel: Drei-Schach frei → lädt die Engine; Drache frei → dazu ffish.
 */
export function useVariantenengineVorab(engine: boolean, maerchen: boolean): Vorabstand {
  // Der Stand gehört zu einem Auftrag; ein neuer Auftrag gilt bis zur Antwort als „laedt“.
  const auftrag = `${engine}-${maerchen}`;
  const [stand, setzeStand] = useState<{ auftrag: string; wert: Vorabstand } | null>(null);
  useEffect(() => {
    if (!engine) return;
    let aktiv = true;
    const arbeit = maerchen
      ? Promise.all([ladeFairyVorab(), ladeMaerchenregeln()])
      : ladeFairyVorab();
    arbeit.then(
      () => aktiv && setzeStand({ auftrag, wert: "bereit" }),
      (fehler: unknown) => {
        console.warn("Variantenengine nicht vorab geladen", fehler);
        if (aktiv) setzeStand({ auftrag, wert: "fehler" });
      },
    );
    return () => {
      aktiv = false;
    };
  }, [engine, maerchen, auftrag]);
  if (!engine) return "ruht";
  return stand?.auftrag === auftrag ? stand.wert : "laedt";
}
