/**
 * Angaben des Monatsturniers für die Oberfläche (Wunsch des Autors, 6.12.2026): Monatsname,
 * Punkte mit halbem Punkt, Name eines Teilnehmers, Vorgabe der Zeitklasse und Wertung bei der
 * Anmeldung. Reine Funktionen über Texten und Daten, ohne React.
 *
 * Rolle im Gesamtbild: Karte (Turnierkarte.tsx), Seite (TurnierSeite.tsx), Kachel
 * (spielseiten.tsx) und Tabelle (Turniertabelle.tsx) teilen diese Angaben. Die Wertung je
 * Zeitklasse kommt wie auf der Karte „Schnell eine Partie“ aus wertung/wertungskacheln.ts (mit
 * Schätzung für Zeitklassen ohne eigene Partie).
 * Abhängigkeiten: training/monatsturnier.ts, wertung/wertungskacheln.ts, engine/gegner.ts, i18n.
 */
import { gegnerVon } from "../../../engine/gegner";
import { t, zahlText, type Textschluessel } from "../../../i18n/sprache";
import type { Wertungstempo } from "../../../spiel/elomodell";
import type { Nutzerdaten } from "../../../speicher/format";
import {
  istAbgeschlossen,
  LESER,
  monatsnummer,
  OHNE_WERTUNG,
  TURNIERBOTS,
  type Monatsschluessel,
  type Monatsturnier,
} from "../../../training/monatsturnier";
import { eigeneZeile } from "../../../training/turniertabelle";
import { wertungskacheln } from "../wertung/wertungskacheln";

/** Seite „Monatsturnier“ unter „Spielen“ (spielseiten.tsx). */
export const TURNIERSEITE = "turnier";

/** Der Monatsname. Beispiel: „2026-12“ → „Dezember“. */
export function monatsname(monat: Monatsschluessel): string {
  return t(`rueckblick.monat.${monatsnummer(monat)}` as Textschluessel);
}

/** Monat mit Jahr. Beispiel: „2026-11“ → „November 2026“. */
export function monatMitJahr(monat: Monatsschluessel): string {
  return t("rueckblick.monatJahr", { monat: monatsname(monat), jahr: monat.slice(0, 4) });
}

/** Punkte mit halbem Punkt als „½“. Beispiel: 2,5 → „2½“, 0,5 → „½“, 3 → „3“. */
export function punkteText(punkte: number): string {
  const ganz = Math.floor(punkte);
  const halb = punkte - ganz >= 0.5;
  if (!halb) return String(ganz);
  return ganz === 0 ? "½" : `${ganz}½`;
}

/** Feinwertung mit höchstens zwei Nachkommastellen. Beispiel: 6,25 → „6,25“. */
export function feinwertungText(wert: number): string {
  return zahlText(wert, 2, false);
}

/** Der Name eines Teilnehmers: der Bot oder „Du“. */
export function teilnehmername(teilnehmer: string): string {
  if (teilnehmer === LESER) return t("turnier.du");
  return gegnerVon(teilnehmer)?.name ?? teilnehmer;
}

/**
 * Die Vorgabe der Zeitklasse: die meistgespielte gewertete, sonst Schnellschach.
 * Beispiel: 3 Blitz- und 1 Schnellschachpartie → Blitz.
 */
export function vorgabeTempo(daten: Nutzerdaten): Wertungstempo {
  const gespielt = wertungskacheln(daten.spiel.wertung).filter((k) => k.partien > 0);
  const meist = [...gespielt].sort((a, b) => b.partien - a.partien)[0];
  return meist?.tempo ?? "rapid";
}

/**
 * Die Wertung für die Anmeldung in einer Zeitklasse: eigene oder geschätzte; ohne gewertete
 * Partie OHNE_WERTUNG. Beispiel: Schnellschach 1240 → 1240.
 */
export function anmeldewertung(daten: Nutzerdaten, tempo: Wertungstempo): number {
  return wertungskacheln(daten.spiel.wertung).find((k) => k.tempo === tempo)?.wert ?? OHNE_WERTUNG;
}

/** Der Stand in Worten. Beispiel: „2 von 5 gespielt · Platz 3 · 1½ Punkte“. */
export function standText(turnier: Monatsturnier, jetzt: Date): string {
  const zeile = eigeneZeile(turnier, jetzt);
  const werte = { platz: zeile.platz, punkte: punkteText(zeile.punkte) };
  if (istAbgeschlossen(turnier, jetzt)) return t("turnier.endstand", werte);
  return t("turnier.stand", { ...werte, gespielt: turnier.partien.length, von: TURNIERBOTS });
}
