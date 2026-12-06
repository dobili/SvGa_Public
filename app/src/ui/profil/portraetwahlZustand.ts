/**
 * Zustand der Porträtwahl: Art (auswählen oder kein Bild), die angezeigte Altersgruppe und das
 * gewählte Porträt der Sammlung.
 *
 * Rolle im Gesamtbild: Gemeinsam für das Profil des Lesers (ProfilEditor.tsx) und eigene Bots
 * (GegnerEditor.tsx); seit 6.12.2026 dieselbe Sammlung für beide (Wunsch des Autors). Das
 * Ergebnis ist ein Profilbild (speicher/profil.ts) oder null.
 * Abhängigkeiten: speicher/profil.ts, engine/portraetwahl.ts, React.
 */
import { useState } from "react";
import { gruppeVon, type Altersgruppe, type Portraetkennung } from "../../engine/portraetwahl";
import type { Profilbild } from "../../speicher/profil";

export type Bildart = "wahl" | "keins";

/** Gruppe, die ohne gewähltes Porträt zuerst offen ist. */
const ANFANGSGRUPPE: Altersgruppe = "jungErwachsen";

export interface Portraetwahlzustand {
  readonly art: Bildart;
  readonly setzeArt: (art: Bildart) => void;
  readonly gruppe: Altersgruppe;
  readonly setzeGruppe: (gruppe: Altersgruppe) => void;
  readonly wahl: Portraetkennung | null;
  readonly setzeWahl: (kennung: Portraetkennung) => void;
  /** Das Ergebnis; null bei „kein Bild“ oder ohne Wahl. */
  readonly bild: Profilbild | null;
}

/**
 * Der Zustand ab einem gespeicherten Bild. Beispiel: Start { art: "wahl", kennung: "bild-025" } →
 * Art „Auswählen“, Gruppe „Jugendliche“ offen, bild-025 markiert.
 */
export function usePortraetwahl(start: Profilbild | null): Portraetwahlzustand {
  const [art, setzeArt] = useState<Bildart>(start ? "wahl" : "keins");
  const [wahl, setzeWahl] = useState<Portraetkennung | null>(start?.kennung ?? null);
  const [gruppe, setzeGruppe] = useState<Altersgruppe>(
    start ? gruppeVon(start.kennung) : ANFANGSGRUPPE,
  );
  const bild: Profilbild | null = art === "wahl" && wahl ? { art: "wahl", kennung: wahl } : null;
  return { art, setzeArt, gruppe, setzeGruppe, wahl, setzeWahl, bild };
}
