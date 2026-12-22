/**
 * Wiederholungskarten im Taktiktrainer, in „Falle oder Köder“ (Empfehlung U9), im
 * Strukturerkenner und im Endspieltrainer.
 *
 * Rolle im Gesamtbild: Eine falsch gelöste Aufgabe wird zur Wiederholungskarte
 * (speicher/fortschritt.ts, notiereTrainerantwort). Die Auswahl des Trainers fragt hier die
 * fälligen Aufgaben ab und bietet sie als Runde an (Modus „Wiederholen“ der Startkarte,
 * ui/trainer/startkarte/einstellung.ts).
 * Abhängigkeiten: speicher, training/wiederholung.ts, useRunde.
 */
import { useMemo } from "react";
import type { Nutzerdaten } from "../../speicher/format";
import { notiereTrainerantwort } from "../../speicher/fortschritt";
import { notiereThemenantwort } from "../../speicher/themenprotokoll";
import { aendere, useSpeicher } from "../../speicher/speicher";
import {
  aufgabenAusKarten,
  faellige,
  trainerkarte,
  type WiederholterTrainer,
} from "../../training/wiederholung";
import type { Runde } from "./useRunde";

/** Die Kennungen der fälligen Aufgaben eines Trainers, die am längsten wartenden zuerst. */
export function useFaelligeAufgaben(trainer: WiederholterTrainer): readonly string[] {
  const karten = useSpeicher((z) => z.daten.karten);
  // Dieselbe Liste, solange sich die fälligen Kennungen nicht ändern: Sonst rechneten die
  // Bereiche, die daraus Aufgaben bauen (Zählen, Röntgen samt Profil, LAP), bei jedem Zeichnen
  // neu (Prüfung beim Übernehmen, 31.10.2026). Kennungen enthalten keinen Zeilenumbruch.
  const schluessel = aufgabenAusKarten(faellige(karten, new Date()), trainer).join("\n");
  return useMemo(() => (schluessel === "" ? [] : schluessel.split("\n")), [schluessel]);
}

/**
 * Meldet die Antwort an die Runde und an die Wiederholungskarte der Aufgabe.
 *
 * Beispiel: „Lösung zeigen“ bei „taktik-b-7.6“ → Runde zählt falsch, Karte in Kasten 1.
 * Gamifizierung G1: Mit Thema (etwa „taktik:gabel“, speicher/themenprotokoll.ts) zählt die
 * Antwort auch im Antwortprotokoll je Thema.
 * `dazu` trägt weitere Folgen der Antwort im selben Schritt ein (Taktikwertung).
 * Sonderfall: Eine zweite Antwort auf dieselbe Aufgabe zählt nicht (wie in useRunde).
 */
export function antworteMitKarte(
  runde: Runde,
  trainer: WiederholterTrainer,
  aufgabe: string,
  richtig: boolean,
  thema: string | null = null,
  dazu: (daten: Nutzerdaten, jetzt: Date) => Nutzerdaten = (daten) => daten,
): void {
  if (runde.ergebnis !== null) return;
  runde.beantworte(richtig);
  const karte = trainerkarte(trainer, aufgabe);
  const jetzt = new Date();
  void aendere((daten) => {
    const mitKarte = notiereTrainerantwort(daten, karte, richtig, jetzt);
    const mitThema =
      thema === null ? mitKarte : notiereThemenantwort(mitKarte, thema, richtig, jetzt);
    return dazu(mitThema, jetzt);
  });
}
