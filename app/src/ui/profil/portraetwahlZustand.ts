/**
 * Zustand der Porträtwahl: Art (auswählen oder kein Bild), die angezeigte Gruppe (Altersgruppe
 * oder „Besiegte Bots“) und das gewählte Porträt.
 *
 * Rolle im Gesamtbild: Gemeinsam für das Profil des Lesers (ProfilEditor.tsx) und eigene Bots
 * (GegnerEditor.tsx); seit 6.12.2026 dieselbe Sammlung für beide (Wunsch des Autors). Das
 * Ergebnis ist ein Profilbild (speicher/profil.ts) oder null.
 * Abhängigkeiten: speicher/profil.ts, engine/portraetwahl.ts, React.
 */
import { useState } from "react";
import { istBotbild, type Bildkennung } from "../../engine/bildkennung";
import { gruppeVon, type Altersgruppe } from "../../engine/portraetwahl";
import type { Profilbild } from "../../speicher/profil";

export type Bildart = "wahl" | "keins";
/** Eine Altersgruppe der Sammlung oder „Besiegte Bots“ (Belohnung, engine/bildkennung.ts). */
export type Bildgruppe = Altersgruppe | "bots";
/** Kennung der Gruppe „Besiegte Bots“. */
export const BOTGRUPPE = "bots";

/** Gruppe, die ohne gewähltes Porträt zuerst offen ist. */
const ANFANGSGRUPPE: Altersgruppe = "jungErwachsen";

export interface Portraetwahlzustand {
  readonly art: Bildart;
  readonly setzeArt: (art: Bildart) => void;
  readonly gruppe: Bildgruppe;
  readonly setzeGruppe: (gruppe: Bildgruppe) => void;
  readonly wahl: Bildkennung | null;
  readonly setzeWahl: (kennung: Bildkennung) => void;
  /** Das Ergebnis; null bei „kein Bild“ oder ohne Wahl. */
  readonly bild: Profilbild | null;
}

/**
 * Der Zustand ab einem gespeicherten Bild. Beispiel: Start { art: "wahl", kennung: "bild-025" } →
 * Art „Auswählen“, Gruppe „Jugendliche“ offen, bild-025 markiert; Start „tom“ → Gruppe „Besiegte Bots“.
 */
export function usePortraetwahl(start: Profilbild | null): Portraetwahlzustand {
  const [art, setzeArt] = useState<Bildart>(start ? "wahl" : "keins");
  const [wahl, setzeWahl] = useState<Bildkennung | null>(start?.kennung ?? null);
  const [gruppe, setzeGruppe] = useState<Bildgruppe>(() => {
    if (!start) return ANFANGSGRUPPE;
    return istBotbild(start.kennung) ? BOTGRUPPE : gruppeVon(start.kennung);
  });
  const bild: Profilbild | null = art === "wahl" && wahl ? { art: "wahl", kennung: wahl } : null;
  return { art, setzeArt, gruppe, setzeGruppe, wahl, setzeWahl, bild };
}
