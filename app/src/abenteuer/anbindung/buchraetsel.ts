/**
 * App-Seite der Buchrätsel im Spiel (Auftrag F, Freigabe des Autors 5.12.2026): Wie viele fällige
 * Wiederholungskarten des Taktiktrainers bereitliegen, welche Aufgaben die Runde daraus stellt und
 * was eine Antwort in der Karte ändert.
 *
 * Rolle im Gesamtbild: Die Schnittstelle der Buch-App (training/buchraetsel.ts, ladeBuchraetsel)
 * liefert die fälligen Rätsel nur lesend. Hier steht die vereinbarte Wertung: Richtig beim ersten
 * Versuch und ohne Hilfe zählt in der Wiederholung als „richtig“ (werteBuchraetselRichtig der
 * Buch-App, training/buchraetsel.ts); ein Fehlversuch wertet nichts, die Karte bleibt fällig. In Chessfare
 * allein (pwa/fassung.ts, nurSpiel) tut nichts hier etwas: keine Zahl (−1), kein Laden, kein
 * Schreiben (Bedingung des Autors).
 * Die Runde spielt AufgabenAnsicht.tsx mit dem Taktiktrainer; die Wertung kommt über den
 * KartenwertungKontext (ui/trainer/imSpiel.ts) in die Taktikaufgabe.
 * Abhängigkeiten: training/buchraetsel.ts, training/wiederholung.ts, speicher/speicher.ts, pwa/fassung.ts, regeln/buchraetsel.ts.
 */
import { useEffect, useState } from "react";
import type { Taktikaufgabe } from "../../daten/trainerdaten";
import { nurSpiel } from "../../pwa/fassung";
import { speicherzustand } from "../../speicher/speicher";
import {
  ladeBuchraetsel,
  werteBuchraetselRichtig,
  type Buchraetsel,
} from "../../training/buchraetsel";
import {
  aufgabenAusKarten,
  faellige,
  trainerkarte,
  type Karten,
} from "../../training/wiederholung";
import { KEIN_BUCH } from "../regeln/buchraetsel";
import type { Aufgabenauftrag } from "../schnittstelle/aufgaben";
import type { Rundenaufgabe } from "./rundenaufgaben";

/**
 * Zahl der fälligen Taktikkarten für den Dialog, oder KEIN_BUCH in Chessfare allein.
 * Warum synchron und ohne Taktikdaten: Der Dialog braucht die Zahl beim Ansprechen; Karten, deren
 * Aufgabe es nicht mehr gibt, sind selten und fallen erst in der Runde weg (dann „keine Aufgaben“).
 * Beispiel: zwei Taktikkarten seit gestern fällig, eine Strukturkarte → 2.
 */
export function zahlFaelligerBuchraetsel(karten: Karten, jetzt: Date, ohneBuch: boolean): number {
  if (ohneBuch) return KEIN_BUCH;
  return aufgabenAusKarten(faellige(karten, jetzt), "taktik").length;
}

/**
 * Dienst für Appdienste.faelligeBuchraetsel: die Zahl aus dem Speicher, jetzt. In Chessfare allein
 * liest er die Karten gar nicht erst.
 */
export function faelligeBuchraetselJetzt(): number {
  if (nurSpiel()) return KEIN_BUCH;
  return zahlFaelligerBuchraetsel(speicherzustand().daten.karten, new Date(), false);
}

/**
 * Wertet die Antwort am Rätselbrett (Rückruf des KartenwertungKontexts).
 * Warum: Vereinbarung mit dem App-Chat (5.12.2026): Nur „richtig beim ersten Versuch ohne Hilfe“
 * wertet, über werteBuchraetselRichtig der Buch-App (beantworte mit „richtig“, gespeichert); ein
 * Fehlversuch im Spiel ist kein Urteil über die Karte, sie bleibt fällig.
 * Eingaben: Kennung der Aufgabe („taktik-b-7.6“), richtig ohne Fehler und Hilfe.
 * Beispiel: Abb. 7.6 auf Anhieb gelöst → Karte „taktik:taktik-b-7.6“ rückt einen Kasten weiter.
 * Sonderfälle: Fehlversuch → nichts. Chessfare allein, unbekannte Karte → werteBuchraetselRichtig
 * tut nichts (false).
 */
export function werteBuchraetsel(aufgabe: string, richtig: boolean): void {
  if (!richtig) return;
  void werteBuchraetselRichtig(trainerkarte("taktik", aufgabe), new Date());
}

/**
 * Die Aufgaben der Runde zu den fälligen Rätseln: die Aufgabe des Taktiktrainers je Rätsel, ohne
 * Frage nach dem Motiv (die Runde wiederholt, sie prüft kein Wissen ab).
 * Beispiel: Rätsel „taktik-b-7.6“ → { art: "taktik", aufgabe: Abb. 7.6, motivAbfragen: false }.
 * Sonderfall: Ein Rätsel ohne Aufgabe in den Taktikdaten fällt weg.
 */
export function buchraetselaufgaben(
  raetsel: readonly Buchraetsel[],
  taktik: readonly Taktikaufgabe[],
): Rundenaufgabe[] {
  const jeKennung = new Map(taktik.map((a) => [a.id, a]));
  return raetsel.flatMap((r) => {
    const aufgabe = jeKennung.get(r.aufgabe);
    return aufgabe ? [{ art: "taktik" as const, aufgabe, motivAbfragen: false }] : [];
  });
}

/**
 * Lädt die fälligen Rätsel einmal je Auftrag (ohne Zwischenspeicher: Gelöste Karten sind danach
 * nicht mehr fällig, die Liste der laufenden Runde bleibt aber fest).
 * Ausgabe: null solange es lädt oder ohne Buchrätselauftrag; sonst die Rätsel (leer: nichts fällig
 * oder kein Buch).
 */
export function useBuchraetsel(auftrag: Aufgabenauftrag | null): readonly Buchraetsel[] | null {
  const [raetsel, setzeRaetsel] = useState<readonly Buchraetsel[] | null>(null);
  const kennung = auftrag?.buchraetsel ? auftrag.kennung : null;
  const anzahl = auftrag?.anzahl ?? 0;
  useEffect(() => {
    if (kennung === null) return;
    let aktiv = true;
    void ladeBuchraetsel(new Date(), anzahl).then((antwort) => {
      if (aktiv) setzeRaetsel(antwort.art === "da" ? antwort.raetsel : []);
    });
    return () => {
      aktiv = false;
    };
  }, [kennung, anzahl]);
  return kennung === null ? null : raetsel;
}
