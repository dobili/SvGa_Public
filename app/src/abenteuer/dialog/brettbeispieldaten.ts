/**
 * Die Brettbeispiele des Spiels aus dem Paket, einmal geladen und von allen geteilt.
 *
 * Rolle im Gesamtbild: Das Brett über der Dialogzeile (dialog/Brettbeispiel.tsx) und der Knopf
 * „Im Buch nachlesen“ (dialog/ImBuchKnopf.tsx, seit 5.12.2026) brauchen dasselbe Beispiel; die
 * Datei daten/brettbeispiele.json wird dafür nur einmal gelesen.
 * Warum eine eigene Datei: Vorher lud Brettbeispiel.tsx selbst; mit zwei Nutzern gehört das Laden
 * an eine Stelle (keine doppelte Logik).
 * Fundmarken (`#brett:fund.seite03`, seit 19.12.2026) nimmt es aus funde.json (fundbeispiel.ts).
 * Abhängigkeiten: paket/paketlader.ts, daten/laden.ts, fundbeispiel.ts,
 * daten/generiert/abenteuer-brettbeispiele (Typ).
 */
import { useEffect, useState } from "react";
import type {
  Beispiel,
  BrettbeispieleDesSchachAbenteuers,
} from "../../daten/generiert/abenteuer-brettbeispiele";
import { ladeSpieldaten, type Funddaten } from "../daten/laden";
import { liesPaketJson } from "../paket/paketlader";
import { beispielAusFund, istFundmarke } from "./fundbeispiel";

const DATEI = "daten/brettbeispiele.json";
let geladen: Promise<BrettbeispieleDesSchachAbenteuers | null> | null = null;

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
  const [funde, setzeFunde] = useState<readonly Funddaten[] | null>(null);
  const fund = istFundmarke(kennung);
  useEffect(() => {
    let aktiv = true;
    if (fund)
      ladeSpieldaten()
        .then((d) => {
          if (aktiv) setzeFunde(d.funde);
        })
        .catch((fehler: unknown) => console.warn("Funde für das Brett nicht geladen:", fehler));
    else
      void ladeBrettbeispiele().then((d) => {
        if (aktiv) setzeDaten(d);
      });
    return () => {
      aktiv = false;
    };
  }, [fund]);
  if (fund) return funde ? beispielAusFund(kennung, funde) : null;
  return daten?.beispiele.find((b) => b.kennung === kennung) ?? null;
}
