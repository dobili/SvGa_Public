/**
 * Der Stand des Lernpfads als Hook: Stationen, Etappen und Nebenaufgaben aus Index, Speicher,
 * Lernstand und nachschlagen.json.
 *
 * Rolle im Gesamtbild: Dieselbe Rechnung braucht der Bildschirm „Dein Weg durchs Buch“
 * (Lernpfad.tsx) und der Wächter der Freischaltungen (Freischaltwaechter.tsx), der auch außerhalb
 * der Karte merkt, dass etwas frei geworden ist (Wunsch des Autors, 18.12.2026). Nichts wird
 * gespeichert.
 * Abhängigkeiten: lernpfad.ts, useNebenaufgaben.ts, daten/laden.ts, bausteine/useDaten.ts,
 * app/lernstand.ts, speicher.
 */
import { useMemo } from "react";
import { useLernstand } from "../../../app/lernstand";
import { ladeIndex, type Datenverzeichnis } from "../../../daten/laden";
import { useSpeicher } from "../../../speicher/speicher";
import { useDaten } from "../bausteine/useDaten";
import { etappen, stationen, type Etappe } from "./lernpfad";
import type { Nebenaufgabenkarte } from "./freischaltung";
import { useLernzielzahlen, useNebenaufgaben } from "./useNebenaufgaben";

/** Der fertige Stand; Nebenaufgaben fehlen (null), solange die Erfolge laden. */
export interface Lernpfadstand {
  readonly index: Datenverzeichnis;
  readonly etappen: readonly Etappe[];
  readonly nebenaufgaben: Nebenaufgabenkarte | null;
}

/** Ladestand: lädt, Fehler mit Meldung oder fertig. */
export type Lernpfadladung =
  | { readonly art: "laedt" }
  | { readonly art: "fehler"; readonly meldung: string }
  | { readonly art: "fertig"; readonly stand: Lernpfadstand };

/**
 * Rechnet den Stand. Beispiel: Kapitel 0 ganz geschafft → etappen[0].stationen[0].fertig.
 * Der Weg wartet auf nachschlagen.json, damit keine Station kurz fertig aussieht (Lernpfad.tsx).
 */
export function useLernpfadstand(): Lernpfadladung {
  const index = useDaten(ladeIndex, "index");
  const fortschritt = useSpeicher((z) => z.daten.fortschritt);
  const lernstand = useLernstand();
  const lernziele = useLernzielzahlen();
  const geladen = index.art === "fertig" ? index.wert : null;
  const nummern = useMemo(() => geladen?.kapitel.map((k) => k.kapitel) ?? [], [geladen]);
  const nebenaufgaben = useNebenaufgaben(nummern);
  const teile = useMemo(() => {
    if (!geladen || lernziele === null) return null;
    const liste = stationen(geladen.kapitel, { fortschritt, lernstand, lernziele });
    return etappen(liste, geladen.kapitel, fortschritt);
  }, [geladen, fortschritt, lernstand, lernziele]);
  if (index.art === "fehler") return { art: "fehler", meldung: index.meldung };
  if (!geladen || !teile) return { art: "laedt" };
  return { art: "fertig", stand: { index: geladen, etappen: teile, nebenaufgaben } };
}
