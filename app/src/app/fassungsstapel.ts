/**
 * Der Navigationsstapel je Fassung (pwa/fassung.ts, Wunsch des Autors, 3.12.2026): Buch-App ohne
 * Spiel, Spiel allein oder beides.
 *
 * Rolle im Gesamtbild: An dieser einen Stelle legt die App fest, womit sie in einer Fassung
 * beginnt und was sie dort nie zeigt. App.tsx nimmt den Anfangsstapel von hier und ruft
 * `useFassungHalten`; Leiste, Karte auf „Spielen“ und Sprung „#abenteuer“ fragen `mitSpiel`.
 * - „spiel“: Ganz unten liegt immer die Abenteuer-Ansicht (Vollbild ohne Leiste). Die
 *   Zurück-Taste auf ihr verlässt die Android-App, statt in die Buch-App zu führen.
 * - „buch“: Keine Ansicht des Spiels. Ein gesicherter Stapel (gemeinsamer Gerätespeicher beider
 *   Apps) endet vor der ersten.
 * - „voll“: unverändert.
 * Abhängigkeiten: app/stapel.ts, app/navigationsKontext.ts, pwa/fassung.ts,
 * abenteuer/schnittstelle/modul.ts (nur die Kennungen der Ansichten).
 */
import { useEffect } from "react";
import {
  ANSICHT_ABENTEUER,
  ANSICHT_AUFGABEN,
  ANSICHT_BESPRECHUNG,
  ANSICHT_PARTIE,
} from "../abenteuer/schnittstelle/modul";
import type { Fassung } from "../pwa/fassung";
import { useNavigation } from "./navigationsKontext";
import type { Ansicht, Stapel } from "./stapel";

/** Die Abenteuer-Ansicht (Startbild, Hauptmenü, Welt). */
export const ABENTEUERANSICHT: Ansicht = { bildschirm: "zusatz", kennung: ANSICHT_ABENTEUER };

/** Kennungen der Zusatzansichten, die zum Spiel gehören. */
const SPIELANSICHTEN = new Set<string>([
  ANSICHT_ABENTEUER,
  ANSICHT_AUFGABEN,
  ANSICHT_PARTIE,
  ANSICHT_BESPRECHUNG,
]);

/** Gehört die Ansicht zum Schach-Abenteuer? */
export function istSpielansicht(ansicht: Ansicht): boolean {
  return ansicht.bildschirm === "zusatz" && SPIELANSICHTEN.has(ansicht.kennung);
}

/** Der Stapel des Spiels allein: im Bereich „Spielen“, unten die Abenteuer-Ansicht. */
export function spielstapel(): Stapel {
  return { bereich: "spielen", ansichten: [ABENTEUERANSICHT] };
}

/**
 * Der Anfangsstapel einer Fassung.
 *
 * Zweck: Jede Fassung beginnt dort, wo sie hingehört.
 * Eingaben: Fassung, der Stapel, mit dem die App ohne Fassung begänne (Sprung oder gesichert).
 * Ausgabe: der Stapel, oder null, wenn die App auf ihrer Startansicht beginnen soll.
 * Beispiel: „spiel“ → [Abenteuer]; „buch“ mit [Spielen, Abenteuer] → [Spielen];
 * „buch“ mit [Abenteuer] → null (Start wie bisher im Buch).
 * Sonderfall: „spiel“ übergeht den gesicherten Stapel; er gehört zur Buch-App, und das Spiel
 * merkt sich selbst, wo der Leser war (Startbild und Hauptmenü mit „Fortsetzen“).
 */
export function anfangsstapelDerFassung(fassung: Fassung, stapel: Stapel | null): Stapel | null {
  if (fassung === "spiel") return spielstapel();
  if (fassung === "voll" || !stapel) return stapel;
  const bis = stapel.ansichten.findIndex(istSpielansicht);
  if (bis < 0) return stapel;
  const [unten, ...darueber] = stapel.ansichten.slice(0, bis);
  return unten ? { bereich: stapel.bereich, ansichten: [unten, ...darueber] } : null;
}

/**
 * Was die Navigation tun muss, damit der Stapel zur Fassung passt, oder null.
 * Beispiel: „spiel“ mit [Spielen] (etwa nach dem Neubeginn eines Bereichs auf der Absturzseite)
 * → „ersetze“ durch die Abenteuer-Ansicht; „buch“ mit [Buch, Abenteuer] → „zurueck“.
 */
export function korrekturDerFassung(
  fassung: Fassung,
  stapel: Stapel,
): "ersetze" | "zurueck" | "bereich" | null {
  const [unten] = stapel.ansichten;
  if (fassung === "spiel") return istSpielansicht(unten) ? null : "ersetze";
  if (fassung !== "buch") return null;
  if (!stapel.ansichten.some(istSpielansicht)) return null;
  return istSpielansicht(unten) ? "bereich" : "zurueck";
}

/**
 * Hält den Stapel in seiner Fassung (Netz unter allen Einstiegen): Führt doch ein Weg aus dem
 * Spiel hinaus oder in der Buch-App hinein, stellt der Rahmen den passenden Stapel wieder her.
 */
export function useFassungHalten(fassung: Fassung): void {
  const { stapel, ersetze, zurueck, wechsleBereich } = useNavigation();
  useEffect(() => {
    const korrektur = korrekturDerFassung(fassung, stapel);
    if (korrektur === "ersetze") ersetze(ABENTEUERANSICHT);
    else if (korrektur === "zurueck") zurueck();
    else if (korrektur === "bereich") wechsleBereich(stapel.bereich);
    // Die Aufrufe gehören zum festen Reducer; maßgeblich ist der Stapel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fassung, stapel]);
}
