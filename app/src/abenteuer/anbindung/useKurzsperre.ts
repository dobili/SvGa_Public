/**
 * Kurze Sperre nach dem Öffnen eines Fensters: Knöpfe, die an derselben Stelle liegen wie der
 * Knopf davor, sind die ersten 600 ms gesperrt (`disabled`).
 *
 * Warum: Ein doppelter Tipp traf den Knopf des gerade geöffneten Fensters (eiliger Spieler-Durchlauf,
 * 23. und 24.11.2026). „Weiter“ der Tagebuchmeldung traf „Aufgeben“ der Partie. Die Antwort an Mira
 * traf im Querformat „Zurück“ der Kartenwahl; der Clubkampf begann dann nicht.
 * Seit 24.12.2026 auch für Nachfragen: Ein Doppeltipp auf „Aufgeben“ traf „Ja, aufgeben“, das an derselben
 * Stelle erschien, und die Partie war verloren, ohne dass man die Frage sah.
 * Rolle im Gesamtbild: anbindung/PartieHuelle.tsx (Aufgeben und seine Nachfrage), oberwelt/Deckwahl.tsx
 * (Los, Zurück), anbindung/Paketloeschknopf.tsx und oberwelt/Laden.tsx (derselbe Knopf fragt nach),
 * oberwelt/Aktseite.tsx und oberwelt/Abspann.tsx (Tipppause).
 * Gesperrte Knöpfe nehmen keinen Tipp an; Playwright wartet beim Klick von selbst, bis sie frei sind.
 */
import { useEffect, useState } from "react";

/** So lange nach dem Öffnen sind die Knöpfe gesperrt (ms). */
export const KURZSPERRE_MS = 600;

/**
 * Ob die Knöpfe schon bedienbar sind: zuerst false, nach KURZSPERRE_MS true.
 * Beispiel: Partie öffnet → „Aufgeben“ 600 ms grau, dann wie immer.
 */
export function useKurzsperre(): boolean {
  const [bereit, setzeBereit] = useState(false);
  useEffect(() => {
    const uhr = setTimeout(() => setzeBereit(true), KURZSPERRE_MS);
    return () => clearTimeout(uhr);
  }, []);
  return bereit;
}

/**
 * Für Seiten, die während schnellen Tippens erscheinen: bedienbar erst, wenn KURZSPERRE_MS lang
 * niemand getippt hat; jeder Tipp beginnt die Pause neu. Quer liegt „Weiter“ der Aktseite dort, wo eben
 * noch das „Weiter“ des Gesprächs lag: Wer durchtippte, schloss Aktseite und Abspann ungesehen
 * (Prüfer, 25.12.2026).
 * Sonderfall: Der gesperrte Knopf braucht `pointer-events: none` (aktseite.css), sonst meldet der
 * Browser den Tipp auf ihn nicht.
 */
export function useTipppause(): boolean {
  const [bereit, setzeBereit] = useState(false);
  useEffect(() => {
    if (bereit) return;
    let uhr = setTimeout(() => setzeBereit(true), KURZSPERRE_MS);
    const vonVorn = (): void => {
      clearTimeout(uhr);
      uhr = setTimeout(() => setzeBereit(true), KURZSPERRE_MS);
    };
    window.addEventListener("pointerdown", vonVorn, true);
    return () => {
      clearTimeout(uhr);
      window.removeEventListener("pointerdown", vonVorn, true);
    };
  }, [bereit]);
  return bereit;
}

/**
 * Für Knöpfe, die selbst zur Nachfrage werden („Wirklich löschen?“): Nimmt der zweite Tipp schon
 * an? `frage` ist, was gerade gefragt wird (null: nichts); jede neue Frage beginnt die Sperre neu.
 * Beispiel: „Spiel löschen“ zweimal schnell getippt → es bleibt bei der Frage.
 */
export function useFragesperre(frage: string | null): boolean {
  const [frei, setzeFrei] = useState<string | null>(null);
  useEffect(() => {
    if (frage === null) return;
    const uhr = setTimeout(() => setzeFrei(frage), KURZSPERRE_MS);
    return () => {
      clearTimeout(uhr);
      setzeFrei(null);
    };
  }, [frage]);
  return frage === null || frei === frage;
}
