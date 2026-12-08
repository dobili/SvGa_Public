/**
 * Die Brettbeispiele des Spiels aus dem Paket, einmal geladen und von allen geteilt.
 *
 * Rolle im Gesamtbild: Das Brett über der Dialogzeile (dialog/Brettbeispiel.tsx) und der Knopf
 * „Im Buch nachlesen“ (dialog/ImBuchKnopf.tsx, seit 5.12.2026) brauchen dasselbe Beispiel; die
 * Datei daten/brettbeispiele.json wird dafür nur einmal gelesen.
 * Warum eine eigene Datei: Vorher lud Brettbeispiel.tsx selbst; mit zwei Nutzern gehört das Laden
 * an eine Stelle (keine doppelte Logik).
 * Abhängigkeiten: paket/paketlader.ts, daten/generiert/abenteuer-brettbeispiele (Typ).
 */
import { useEffect, useState } from "react";
import type {
  Beispiel,
  BrettbeispieleDesSchachAbenteuers,
} from "../../daten/generiert/abenteuer-brettbeispiele";
import { beiPaketAenderung, liesPaketJson } from "../paket/paketlader";

const DATEI = "daten/brettbeispiele.json";
let geladen: Promise<BrettbeispieleDesSchachAbenteuers | null> | null = null;
/** Nach einem Paket-Update neu lesen (wie oberwelt/moebel.ts). */
beiPaketAenderung(() => {
  geladen = null;
});

/** Die Beispiele aus dem Paket, einmal geladen; null, wenn sie fehlen (Warnung in der Konsole). */
export function ladeBrettbeispiele(): Promise<BrettbeispieleDesSchachAbenteuers | null> {
  geladen ??= liesPaketJson<BrettbeispieleDesSchachAbenteuers>(DATEI).catch((fehler: unknown) => {
    console.warn("Brettbeispiele nicht geladen:", fehler);
    return null;
  });
  return geladen;
}

/**
 * Das Beispiel mit dieser Kennung, sobald die Daten da sind; null, solange sie laden oder wenn es
 * fehlt. Beispiel: useBrettbeispiel("springergabel") → Gabel, Buchabbildung 7.2.
 */
export function useBrettbeispiel(kennung: string): Beispiel | null {
  const [daten, setzeDaten] = useState<BrettbeispieleDesSchachAbenteuers | null>(null);
  useEffect(() => {
    let aktiv = true;
    void ladeBrettbeispiele().then((d) => {
      if (aktiv) setzeDaten(d);
    });
    return () => {
      aktiv = false;
    };
  }, []);
  return daten?.beispiele.find((b) => b.kennung === kennung) ?? null;
}
