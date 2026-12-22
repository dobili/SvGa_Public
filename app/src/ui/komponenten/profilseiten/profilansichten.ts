/**
 * Die Unterseiten des Profils als Bildschirme der Ansicht „zusatz“ (app/zusatzansichten.ts).
 *
 * Rolle im Gesamtbild: Wie einstellungsansichten.ts: Je Eintrag in PROFILSEITEN entsteht ein
 * Bildschirm, der Router bleibt unverändert.
 * Abhängigkeiten: profilseiten.ts, Profilseitenrahmen.tsx.
 */
import { createElement, type ComponentType } from "react";
import { PROFILSEITEN } from "./profilseiten";
import { Profilseitenrahmen } from "./Profilseitenrahmen";

/** Kennung und Bildschirm je Unterseite. Beispiel: „profil-partien“ → „Deine Partien“. */
export const PROFILANSICHTEN: readonly {
  readonly kennung: string;
  readonly Bildschirm: ComponentType<{ readonly wert: string | null }>;
}[] = PROFILSEITEN.map((seite) => ({
  kennung: seite.kennung,
  Bildschirm: ({ wert }) => createElement(Profilseitenrahmen, { seite, wert }),
}));
