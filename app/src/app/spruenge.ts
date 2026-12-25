/**
 * Weitere Sprungziele in der Adresse (Gamifizierung G5), etwa „#aufgabe-taktik-<id>“ für eine
 * geteilte Herausforderung (P9), als Liste zum Eintragen.
 *
 * Rolle im Gesamtbild: App.tsx kennt fest #lizenzen, #aufgaben, #abb-… und #trainer-…; was Pakete
 * oder spätere Werkzeuge an Sprüngen brauchen, tragen sie hier mit einer Zeile ein: ein Muster und
 * die Ansicht dazu. Der erste passende Eintrag gewinnt; der Bereich bestimmt, wohin „Zurück“ führt.
 * Abhängigkeiten: app/stapel.ts (Typen), ui/komponenten/teilen/herausforderungen.ts,
 * pwa/fassung.ts.
 */
import { HERAUSFORDERUNGSSPRUNG } from "../ui/komponenten/teilen/herausforderungen";
import { STELLUNGSSPRUNG } from "../ui/komponenten/teilen/stellungssprung";
import { ANSICHT_ABENTEUER } from "../abenteuer/schnittstelle/modul";
import { mitSpiel } from "../pwa/fassung";
import { NAECHSTER_ANSICHT } from "../training/vorschlagsarten";
import type { Ansicht, Bereich } from "./stapel";

/** Schach-Abenteuer (Schritt 5): „#abenteuer“ öffnet die Startkarte des Spiels im Bereich Spielen. */
const ABENTEUERSPRUNG: Sprung = {
  muster: /^#abenteuer$/,
  bereich: "spielen",
  // Die Buch-App ohne Spiel (Android, pwa/fassung.ts) öffnet nichts; die App startet normal.
  ansicht: () => (mitSpiel() ? { bildschirm: "zusatz", kennung: ANSICHT_ABENTEUER } : null),
};

/** Kurzwege der installierten App und Ziel der Kalendererinnerung (pwa/manifest.ts, 22.12.2026). */
const TAGESSPRUNG: Sprung = {
  muster: /^#tagesaufgabe$/,
  bereich: "training",
  ansicht: () => ({ bildschirm: "zusatz", kennung: NAECHSTER_ANSICHT, wert: "tagesaufgabe" }),
};
const SPIELSPRUNG: Sprung = {
  muster: /^#spielen$/,
  bereich: "spielen",
  ansicht: () => ({ bildschirm: "spielen" }),
};

/** Ein Sprungziel: Muster der Adresse und die Ansicht aus dem Treffer. */
export interface Sprung {
  readonly muster: RegExp;
  readonly bereich: Bereich;
  readonly ansicht: (treffer: RegExpExecArray) => Ansicht | null;
}

/** Alle zusätzlichen Sprünge; je Paket eine Zeile. */
export const SPRUENGE: readonly Sprung[] = [
  // P9: geteilte Aufgabe „#aufgabe-taktik-l-1Vybh“ (ui/komponenten/teilen/herausforderungen.ts).
  HERAUSFORDERUNGSSPRUNG,
  // Geschickte Stellung „#stellung-<FEN>“ (ui/komponenten/teilen/stellungssprung.ts).
  STELLUNGSSPRUNG,
  ABENTEUERSPRUNG,
  TAGESSPRUNG,
  SPIELSPRUNG,
];

/** Ansicht und Bereich zu einem Sprungziel aus der Liste, oder null. */
export function zusatzsprung(
  hash: string,
  liste: readonly Sprung[] = SPRUENGE,
): { ansicht: Ansicht; bereich: Bereich } | null {
  for (const sprung of liste) {
    const treffer = sprung.muster.exec(hash);
    const ansicht = treffer ? sprung.ansicht(treffer) : null;
    if (ansicht) return { ansicht, bereich: sprung.bereich };
  }
  return null;
}
