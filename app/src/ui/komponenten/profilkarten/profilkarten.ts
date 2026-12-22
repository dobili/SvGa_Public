/**
 * Plätze für Karten im Profil (Gamifizierung G4): „Deine Themen“ (P3), „Deine Rekorde“ (P5),
 * „Fundstücke“ (P10), „Rückblicke“ (P12), „Erreichte Ziele“ (P13) und spätere.
 *
 * Rolle im Gesamtbild: Wie die Startkarten (start/startkarten.ts): je Karte eine Datei, je Paket
 * eine Zeile hier. Seit dem Umbau des Profils (22.12.2026) nennt jede Karte ihre Unterseite
 * (`seite`), dort stehen die sichtbaren nach Rang. Das Bot-Album hat eine eigene Zeile.
 * Abhängigkeiten: speicher/format.ts (Typ).
 */
import type { ComponentType } from "react";
import { t } from "../../../i18n/sprache";
import type { Nutzerdaten } from "../../../speicher/format";
import { fundstueckeSichtbar } from "../fundstuecke/album";
import { FundstueckProfilkarte } from "../fundstuecke/FundstueckProfilkarte";
import { Rekordtafel } from "../rekorde/Rekordtafel";
import { ExtrasKarte } from "../extras/ExtrasKarte";
import { hatErreichteZiele } from "../../../training/ziele";
import { ErreichteZiele } from "../ziele/ErreichteZiele";
import { RueckblickProfilkarte } from "../rueckblick/RueckblickKarten";
import { rueckblickeSichtbar } from "../rueckblick/rueckblickwerte";
import { Themenkarte } from "../themen/Themenkarte";

/** Unterseiten des Profils, die Karten aufnehmen (profilseiten/profilseiten.tsx). */
export type Kartenseite = "erfolge" | "rekorde" | "aussehen";

/** Eine Karte im Profil. */
export interface Profilkarte {
  readonly kennung: string;
  /** Reihenfolge: P3 = 10, P5 = 20, P13 = 25, P12 = 30, P10 = 40, P7 = 50. */
  readonly rang: number;
  /** Auf welcher Unterseite des Profils die Karte steht (Umbau 22.12.2026). */
  readonly seite: Kartenseite;
  readonly sichtbar: (daten: Nutzerdaten) => boolean;
  readonly Karte: ComponentType;
  /** Titel der Karte für die zugeklappte Fassung (Klappkarte.tsx, 7.12.2026). */
  readonly titel: () => string;
}

/** Alle Karten im Profil; Pakete fügen je eine Zeile an. */
export const PROFILKARTEN: readonly Profilkarte[] = [
  {
    kennung: "fundstuecke",
    seite: "erfolge",
    titel: () => t("fundstueck.karte.titel"),
    rang: 40,
    sichtbar: fundstueckeSichtbar,
    Karte: FundstueckProfilkarte,
  },
  {
    kennung: "rekorde",
    seite: "rekorde",
    titel: () => t("profil.rekorde.titel"),
    rang: 20,
    sichtbar: () => true,
    Karte: Rekordtafel,
  },
  // P7 Freischaltbare Extras: immer sichtbar, gesperrte als Silhouette mit Bedingung.
  {
    kennung: "extras",
    seite: "aussehen",
    titel: () => t("extras.karte.titel"),
    rang: 50,
    sichtbar: () => true,
    Karte: ExtrasKarte,
  },
  // P13 Eigene Ziele: ab dem ersten erreichten Ziel.
  {
    kennung: "ziele",
    seite: "rekorde",
    titel: () => t("ziel.profil.titel"),
    rang: 25,
    sichtbar: hatErreichteZiele,
    Karte: ErreichteZiele,
  },
  // P12 Monatsrückblick: ältere Rückblicke, sobald ein Monat mit Lerntagen abgeschlossen ist.
  {
    kennung: "rueckblicke",
    seite: "rekorde",
    titel: () => t("rueckblick.profil.titel"),
    rang: 30,
    sichtbar: rueckblickeSichtbar,
    Karte: RueckblickProfilkarte,
  },
  // P3 Meisterschaft je Thema: immer sichtbar, ohne Themen mit einer Einladung zum Üben.
  {
    kennung: "themen",
    seite: "erfolge",
    titel: () => t("themen.karte.titel"),
    rang: 10,
    sichtbar: () => true,
    Karte: Themenkarte,
  },
];
