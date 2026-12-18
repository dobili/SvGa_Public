/**
 * Vorspiel einer Partie (Befund B7 des Autors, 18.12.2026): Die App spielt die vorgesehene Linie
 * selbst nach, bis sie zu Ende ist; erst dann zieht der Leser.
 *
 * Warum: In der Fernpartie im Saloon sprach ein Moment von „Ihre Springer decken einander“, aber der
 * Leser hatte selbst gespielt und es gab nur noch einen Springer. Mit Vorspiel passt jeder Moment
 * zur Stellung, die er beschreibt.
 * Ablauf: Ist der Leser am Zug und folgt die Partie der Linie (spiel/vorgabezug.ts,
 * naechsterVorspielzug), spielt die App nach VORSPIEL_MS seinen Zug; die Antwort des Gegners kommt
 * aus derselben Linie (vorgegebenerZug). Ein geführter Moment hält über `halteUhr` das Vorspiel an,
 * bis er geschlossen ist. Eigene Züge des Lesers nimmt die Steuerung im Vorspiel nicht an.
 * Rolle im Gesamtbild: PartieHuelle.tsx legt diese Steuerung unter Schutzengel, Zugerraten und
 * Momente. Abhängigkeiten: spiel/vorgabezug.ts, ui/komponenten/partie/usePartie.ts (Typ).
 */
import { useEffect, useMemo, useState } from "react";
import { leserAmZug, type Partie } from "../../spiel/partie";
import { naechsterVorspielzug } from "../../spiel/vorgabezug";
import type { Partiesteuerung } from "../../ui/komponenten/partie/usePartie";

/** Pause vor jedem Zug des Lesers im Vorspiel (ms): Zeit, den Zug des Gegners zu sehen. */
export const VORSPIEL_MS = 1400;

/**
 * Lage des Vorspiels: läuft es noch, und welchen Zug spielt die App jetzt für den Leser (null: der
 * Gegner ist dran, oder das Vorspiel ist vorbei)?
 * Beispiel: Linie ["e4", "e5"], noch kein Zug, Leser Weiß → { laeuft: true, zugDesLesers: "e4" }.
 */
export function vorspiellage(partie: Partie): { laeuft: boolean; zugDesLesers: string | null } {
  const naechster = partie.ende ? null : naechsterVorspielzug(partie);
  const zugDesLesers = naechster !== null && leserAmZug(partie) ? naechster : null;
  return { laeuft: naechster !== null, zugDesLesers };
}

/**
 * Die Steuerung mit Vorspiel. Ohne Vorspiel oder danach ist sie die übergebene, nur `halteUhr`
 * merkt sich, ob ein geführter Moment offen ist.
 */
export function useVorspiel(s: Partiesteuerung, partie: Partie): Partiesteuerung {
  const [angehalten, setzeAngehalten] = useState(false);
  const { laeuft, zugDesLesers: meinZug } = vorspiellage(partie);
  const { spieleLeser } = s;
  useEffect(() => {
    if (!meinZug || angehalten) return;
    const uhr = setTimeout(() => spieleLeser(meinZug), VORSPIEL_MS);
    return () => clearTimeout(uhr);
  }, [meinZug, angehalten, spieleLeser, partie.zuege.length]);
  return useMemo(
    () => ({
      ...s,
      spieleLeser: laeuft ? () => undefined : s.spieleLeser,
      halteUhr: (an: boolean) => {
        setzeAngehalten(an);
        s.halteUhr(an);
      },
    }),
    [s, laeuft],
  );
}
