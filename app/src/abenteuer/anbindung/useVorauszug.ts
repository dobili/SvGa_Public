/**
 * Vorauszug (Premove) am Brett der Spielhülle (Regeln in regeln/vorauszug.ts, Bullies 10.12.2026).
 *
 * Bedienung, schlicht und am Handy treffsicher: Ist der Gegner am Zug, wählt ein Tipp eine eigene
 * Figur (hervorgehoben, ihre möglichen Ziele als Punkte), ein zweiter Tipp auf ein Ziel merkt den
 * Zug vor (blauer Pfeil). Ein Tipp daneben oder auf die gewählte Figur hebt alles auf; ein Tipp auf
 * eine andere eigene Figur wählt neu. Kommt der Gegenzug, wird der Vorauszug sofort gespielt, wenn er
 * legal ist; sonst verfällt er still. Genau ein Vorauszug, keine Kette (wie Lichess). Ziehen per
 * Wischen gibt es dabei nicht: Im Zeitdruck ist Tippen sicherer. Kommt der Gegenzug zwischen den
 * beiden Tipps, bleibt die Figur für den gewöhnlichen Zug gewählt.
 *
 * Rolle im Gesamtbild: Hook für anbindung/PartieHuelle.tsx. Ohne Vorauszüge (langsamere Partie,
 * Variante) gibt er die Bedienung zurück, die das Brett sperrt, wie bisher.
 * Abhängigkeiten: regeln/vorauszug.ts, ui/komponenten/brettbedienung/useBrettbedienung.ts.
 */
import { useEffect, useRef, useState } from "react";
import type { Color } from "chessops/types";
import type { Markierung } from "../../analyse/werkzeug";
import type { Brettbedienung } from "../../ui/komponenten/brettbedienung/useBrettbedienung";
import {
  spieleVorauszug,
  vorauszuegeErlaubt,
  vorauszugsziele,
  type Vorauszug,
} from "../regeln/vorauszug";
import { merkeVorauszug } from "./vorauszugsprotokoll";

/** Was der Hook von der Partie braucht. */
export interface Vorauszuglage {
  /** Grundzeit der Uhr in ms; null ohne Uhr. */
  readonly grundzeitMs: number | null;
  readonly variante?: string;
  readonly eigene: Color;
  /** Stellung auf dem Brett. */
  readonly fen: string;
  /** Ist der Leser am Zug (und die Partie offen)? */
  readonly amZug: boolean;
  /** Ist die Partie zu Ende? */
  readonly ende: boolean;
  /** Kennung der Partie und Zahl ihrer Halbzüge (für das Tischereignis „premove“). */
  readonly partieId: string;
  readonly halbzuege: number;
  /** Spielt einen Zug des Lesers (Kurznotation), wie ein getippter Zug. */
  readonly spiele: (san: string) => void;
}

/** Brettbedienung, wenn das Brett gesperrt ist (Gegner am Zug ohne Vorauszüge). */
function gesperrt(basis: Brettbedienung): Brettbedienung {
  return { ...basis, ziele: [], beiFeld: () => undefined, ziehen: null };
}

/**
 * Bedienung und Markierungen des Bretts mit Vorauszug.
 * Eingaben: Lage der Partie, Bedienung für den eigenen Zug (useLeserzug).
 * Ausgabe: die Bedienung für jetzt und die Markierung des vorgemerkten Zugs (blauer Pfeil).
 * Beispiel: Bullet 1+0, Gegner am Zug, Tipp e4, Tipp d5 → Pfeil e4–d5; Gegner zieht …d5 → exd5.
 */
export function useVorauszug(
  lage: Vorauszuglage,
  basis: Brettbedienung,
): { readonly bedienung: Brettbedienung; readonly markierungen: readonly Markierung[] } {
  const erlaubt = vorauszuegeErlaubt(lage.grundzeitMs, lage.variante) && !lage.ende;
  const { fen, eigene, amZug, spiele } = lage;
  // Beides gilt nur in der Stellung, in der es getippt wurde (wie useBrettbedienung, Gemerkt).
  const [gewaehlt, setzeGewaehlt] = useState<{ fen: string; feld: string } | null>(null);
  const [vorgemerkt, setzeVorgemerkt] = useState<(Vorauszug & { fen: string }) | null>(null);
  const verbraucht = useRef<Vorauszug | null>(null);
  const uebernommen = useRef<{ fen: string; feld: string } | null>(null);
  // Der Gegenzug ist da (neue Stellung, Leser am Zug): spielen, wenn er geht; sonst verfällt er.
  useEffect(() => {
    if (!amZug || !vorgemerkt || vorgemerkt.fen === fen || verbraucht.current === vorgemerkt)
      return;
    verbraucht.current = vorgemerkt;
    const versuch = spieleVorauszug(fen, vorgemerkt);
    if (versuch.art === "gespielt") {
      merkeVorauszug(lage.partieId, lage.halbzuege + 1);
      spiele(versuch.san);
    }
    // Nur beim Wechsel an den Zug; `spiele` ist je Zeichnen neu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amZug, fen, vorgemerkt]);
  // Kommt der Gegenzug zwischen den beiden Tipps, bleibt die gewählte Figur gewählt, jetzt für
  // den gewöhnlichen Zug; sonst verpuffte der zweite Tipp (im Bullet teuer, e2e 10.12.2026).
  useEffect(() => {
    if (!amZug || !gewaehlt || gewaehlt.fen === fen || uebernommen.current === gewaehlt) return;
    uebernommen.current = gewaehlt;
    if (vorauszugsziele(fen, gewaehlt.feld, eigene).length > 0) basis.beiFeld(gewaehlt.feld);
    // Nur beim Wechsel an den Zug; `basis` ist je Zeichnen neu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amZug, fen, gewaehlt]);
  if (amZug) return { bedienung: basis, markierungen: [] };
  if (!erlaubt) return { bedienung: gesperrt(basis), markierungen: [] };
  const figur = gewaehlt?.fen === fen ? gewaehlt.feld : null;
  const ziele = figur ? vorauszugsziele(fen, figur, eigene) : [];
  const beiFeld = (feld: string) => {
    if (figur && ziele.includes(feld)) {
      setzeVorgemerkt({ von: figur, nach: feld, fen });
      setzeGewaehlt(null);
      return;
    }
    const eigeneFigur = vorauszugsziele(fen, feld, eigene).length > 0;
    setzeGewaehlt(eigeneFigur && feld !== figur ? { fen, feld } : null);
    setzeVorgemerkt(null);
  };
  const bedienung: Brettbedienung = {
    ...basis,
    ausgewaehlt: figur,
    ziele,
    gesperrt: null,
    beiFeld,
    ziehen: null,
  };
  const gilt = vorgemerkt?.fen === fen ? vorgemerkt : null;
  const markierungen: Markierung[] = gilt
    ? [{ typ: "pfeil", farbe: "blau", von: gilt.von, nach: gilt.nach }]
    : [];
  return { bedienung, markierungen };
}
