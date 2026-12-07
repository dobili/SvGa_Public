/**
 * Zustand der Porträtwahl: Art (auswählen oder kein Bild), die angezeigte Gruppe (Altersgruppe
 * oder „Besiegte Bots“) und das gewählte Porträt.
 *
 * Rolle im Gesamtbild: Gemeinsam für das Profil des Lesers (ProfilEditor.tsx) und eigene Bots
 * (GegnerEditor.tsx); seit 6.12.2026 dieselbe Sammlung für beide (Wunsch des Autors). Das
 * Ergebnis ist ein Profilbild (speicher/profil.ts) oder null. Seit 7.12.2026 dazu die Art
 * „Eigenes Bild“ (nur im Profil des Lesers, Wunsch des Autors): das vorbereitete Bild als Daten-URL.
 * Abhängigkeiten: speicher/profil.ts, engine/portraetwahl.ts, React.
 */
import { useState } from "react";
import { istBotbild, type Bildkennung } from "../../engine/bildkennung";
import { gruppeVon, type Altersgruppe } from "../../engine/portraetwahl";
import type { Profilbild } from "../../speicher/profil";

export type Bildart = "wahl" | "eigen" | "keins";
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
  /** Das eigene Bild als Daten-URL (ui/profil/eigenesBild.ts); null: noch keins gewählt. */
  readonly eigenes: string | null;
  readonly setzeEigenes: (daten: string) => void;
  /** Das Ergebnis; null bei „kein Bild“ oder ohne Wahl. */
  readonly bild: Profilbild | null;
}

/**
 * Der Zustand ab einem gespeicherten Bild. Beispiel: Start { art: "wahl", kennung: "bild-025" } →
 * Art „Auswählen“, Gruppe „Jugendliche“ offen, bild-025 markiert; Start „tom“ → Gruppe „Besiegte Bots“.
 */
export function usePortraetwahl(start: Profilbild | null): Portraetwahlzustand {
  const gewaehlt = start?.art === "wahl" ? start.kennung : null;
  const [art, setzeArt] = useState<Bildart>(start ? start.art : "keins");
  const [wahl, setzeWahl] = useState<Bildkennung | null>(gewaehlt);
  const [eigenes, setzeEigenes] = useState<string | null>(
    start?.art === "eigen" ? start.daten : null,
  );
  const [gruppe, setzeGruppe] = useState<Bildgruppe>(() => {
    if (!gewaehlt) return ANFANGSGRUPPE;
    return istBotbild(gewaehlt) ? BOTGRUPPE : gruppeVon(gewaehlt);
  });
  const bild = ergebnis(art, wahl, eigenes);
  return { art, setzeArt, gruppe, setzeGruppe, wahl, setzeWahl, eigenes, setzeEigenes, bild };
}

/** Das Profilbild zur Art. Beispiel: ("eigen", "bild-007", "data:…") → das eigene Bild. */
function ergebnis(
  art: Bildart,
  wahl: Bildkennung | null,
  eigenes: string | null,
): Profilbild | null {
  if (art === "wahl" && wahl) return { art: "wahl", kennung: wahl };
  if (art === "eigen" && eigenes) return { art: "eigen", daten: eigenes };
  return null;
}
