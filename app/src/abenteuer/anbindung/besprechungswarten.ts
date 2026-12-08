/**
 * Ambrose wartet nicht stumm (Wunsch des Autors, 8.12.2026): Solange die Auswertungs-Engine die
 * Partie durchsieht, sagt er alle 3,5 Sekunden, wo er gerade ist (Eröffnung, Mittelspiel,
 * Endspiel), und dazwischen eine Floskel („Ich zähle die Patzer, keine Sorge, nicht laut.“).
 * So verlässt niemand frustriert die Besprechung.
 *
 * Abschnitt: Fortschritt der Auswertung gedrittelt; eine kurze Partie (unter 50 Halbzügen) hat kein
 * Endspiel und wird halbiert. Satzwahl: abwechselnd Abschnittssatz und Floskel, beim Wechsel des
 * Abschnitts zuerst dessen Satz; je Gruppe ohne Wiederholung, solange es andere Sätze gibt
 * (zieheAus, fester Zufall je Partie). Floskeln nennen keinen Abschnitt, passen also immer.
 * Texte: `besprechung.ambrose.wartet.<abschnitt>.<n>` und `besprechung.ambrose.wartet.floskel.<n>`.
 * Nur mit Ambrose; ohne ihn bleibt der eine Satz `rechnet` (useBesprechung.ts).
 * Rolle im Gesamtbild: Besprechung.tsx zeigt den Satz in der Blase. Abhängigkeiten: React,
 * tischtexte.ts (zieheAus, varianten), texte/texte.ts, ui/komponenten/auswertung/useAuswertung.ts.
 */
import { useEffect, useRef, useState } from "react";
import type { Auswertungsstand } from "../../ui/komponenten/auswertung/useAuswertung";
import { tSpiel } from "../texte/texte";
import { varianten, zieheAus } from "./tischtexte";

/** Wie oft Ambrose einen neuen Satz sagt (Wunsch: alle 3 bis 4 Sekunden). */
export const WARTETAKT_MS = 3500;

/** Unter so vielen Halbzügen hat eine Partie kein Endspiel: zwei Abschnitte statt drei. */
export const KURZE_PARTIE_HALBZUEGE = 50;

/** Wo Ambrose in der Partie gerade ist. */
export type Warteabschnitt = "eroeffnung" | "mittelspiel" | "endspiel";

/** Gruppe der Floskeln. */
const FLOSKELN = "besprechung.ambrose.wartet.floskel";

/** Gruppe der Sätze eines Abschnitts. */
const abschnittsgruppe = (a: Warteabschnitt) => `besprechung.ambrose.wartet.${a}`;

/**
 * Der Abschnitt zum Fortschritt der Auswertung.
 * Beispiel: 40 Halbzüge, 25 von 41 Stellungen erledigt → „mittelspiel“ (kurz, zweite Hälfte);
 * 80 Halbzüge, 60 von 81 → „endspiel“ (letztes Drittel).
 * Sonderfall: gesamt 0 → „eroeffnung“.
 */
export function warteabschnitt(
  erledigt: number,
  gesamt: number,
  halbzuege: number,
): Warteabschnitt {
  const anteil = gesamt > 0 ? erledigt / gesamt : 0;
  const teile = halbzuege < KURZE_PARTIE_HALBZUEGE ? 2 : 3;
  const teil = Math.min(teile - 1, Math.floor(anteil * teile));
  return teil === 0 ? "eroeffnung" : teil === 1 ? "mittelspiel" : "endspiel";
}

/** Was Ambrose zuletzt gesagt hat und wie oft er jede Gruppe schon gebraucht hat. */
export interface Wartezustand {
  readonly satz: string;
  readonly abschnitt: Warteabschnitt;
  readonly floskel: boolean;
  readonly genutzt: Readonly<Record<string, number>>;
}

/**
 * Der nächste Satz: Bei neuem Abschnitt dessen Satz, sonst im Wechsel Floskel und Abschnittssatz.
 * Eingaben: bisheriger Zustand (null am Anfang), aktueller Abschnitt, Kennung der Partie.
 * Beispiel: null, „eroeffnung“ → „Ich sehe mir noch die Eröffnung an. …“; danach eine Floskel.
 */
export function naechsterWartesatz(
  vorher: Wartezustand | null,
  abschnitt: Warteabschnitt,
  partiekennung: string,
): Wartezustand {
  const neu = !vorher || vorher.abschnitt !== abschnitt;
  const floskel = !neu && !vorher.floskel;
  const gruppe = floskel ? FLOSKELN : abschnittsgruppe(abschnitt);
  const genutzt = vorher?.genutzt ?? {};
  const n = genutzt[gruppe] ?? 0;
  const schluessel = zieheAus([gruppe], n, partiekennung);
  return {
    satz: schluessel ? tSpiel(schluessel) : "",
    abschnitt,
    floskel,
    genutzt: { ...genutzt, [gruppe]: n + 1 },
  };
}

/** Alle Wartesätze (für die Höhe der Blase, Besprechungsblase.tsx). */
export function alleWartesaetze(): string[] {
  const gruppen = [
    FLOSKELN,
    ...(["eroeffnung", "mittelspiel", "endspiel"] as const).map(abschnittsgruppe),
  ];
  return gruppen.flatMap(varianten).map((s) => tSpiel(s));
}

/**
 * Der Wartesatz, solange die Auswertung läuft und Ambrose spricht; sonst null.
 * Eingaben: Stand der Auswertung, ob Ambrose spricht, Zahl der Halbzüge, Kennung der Partie.
 */
export function useWartesatz(
  auswertung: Auswertungsstand,
  mitAmbrose: boolean,
  halbzuege: number,
  partiekennung: string,
): string | null {
  const laeuft = auswertung.art === "laeuft" && mitAmbrose;
  const abschnitt =
    auswertung.art === "laeuft"
      ? warteabschnitt(auswertung.erledigt, auswertung.gesamt, halbzuege)
      : "eroeffnung";
  const [zustand, setzeZustand] = useState<Wartezustand | null>(null);
  const abschnittRef = useRef(abschnitt);
  useEffect(() => {
    abschnittRef.current = abschnitt;
    if (!laeuft) return undefined;
    const weiter = () =>
      setzeZustand((v) => naechsterWartesatz(v, abschnittRef.current, partiekennung));
    // Beim Wechsel des Abschnitts sofort dessen Satz, danach im Takt.
    const sofort = setTimeout(weiter, 0);
    const takt = setInterval(weiter, WARTETAKT_MS);
    return () => {
      clearTimeout(sofort);
      clearInterval(takt);
    };
  }, [laeuft, abschnitt, partiekennung]);
  return laeuft && zustand?.satz ? zustand.satz : null;
}
