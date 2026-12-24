/**
 * Das gewählte Porträt aus dem Schach-Abenteuer als Bildadresse (Extraart „portraet“, seit
 * 4.12.2026) für das Spielerbild.
 *
 * Rolle im Gesamtbild: Gespeichert ist nur die Kennung der Figur (Merker „profilportraet“,
 * extrawahl.ts); das Bild liegt im privaten Abenteuer-Paket. Diese Hilfe lädt es über einen
 * dynamischen Import (abenteuer/anbindung/profilportraet.ts), damit die Buch-Fassung nichts vom
 * Spiel lädt. Fehlt das Paket oder das Bild, gibt sie null: Das Spielerbild zeigt dann das
 * Grundporträt (gewollter Rückfall).
 * Abhängigkeiten: training/extras.ts, React.
 */
import { useEffect, useState } from "react";
import { ladeTeil } from "../../app/teilladen";
import { extraZu } from "../../training/extras";

/**
 * Bildadresse des Porträts zur Kennung, solange es geladen ist; sonst null.
 * Beispiel: „ambrose“ mit Paket → blob:…; „ohne“ oder ohne Paket → null.
 */
export function useExtraportraet(wert: string): string | null {
  const pfad = extraZu("portraet", wert)?.bild ?? null;
  const [bild, setzeBild] = useState<{ pfad: string; adresse: string | null } | null>(null);
  useEffect(() => {
    if (!pfad) return;
    let aktiv = true;
    ladeTeil(() => import("../../abenteuer/anbindung/profilportraet"))
      .then((modul) => modul.ladeProfilportraet(pfad))
      .then(
        (adresse) => aktiv && setzeBild({ pfad, adresse }),
        // Erwarteter Rückfall (kein Netz, kein Cache): das Grundporträt bleibt stehen.
        () => aktiv && setzeBild({ pfad, adresse: null }),
      );
    return () => {
      aktiv = false;
    };
  }, [pfad]);
  return pfad && bild?.pfad === pfad ? bild.adresse : null;
}
