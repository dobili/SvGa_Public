/**
 * Die Bühne der Freischaltung auf dem Lernpfad (Wunsch des Autors, 18.12.2026): Neues steht erst
 * im alten Zustand da, die Karte rückt es ins Bild, dann wird es vor den Augen des Lesers frei.
 *
 * Rolle im Gesamtbild: Lernpfad.tsx fragt diesen Hook beim Öffnen. Er vergleicht den Stand
 * (freischaltung.ts) einmal mit dem Merker der gesehenen Freischaltungen und hält das Ergebnis
 * fest, damit eine spätere Änderung die laufende Bühne nicht stört. Ablauf: „vorher“ (Weg mit
 * zurückgehaltenen Freischaltungen, erstes Ziel in der Mitte), nach VORLAUF_MS „frei“ (der echte
 * Stand, die Ziele bekommen die Klasse „freischaltung-jetzt“ für die Animation in
 * stil/freischaltung.css), danach gilt alles als gesehen. Ohne Merker entscheidet gesehenFuer
 * (freischaltung.ts), was als gesehen gilt. „Bewegung reduzieren“:
 * kurzer Vorlauf, Sprung statt Gleiten (die Animation entfällt im Stil).
 * Abhängigkeiten: freischaltung.ts, React.
 */
import { useEffect, useMemo, useState } from "react";
import {
  freischaltungen,
  gesehenFuer,
  merkeGesehen,
  neueFreischaltungen,
  zielDerFreischaltung,
  type Nebenaufgabenkarte,
} from "./freischaltung";
import type { Etappe } from "./lernpfad";

/** So lange steht das Neue im alten Zustand da (Millisekunden), damit man es sieht. */
const VORLAUF_MS = 1400;
/** Vorlauf bei „Bewegung reduzieren“: kein Gleiten, nur ein kurzer Blick auf den alten Zustand. */
const VORLAUF_RUHIG_MS = 500;
/** Klasse der Ziele während der Animation. */
export const KLASSE_FREI = "freischaltung-jetzt";

/** Was der Bildschirm zeigt: die zurückgehaltenen Schlüssel (leer nach der Bühne) und die neuen. */
export interface Freischaltbuehne {
  readonly zurueck: ReadonlySet<string>;
  readonly neu: readonly string[];
}

/** Ob das Gerät „Bewegung reduzieren“ wünscht. */
export function bewegungReduziert(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Die Elemente der Ziele auf dem Weg, ohne doppelte (zwei Stücke im selben Bündel). */
function zielelemente(rahmen: HTMLElement, neu: readonly string[]): HTMLElement[] {
  const ids = [...new Set(neu.map(zielDerFreischaltung))];
  return ids.flatMap((id) => {
    const el = rahmen.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    return el ? [el] : [];
  });
}

/**
 * Die Bühne. Eingaben: Etappen und Nebenaufgaben (null, solange sie laden; dann wartet die
 * Bühne), Rahmen des Wegs. Beispiel: Station 3 seit dem letzten Öffnen fertig → erst offen,
 * nach 1,4 s golden mit Haken und Aufleuchten.
 */
export function useFreischaltbuehne(
  etappen: readonly Etappe[],
  nebenaufgaben: Nebenaufgabenkarte | null,
  rahmen: React.RefObject<HTMLElement | null>,
): Freischaltbuehne | null {
  const jetzt = useMemo(
    () => (nebenaufgaben ? freischaltungen(etappen, nebenaufgaben) : null),
    [etappen, nebenaufgaben],
  );
  const [neu, setzeNeu] = useState<readonly string[] | null>(null);
  const [frei, setzeFrei] = useState(false);
  // Einmal entscheiden, sobald der Stand da ist (Zustand beim Rendern anpassen, ohne Effekt).
  if (neu === null && jetzt !== null) setzeNeu(neueFreischaltungen(jetzt, gesehenFuer(jetzt)));
  useEffect(() => {
    if (!neu || neu.length === 0 || frei) return;
    const ruhig = bewegungReduziert();
    const erstes = rahmen.current && zielelemente(rahmen.current, neu)[0];
    erstes?.scrollIntoView?.({ block: "center", behavior: ruhig ? "auto" : "smooth" });
    const uhr = window.setTimeout(() => setzeFrei(true), ruhig ? VORLAUF_RUHIG_MS : VORLAUF_MS);
    return () => window.clearTimeout(uhr);
  }, [neu, frei, rahmen]);
  useEffect(() => {
    if (!frei || !neu || !jetzt || !rahmen.current) return;
    for (const el of zielelemente(rahmen.current, neu)) el.classList.add(KLASSE_FREI);
    merkeGesehen(jetzt);
  }, [frei, neu, jetzt, rahmen]);
  if (neu === null) return null;
  return { zurueck: frei ? new Set() : new Set(neu), neu };
}
