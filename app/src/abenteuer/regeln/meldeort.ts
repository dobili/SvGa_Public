/**
 * Die Stelle im Spiel für „Problem melden“ (Auftrag 25.12.2026): Karte, Feld, Questschritte, Akt
 * und Uhr in einer kurzen Zeile.
 *
 * Warum: „Ich komme hier nicht weiter“ lässt sich erst nachstellen, wenn Ort und Schritt dabei
 * sind; abtippen soll sie niemand müssen.
 * Rolle im Gesamtbild: anbindung/Betahinweis.tsx gibt die Zeile dem Meldeformular als `seite` mit;
 * das Dashboard zeigt sie. Kein Name des Helden, keine Partien.
 * Abhängigkeiten: schnittstelle/spielstand.ts, regeln/spieluhr.ts.
 */
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { stundeJetzt } from "./spieluhr";

/** Höchstlänge der Zeile (Feld `seite` in worker/meldungen.ts). */
export const MELDEORT_ZEICHEN = 200;

/** Die Teile des Spielstands, die in die Zeile kommen. */
export type Meldestand = Pick<
  Abenteuerstand,
  "position" | "quests" | "handlung" | "laufendePartie" | "verfolgteQuest" | "spieluhr"
>;

/**
 * Die Zeile zur Stelle im Spiel.
 * Beispiel: Park in Maple Falls, Feld 12,8, Akt 1, 8 Uhr, Quest „besserWerden“ in Schritt 3 →
 * „mapleFalls.park 12,8 · Akt 1 · 8 Uhr · mapleFalls.besserWerden:3“.
 * Sonderfälle: läuft eine Partie, steht ihre Kennung vor den Quests; die verfolgte Quest kommt
 * zuerst, dann die zuletzt angenommenen; was über 200 Zeichen hinausginge, fällt ganz weg.
 */
export function meldeort(stand: Meldestand): string {
  const { karte, x, y } = stand.position;
  const quests = stand.quests
    .filter((q) => !q.erledigt)
    .sort(
      (a, b) =>
        Number(b.kennung === stand.verfolgteQuest) - Number(a.kennung === stand.verfolgteQuest) ||
        b.angenommen.localeCompare(a.angenommen),
    )
    .map((q) => `${q.kennung}:${q.schritt}`);
  const teile = [
    `${karte} ${Math.round(x)},${Math.round(y)}`,
    `Akt ${stand.handlung.akt}`,
    `${stundeJetzt(stand)} Uhr`,
    ...(stand.laufendePartie ? [`Partie ${stand.laufendePartie}`] : []),
    ...quests,
  ];
  return teile.reduce((zeile, teil) => {
    const laenger = zeile === "" ? teil : `${zeile} · ${teil}`;
    return laenger.length <= MELDEORT_ZEICHEN ? laenger : zeile;
  }, "");
}
