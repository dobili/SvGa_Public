/**
 * Der Baustein des Abenteuers (Oberwelt, Phaser), einmal je Seite geladen (ausgelagert aus
 * AbenteuerAnsicht.tsx, 23.12.2026, damit auch usePaketzustand.ts ihn vorab laden kann).
 * Abhängigkeiten: modul/abenteuer.tsx (nur dynamisch), schnittstelle/modul.ts.
 */
import { ladeTeil } from "../../app/teilladen";
import type { Abenteuermodul } from "../schnittstelle/modul";

let vorrat: Promise<Abenteuermodul> | null = null;

/** Lädt den Baustein; nach einem Fehler versucht es der nächste Aufruf neu. */
export function ladeModul(): Promise<Abenteuermodul> {
  const lauf = (vorrat ??= ladeTeil(() => import("../modul/abenteuer")).then((m) => m.modul));
  lauf.catch(() => {
    if (vorrat === lauf) vorrat = null;
  });
  return lauf;
}
