/**
 * Wirkungen auf das Monatsturnier (Wunsch des Autors, 6.12.2026): Anmelden, eine Partie
 * beginnen, ihr Ergebnis nach dem Partieende zählen, Abbruch als Niederlage, Ehrung und
 * Monatswechsel.
 *
 * Rolle im Gesamtbild: Eine Turnierpartie ist eine gewöhnliche gewertete Partie, die der Leser
 * über die Turnierkarte beginnt; das Turnier merkt sich ihre Kennung (`laeuft`). Ihr Ergebnis
 * schreibt eine Zeile in NACH_PARTIEENDE (speicher/partieprotokoll.ts), wie Duelle und Rivale.
 * Verschwindet die Partie ohne Ende (eine neue Partie hat sie ersetzt), zählt sie wie beim Rivalen
 * als verloren; das prüft der Abgleich (turnierAbgleich), den ein Hook in der Hülle der App nach
 * jeder Änderung aufruft (ui/komponenten/turnier/useTurnierAbgleich.ts). Ist das Turnier
 * abgeschlossen (fünf Partien oder Monatsende), steht die Ehrung in der Historie; im neuen Monat
 * ist das alte Turnier nur noch Historie, und der Leser kann sich neu anmelden.
 * Abhängigkeiten: training/monatsturnier.ts, training/turniertabelle.ts, spiel/wertung.ts,
 * spiel/partie.ts (Typ), speicher/format.ts (Typ).
 */
import type { Wertungstempo } from "../spiel/elomodell";
import type { Partie } from "../spiel/partie";
import { ergebnisFuer } from "../spiel/wertung";
import type { Nutzerdaten } from "../speicher/format";
import {
  istAbgeschlossen,
  monatsschluessel,
  neuesTurnier,
  TURNIERBOTS,
  type Monatsturnier,
  type Turnierehrung,
} from "./monatsturnier";
import type { Rivalenquelle } from "./rivalen";
import { botsDerApp } from "./rivalen";
import { eigeneZeile } from "./turniertabelle";

/** Das Turnier dieses Monats, sonst null. Beispiel: Turnier „2026-11“ am 6.12. → null. */
export function turnierDesMonats(daten: Nutzerdaten, jetzt: Date): Monatsturnier | null {
  const t = daten.turnier.aktuell;
  return t && t.monat === monatsschluessel(jetzt) ? t : null;
}

/** Schreibt das aktuelle Turnier zurück (rein). */
function mitTurnier(daten: Nutzerdaten, aktuell: Monatsturnier | null): Nutzerdaten {
  return { ...daten, turnier: { ...daten.turnier, aktuell } };
}

/** Die Ehrung eines abgeschlossenen Turniers: Platz und Punkte des Lesers. */
export function ehrungVon(turnier: Monatsturnier, jetzt: Date): Turnierehrung {
  const zeile = eigeneZeile(turnier, jetzt);
  return {
    monat: turnier.monat,
    tempo: turnier.tempo,
    platz: zeile.platz,
    punkte: zeile.punkte,
    partien: turnier.partien.length,
  };
}

/** Trägt die Ehrung ein, wenn das Turnier abgeschlossen ist und sie noch fehlt (rein). */
function mitEhrung(daten: Nutzerdaten, turnier: Monatsturnier, jetzt: Date): Nutzerdaten {
  if (!istAbgeschlossen(turnier, jetzt)) return daten;
  if (daten.turnier.historie.some((e) => e.monat === turnier.monat)) return daten;
  const historie = [...daten.turnier.historie, ehrungVon(turnier, jetzt)];
  return { ...daten, turnier: { ...daten.turnier, historie } };
}

/**
 * Meldet den Leser für diesen Monat an (rein).
 * Beispiel: Dezember, Schnellschach, Wertung 1200 → Turnier „2026-12“ mit fünf Bots.
 * Sonderfall: In diesem Monat gibt es schon ein Turnier (auch ein beendetes) → unverändert.
 */
export function meldeAn(
  daten: Nutzerdaten,
  tempo: Wertungstempo,
  wertung: number,
  jetzt: Date,
  quelle: Rivalenquelle = botsDerApp(),
): Nutzerdaten {
  if (turnierDesMonats(daten, jetzt)) return daten;
  const vorher = turnierAbgleich(daten, jetzt);
  const neu = neuesTurnier(jetzt, tempo, wertung, quelle);
  return neu ? mitTurnier(vorher, neu) : vorher;
}

