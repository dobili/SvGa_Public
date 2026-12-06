/**
 * Kennung eines Porträts für das Profil und eigene Bots: ein Bild der Porträtsammlung oder,
 * als Belohnung, das Porträt eines vorgefertigten Bots, den der Leser besiegt hat (Wunsch des
 * Autors vom 6.12.2026).
 *
 * Rolle im Gesamtbild: Profil (speicher/profil.ts) und eigene Bots (speicher/gegner.ts) speichern
 * diese Kennung; die Porträtwahl (ui/profil/Portraetwahl.tsx) bietet Bot-Porträts nur nach einem
 * gewerteten Sieg an (speicher/besiegt.ts). Ein einmal gewähltes Bot-Porträt bleibt, auch wenn
 * die Wertung später zurückgesetzt wird.
 * Abhängigkeiten: engine/gegner.ts, engine/portraetwahl.ts, speicher/besiegt.ts (nur Typ).
 */
import type { Besiegte } from "../speicher/besiegt";
import { GEGNER, gegnerVon } from "./gegner";
import { istPortraetwahl, portraetwahlAus, type Portraetkennung } from "./portraetwahl";

/** Bild der Sammlung („bild-007“) oder Kennung eines vorgefertigten Bots („oma-erna“). */
export type Bildkennung = Portraetkennung | string;

/**
 * Eine gespeicherte Kennung aus Rohdaten: Sammlung (frühere wahl-NN gehen über) oder ein
 * vorgefertigter Bot; sonst null.
 * Beispiel: "bild-007" → "bild-007"; "wahl-07" → "bild-025"; "oma-erna" → "oma-erna"; "x" → null.
 */
export function bildkennungAus(wert: unknown): Bildkennung | null {
  const sammlung = portraetwahlAus(wert);
  if (sammlung) return sammlung;
  return typeof wert === "string" && gegnerVon(wert) ? wert : null;
}

/** Ist das ein Bot-Porträt (keines der Sammlung)? Beispiel: "oma-erna" → true, "bild-007" → false. */
export function istBotbild(kennung: Bildkennung): boolean {
  return !istPortraetwahl(kennung);
}

/**
 * Die vorgefertigten Bots, deren Porträt der Leser nehmen darf: in irgendeiner Zeitklasse
 * gewertet besiegt. Reihenfolge wie in der Gegnerliste.
 * Beispiel: Blitz ["tom"], Klassisch ["oma-erna", "tom"] → ["tom", "oma-erna"] (Listenfolge).
 */
export function freieBotbilder(besiegt: Besiegte): string[] {
  const alle = new Set([...besiegt.blitz, ...besiegt.rapid, ...besiegt.classical]);
  return GEGNER.filter((g) => alle.has(g.kennung)).map((g) => g.kennung);
}
