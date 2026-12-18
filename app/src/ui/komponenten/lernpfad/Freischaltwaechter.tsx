/**
 * Wächter der Freischaltungen (Wunsch des Autors, 18.12.2026): Wird auf dem Lernpfad etwas frei
 * (Station fertig, Kapiteltest, Orden, ein Stück der Nebenaufgaben), öffnet sich kurz die Karte
 * „Dein Weg durchs Buch“, und man sieht es dort frei werden (useFreischaltbuehne.ts).
 *
 * Rolle im Gesamtbild: Steht in App.tsx neben der Gratulation (Ringfeier). Er rechnet denselben
 * Stand wie der Lernpfad (useLernpfadstand.ts) und vergleicht ihn mit dem Merker der gesehenen
 * Freischaltungen. Er öffnet die Karte nicht im Schach-Abenteuer (dort steht er gar nicht, siehe
 * App.tsx) und nicht während einer laufenden Partie (Wunsch des Autors), auch nicht über einem
 * offenen Dialog (Gratulation, Abzeichenmeldung, Tour): Dann wartet er, bis man fertig ist; nach
 * der Partie kommt die Karte. Steht der Leser schon auf der Karte, zeigt sie das Neue beim
 * nächsten Öffnen. Ohne Merker gilt gesehenFuer (freischaltung.ts). Schweigen die Meldungen
 * (Merker „abzeichenStill“ der Oberflächentests), öffnet er nichts.
 * Abhängigkeiten: freischaltung.ts, useLernpfadstand.ts, Navigation, speicher, Lernpfad.tsx (Wert).
 */
import { useEffect, useMemo } from "react";
import type { Ansicht } from "../../../app/stapel";
import { useNavigation } from "../../../app/navigationsKontext";
import { meldungenStill } from "../fortschritt/abzeichenstand";
import { findePartie } from "../../../speicher/partien";
import { useSpeicher } from "../../../speicher/speicher";
import { freischaltungen, gesehenFuer, neueFreischaltungen } from "./freischaltung";
import { useLernpfadstand } from "./useLernpfadstand";

/** Kurz warten, damit man den Moment sieht, der freischaltet (und offene Dialoge erscheinen). */
const WARTEN_MS = 1500;
/** Abstand der Nachfrage, solange ein Dialog offen ist. */
const NACHFRAGE_MS = 1000;
/** Wert der Ansicht, mit dem Lernpfad.tsx „Weiter“ zeigt (WERT_FREISCHALTUNG dort). */
const WERT = "freischaltung";
/** Die neuen Schlüssel, für die die Karte schon einmal aufging: Wer sie vor der Bühne verlässt,
    sieht das Neue beim nächsten Öffnen, ohne dass sie gleich wieder aufspringt. */
let zuletztGeoeffnet = "";

/** Ob gerade ein modaler Dialog offen ist (Gratulation, Meldung, Tour, Blatt). */
function dialogOffen(): boolean {
  return document.querySelector('[aria-modal="true"]') !== null;
}

/** Ob die Ansicht die Karte jetzt nicht öffnen darf (Karte selbst, laufende Partie). */
function useGesperrt(ansicht: Ansicht): boolean {
  const partieId = ansicht.bildschirm === "partie" ? ansicht.id : null;
  const laeuft = useSpeicher((z) => {
    if (partieId === null) return false;
    const partie = findePartie(z.daten.spiel, partieId);
    return partie !== undefined && partie !== null && !partie.ende;
  });
  const aufDerKarte = ansicht.bildschirm === "zusatz" && ansicht.kennung === "lernpfad";
  return laeuft || aufDerKarte;
}

/** Der Wächter; zeigt selbst nichts. */
export function Freischaltwaechter() {
  const { ansicht, navigiere } = useNavigation();
  const gesperrt = useGesperrt(ansicht);
  const ladung = useLernpfadstand();
  const stand = ladung.art === "fertig" ? ladung.stand : null;
  const jetzt = useMemo(
    () => (stand?.nebenaufgaben ? freischaltungen(stand.etappen, stand.nebenaufgaben) : null),
    [stand],
  );
  useEffect(() => {
    if (!jetzt) return;
    const neu = neueFreischaltungen(jetzt, gesehenFuer(jetzt)).join(" ");
    if (gesperrt || meldungenStill() || neu === "" || neu === zuletztGeoeffnet) return;
    let uhr = 0;
    const versuche = () => {
      if (dialogOffen()) {
        uhr = window.setTimeout(versuche, NACHFRAGE_MS);
        return;
      }
      zuletztGeoeffnet = neu;
      navigiere({ bildschirm: "zusatz", kennung: "lernpfad", wert: WERT });
    };
    uhr = window.setTimeout(versuche, WARTEN_MS);
    return () => window.clearTimeout(uhr);
  }, [jetzt, gesperrt, navigiere]);
  return null;
}