/**
 * Merkt sich die gerade begonnene Turnierpartie (rein).
 * Beispiel: Partie „p7“ gegen „lotte“ → laeuft { bot: "lotte", partieId: "p7" }.
 * Sonderfall: kein Turnier, Bot nicht im Turnier oder schon gespielt → unverändert.
 */
export function mitTurnierstart(
  daten: Nutzerdaten,
  bot: string,
  partieId: string,
  jetzt: Date,
): Nutzerdaten {
  const t = turnierDesMonats(daten, jetzt);
  if (!t || istAbgeschlossen(t, jetzt) || !t.bots.includes(bot)) return daten;
  if (t.partien.some((p) => p.bot === bot)) return daten;
  return mitTurnier(daten, { ...t, laeuft: { bot, partieId } });
}

/** Zählt das Ergebnis der laufenden Turnierpartie (Punkte aus Sicht des Lesers) und ehrt am Ende. */
function zaehle(
  daten: Nutzerdaten,
  t: Monatsturnier,
  punkte: 0 | 0.5 | 1,
  jetzt: Date,
): Nutzerdaten {
  if (!t.laeuft) return daten;
  const partie = { bot: t.laeuft.bot, punkte, partieId: t.laeuft.partieId, datum: jetzt.toISOString() };
  const neu = { ...t, partien: [...t.partien, partie], laeuft: null };
  return mitEhrung(mitTurnier(daten, neu), neu, jetzt);
}

/**
 * Nach dem Partieende (Zeile in NACH_PARTIEENDE, rein): War es die laufende Turnierpartie, zählt
 * ihr Ergebnis; Aufgabe und Zeit zählen als Niederlage wie jede verlorene Partie.
 * Beispiel: Turnierpartie gegen Lotte mit Matt gewonnen → 1 Punkt, laeuft null.
 * Sonderfall: andere Partie, oder das Turnier gehört zu einem vergangenen Monat → unverändert.
 */
export function turnierNachPartie(daten: Nutzerdaten, partie: Partie, jetzt: Date): Nutzerdaten {
  const t = turnierDesMonats(daten, jetzt);
  if (!t?.laeuft || t.laeuft.partieId !== partie.id) return daten;
  const punkte = ergebnisFuer(partie);
  return punkte === null ? daten : zaehle(daten, t, punkte, jetzt);
}

/** Wo steht die laufende Turnierpartie? „offen“, beendet mit Punkten, oder „fehlt“ (Abbruch). */
function lageDerPartie(daten: Nutzerdaten, partieId: string): "offen" | "fehlt" | 0 | 0.5 | 1 {
  const s = daten.spiel;
  if (s.laufend?.id === partieId || s.zurueckgestellt?.id === partieId) return "offen";
  const eintrag = s.partien.find((e) => e.partie.id === partieId);
  if (!eintrag) return "fehlt";
  return ergebnisFuer(eintrag.partie) ?? "offen";
}

/**
 * Der Abgleich nach jeder Änderung (rein): Abbruch zählen, abgeschlossene Turniere ehren, im neuen
 * Monat das alte Turnier abgeben. Gibt dieselben Daten zurück, wenn nichts zu tun ist.
 *
 * Beispiele: Turnierpartie durch eine neue Partie ersetzt → 0 Punkte („Abbruch zählt als
 * Niederlage“); am 1.1. ein Turnier „2026-12“ mit 3 Partien → Ehrung Dezember, aktuell null.
 * Sonderfall: Läuft am Monatsende noch eine Turnierpartie, zählt sie nicht mehr.
 */
export function turnierAbgleich(daten: Nutzerdaten, jetzt: Date): Nutzerdaten {
  const t = daten.turnier.aktuell;
  if (!t) return daten;
  if (t.monat !== monatsschluessel(jetzt)) {
    const geehrt = mitEhrung(daten, { ...t, laeuft: null }, jetzt);
    return mitTurnier(geehrt, null);
  }
  if (!t.laeuft) return mitEhrung(daten, t, jetzt);
  const lage = lageDerPartie(daten, t.laeuft.partieId);
  if (lage === "offen") return daten;
  return zaehle(daten, t, lage === "fehlt" ? 0 : lage, jetzt);
}

/** Zahl der eigenen Partien je Turnier (fünf). Für Texte wie „2 von 5 gespielt“. */
export const EIGENE_PARTIEN = TURNIERBOTS;
