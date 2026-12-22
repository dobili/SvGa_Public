/**
 * Taktikwertung: eine eigene Zahl aus dem Taktiktrainer (App-Prüfung, vom Autor freigegeben am
 * 22.12.2026).
 *
 * Rolle im Gesamtbild: Bisher zeigte der Trainer nur Quoten je Thema. Hier zählt jede neue Aufgabe
 * wie eine Partie gegen ihre Schwierigkeit (Elo-Formel wie bei der Wertung aus Partien,
 * spiel/wertungsanfang.ts; deren Verhalten bleibt unberührt). Gelöst heißt wie im Trainer: ohne
 * falschen Zug und ohne Hilfe. Eine schon gewertete Aufgabe (Wiederholung) zählt nicht noch einmal,
 * sonst stiege die Zahl durch Auswendiglernen. Reine Funktionen.
 * Abhängigkeiten: spiel/wertungsanfang.ts (Elo-Formel), speicher/taktikwertungLesen.ts (Typ).
 */
import type { Taktikaufgabe } from "../daten/trainerdaten";
import type { Nutzerdaten } from "../speicher/format";
import type { Taktiktag, Taktikwertung } from "../speicher/taktikwertungLesen";
import { erwartung } from "../spiel/wertungsanfang";

/** Mit dieser Zahl beginnt jeder: die Mitte der leichteren Aufgaben. */
export const TAKTIK_START = 1200;
/** So viele Aufgaben lang ist die Zahl vorläufig und bewegt sich schneller. */
export const TAKTIK_VORLAEUFIG = 20;
const K_VORLAEUFIG = 60;
const K_DANACH = 20;
/** Tiefer fällt die Zahl nicht. */
export const TAKTIK_BODEN = 400;
/** So viele gewertete Aufgaben merkt sich die App; eine ältere darf wieder zählen. */
export const GEWERTET_HOECHSTENS = 500;
/** So viele Übungstage behält der Verlauf. */
const VERLAUF_HOECHSTENS = 400;
/**
 * Schwierigkeit der Aufgaben ohne Lichess-Wertung (Buch): die Mitte ihrer Stufe 1 bis 5. Die
 * Stufen sind an Lichess-Wertungen geeicht (Grenzen 1000, 1300, 1600, 1900).
 */
const STUFENMITTE = [900, 1150, 1450, 1750, 2050] as const;

/** Die Schwierigkeit als Zahl. Beispiele: Lichess-Aufgabe 1432 → 1432; Buchaufgabe, Stufe 3 → 1450. */
export function aufgabenwertung(aufgabe: Pick<Taktikaufgabe, "herkunft" | "schwierigkeit">): number {
  if (aufgabe.herkunft.quelle === "lichess") return aufgabe.herkunft.wertung;
  return STUFENMITTE[aufgabe.schwierigkeit - 1] ?? TAKTIK_START;
}

/** Zählt diese Aufgabe noch? Nein, wenn sie unter den zuletzt gewerteten ist. */
export function zaehltFuerTaktikwertung(stand: Taktikwertung, kennung: string): boolean {
  return !stand.gewertet.includes(kennung);
}

/** Wie viele Aufgaben noch fehlen, bis die Zahl nicht mehr vorläufig ist (0: fest). */
export function bisFest(stand: Taktikwertung): number {
  return Math.max(0, TAKTIK_VORLAEUFIG - stand.aufgaben);
}

/** „2026-12-22“ in Ortszeit. */
function ortstag(jetzt: Date): string {
  const zwei = (n: number) => String(n).padStart(2, "0");
  return `${jetzt.getFullYear()}-${zwei(jetzt.getMonth() + 1)}-${zwei(jetzt.getDate())}`;
}

/** Trägt den Stand des Tages ein: derselbe Tag wird ersetzt, ein neuer angehängt. */
function mitTag(verlauf: readonly Taktiktag[], punkt: Taktiktag): Taktiktag[] {
  const frueher = verlauf.at(-1)?.tag === punkt.tag ? verlauf.slice(0, -1) : verlauf;
  return [...frueher, punkt].slice(-VERLAUF_HOECHSTENS);
}

/**
 * Der Stand nach einer Antwort.
 *
 * Eingaben: Stand, Aufgabe (Kennung und Schwierigkeit als Zahl), gelöst, jetzt.
 * Beispiel: leerer Stand, Aufgabe 1200 gelöst → 1230 (K 60, Erwartung ½); danach dieselbe
 * Aufgabe → unverändert.
 */
export function nachAntwort(
  stand: Taktikwertung,
  aufgabe: { readonly kennung: string; readonly wertung: number },
  geloest: boolean,
  jetzt: Date,
): Taktikwertung {
  if (!zaehltFuerTaktikwertung(stand, aufgabe.kennung)) return stand;
  const alt = stand.zahl ?? TAKTIK_START;
  const k = stand.aufgaben < TAKTIK_VORLAEUFIG ? K_VORLAEUFIG : K_DANACH;
  const punkte = geloest ? 1 : 0;
  const zahl = Math.max(TAKTIK_BODEN, alt + k * (punkte - erwartung(alt, aufgabe.wertung)));
  return {
    zahl,
    aufgaben: stand.aufgaben + 1,
    hoechste: Math.max(stand.hoechste ?? zahl, zahl),
    gewertet: [...stand.gewertet, aufgabe.kennung].slice(-GEWERTET_HOECHSTENS),
    verlauf: mitTag(stand.verlauf, { tag: ortstag(jetzt), zahl: Math.round(zahl) }),
  };
}

/** Dieselbe Rechnung auf den Nutzerdaten (Feld `fortschritt.taktikwertung`). */
export function notiereTaktikwertung(
  daten: Nutzerdaten,
  aufgabe: Pick<Taktikaufgabe, "id" | "herkunft" | "schwierigkeit">,
  geloest: boolean,
  jetzt: Date,
): Nutzerdaten {
  const alt = daten.fortschritt.taktikwertung;
  const eingabe = { kennung: aufgabe.id, wertung: aufgabenwertung(aufgabe) };
  const taktikwertung = nachAntwort(alt, eingabe, geloest, jetzt);
  if (taktikwertung === alt) return daten;
  return { ...daten, fortschritt: { ...daten.fortschritt, taktikwertung } };
}
