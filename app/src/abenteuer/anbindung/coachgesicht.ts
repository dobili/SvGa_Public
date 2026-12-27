/**
 * Ambroses Gesicht zur laufenden Partie (Coachblick.tsx): legt den Regeln (regeln/coachblick.ts) die
 * Werte vor, die die Hintergrundauswertung schon hat (useHintergrundauswertung.ts). Es rechnet nichts
 * nach: Fehlt auf einem langsamen Gerät ein Wert, bleibt das Gesicht stehen.
 * Abhängigkeiten: regeln/coachblick.ts, regeln/partiemomente.ts, spiel/zuggenauigkeit.ts,
 * ui/komponenten/auswertung/useAuswertung.ts.
 */
import { stellungen, type Partie } from "../../spiel/partie";
import { gewinnwahrscheinlichkeit } from "../../spiel/zuggenauigkeit";
import { bekannterWert } from "../../ui/komponenten/auswertung/useAuswertung";
import { coachgesicht, waageBefragt, type Coachgesicht } from "../regeln/coachblick";
import { bilanzen } from "../regeln/partiemomente";
import type { Partiekarten } from "../schnittstelle/spielstand";

const HUNDERT = 100;

/** Sein Gesicht zur laufenden Partie, aus den schon gerechneten Werten. */
export function gesichtZur(partie: Partie, karten: Partiekarten | null): Coachgesicht {
  const vomHelden = partie.zuege.map((z) => z.von === "leser");
  if (waageBefragt(karten, vomHelden)) return null;
  const held = partie.einstellung.eigeneFarbe;
  const fens = stellungen(partie);
  const material = bilanzen({ fens, vomHelden, held });
  const amZug = held === "white" ? "w" : "b";
  const sicht = fens.flatMap((fen, i) => {
    if (fen.split(" ")[1] !== amZug) return [];
    const wert = bekannterWert(partie.id, fen);
    const weiss = wert === null ? null : gewinnwahrscheinlichkeit(wert);
    const chance = weiss === null || held === "white" ? weiss : HUNDERT - weiss;
    return [{ chance, bilanz: material[i] ?? 0 }];
  });
  return coachgesicht(sicht);
}
