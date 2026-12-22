/**
 * Die Unterseiten des Profils als Liste: Kennung, Name und Inhalt.
 *
 * Rolle im Gesamtbild: Umbau des Profils (Freigabe des Autors, 22.12.2026): Das Profil war mit
 * allen Karten untereinander über acht Bildschirme lang. Jetzt zeigt es nur Name, Wertung, Stufe
 * und Zeilen (Profilzeilen.tsx); die vollständigen Karten stehen unverändert hier. Eine neue
 * Unterseite ist ein Eintrag hier, eine Kennung in kennungen.ts und eine Zeile in Profilzeilen.
 * Abhängigkeiten: Seiteninhalte.tsx, kennungen.ts, i18n (Schlüssel).
 */
import type { ComponentType } from "react";
import type { Textschluessel } from "../../../i18n/sprache";
import type { Profilseite } from "./kennungen";
import {
  Aussehenseite,
  Erfolgsseite,
  Partienseite,
  Rekordseite,
  Wegseite,
  Wertungsseite,
} from "./Seiteninhalte";

/** Eine Unterseite; `Inhalt` bekommt den Wert der Ansicht (die Zeitklasse der Wertung). */
export interface Profilseiteneintrag {
  readonly kennung: Profilseite;
  readonly name: Textschluessel;
  readonly Inhalt: ComponentType<{ readonly wert: string | null }>;
}

/** Alle Unterseiten. */
export const PROFILSEITEN: readonly Profilseiteneintrag[] = [
  { kennung: "profil-wertung", name: "profilseiten.wertung", Inhalt: Wertungsseite },
  { kennung: "profil-erfolge", name: "profilseiten.erfolge", Inhalt: Erfolgsseite },
  {
    kennung: "profil-rekorde",
    name: "profilseiten.rekorde",
    Inhalt: Rekordseite,
  },
  { kennung: "profil-weg", name: "profilseiten.weg", Inhalt: Wegseite },
  {
    kennung: "profil-aussehen",
    name: "profilseiten.aussehen",
    Inhalt: Aussehenseite,
  },
  { kennung: "profil-partien", name: "profilseiten.partien", Inhalt: Partienseite },
];
