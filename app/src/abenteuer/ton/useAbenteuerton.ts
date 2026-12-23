/**
 * Verbindet die Einstellungen der App mit der Tonregie des Abenteuers: Lautstärken und
 * Stummschalter wirken sofort, beim Verlassen des Abenteuers blendet alles aus (T1, T2).
 * Musik von Anfang an (Wunsch des Autors, 28.11.2026): Das Abenteuer klingt unabhängig vom
 * allgemeinen Ton der App (dessen Vorgabe „aus“ gilt für die Lern-App); still wird es nur über
 * seinen eigenen Stummschalter oder die Lautstärkeregler.
 * Zurück aus dem Hintergrund (Befund des Autors, 23.12.2026: nach einer Nachricht keine Musik mehr):
 * Das iPhone hält den Tonerzeuger an, wenn man die App wechselt. Wecken durfte ihn bis dahin nur der
 * eingeschaltete Ton der Lern-App, dessen Vorgabe „aus“ ist; das Abenteuer blieb stumm. Jetzt weckt
 * es ihn selbst, beim Zurückkommen und bei jeder Berührung, und holt Stücke nach, deren Laden der
 * Wechsel abgebrochen hat.
 *
 * Rolle im Gesamtbild: aufgerufen in anbindung/AbenteuerAnsicht.tsx, AufgabenAnsicht.tsx und
 * Besprechung.tsx, für die Partie in ton/usePartiemusik.ts.
 * Zwischen den Ansichten des Spiels reißt der Ton nicht ab (23.12.2026, ton/tonuebergabe.ts).
 * Abhängigkeiten: app/einstellungen.ts, ton/tonregie.ts, ton/tonuebergabe.ts.
 */
import { useEffect, useState } from "react";
import { useEinstellungen } from "../../app/einstellungen";
import { tonregie } from "./tonregie";
import { gibTonAb, haltTonWach, lassTonSchlafen, tonLaeuft, uebernimmTon } from "./tonuebergabe";

/**
 * Führt den Ton des Abenteuers, solange die Ansicht zu sehen ist: Lautstärken, Stummschalter,
 * Übergabe an die nächste Ansicht des Spiels, Ausblenden beim Verlassen.
 * Eingabe `nurWeiter`: Die Ansicht führt nur Ton weiter, der schon läuft. Beispiel: Die Besprechung
 * aus dem Tagebuch behält die Musik der Karte; aus „Meine Partien“ geöffnet bleibt sie still.
 */
export function useAbenteuerton(nurWeiter = false): void {
  const { abenteuerton } = useEinstellungen();
  const { stumm } = abenteuerton;
  const [fuehrt] = useState(() => !nurWeiter || tonLaeuft());
  // Vor dem ersten Ton, damit der Tonerzeuger gleich in der richtigen Tonsitzung entsteht.
  useEffect(() => {
    if (!fuehrt) return;
    uebernimmTon();
    if (stumm) lassTonSchlafen();
    else haltTonWach();
  }, [fuehrt, stumm]);
  useEffect(() => {
    if (fuehrt) tonregie.stelleEin(abenteuerton, true);
  }, [fuehrt, abenteuerton]);
  useEffect(() => {
    if (fuehrt) return gibTonAb;
  }, [fuehrt]);
}
