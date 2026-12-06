/**
 * Ambroses Stimme in der Oberfläche: der eine Vorleser des Spiels, sein Stand für die Einstellungen
 * und das Vorlesen der aktuellen Dialogzeile.
 *
 * Rolle im Gesamtbild: Dialog (dialog/Dialog.tsx), der Kopf der Partie (anbindung/Sprechkopf.tsx)
 * und die Blasen der Rätselrunde (anbindung/Tischblase.tsx) rufen `useVorlesen` mit der Zeile;
 * der Schalter „Ambroses Stimme“ (anbindung/Stimmregler.tsx) liest `useStimmlage`. Gelesen wird nur mit dem
 * Schalter an und ohne „Stumm“; die Regler für Musik und Geräusche wirken nicht auf die Stimme
 * (eigener Schalter; iOS kennt ohnehin keine Lautstärke je Äußerung). Jede neue Zeile und das
 * Schließen des Gesprächs brechen das Vorlesen ab. iOS spricht erst nach einem Tippen: Jedes erste
 * Tippen, solange der Schalter an ist, gibt die Sprachausgabe frei (Vorleser `entsperre`).
 * Abhängigkeiten: React, app/einstellungen.ts, ton/vorleser.ts, ton/browserstimme.ts,
 * ton/tonregie.ts, texte/texte.ts.
 */
import { useEffect, useSyncExternalStore } from "react";
import { useEinstellungen } from "../../app/einstellungen";
import { spielsprache } from "../texte/texte";
import { geraetewerk } from "./browserstimme";
import { tonregie } from "./tonregie";
import { Vorleser, type Stimmlage } from "./vorleser";

let einziger: Vorleser | null = null;

/** Der Vorleser des Spiels, beim ersten Bedarf angelegt (dann beginnt die Suche nach Stimmen). */
export function derVorleser(): Vorleser {
  einziger ??= new Vorleser(geraetewerk(), (aktiv) => tonregie.stimme(aktiv));
  return einziger;
}

/** Stand der Stimmen des Geräts; die Oberfläche zeichnet neu, wenn Stimmen nachkommen. */
export function useStimmlage(): Stimmlage {
  const v = derVorleser();
  const lage = () => v.stimmlage();
  return useSyncExternalStore((h) => v.abonniere(h), lage, lage);
}

/** Soll das Spiel vorlesen (Schalter an, nicht stumm)? */
export function useVorlesenAn(): boolean {
  const { abenteuerstimme, abenteuerton } = useEinstellungen();
  return abenteuerstimme.an && !abenteuerton.stumm;
}

/**
 * Liest die Zeile vor, wenn ihr Sprecher vorgelesen wird (ton/vorleser.ts VORLESENDE) und `bereit`
 * ist (kein Kameraschwenk mehr, die Zeile steht da). Eine neue Zeile oder das Schließen bricht ab.
 * Beispiel: Ambrose sagt „Ein Zug nach dem anderen, Lou.“ → das Gerät spricht den Satz.
 */
export function useVorlesen(
  text: string | null,
  sprecher: string,
  bereit: boolean,
  zeilenschluessel: object | null,
): void {
  const an = useVorlesenAn();
  const { abenteuerstimme } = useEinstellungen();
  useEffect(() => {
    if (!an) return;
    const v = derVorleser();
    const frei = () => v.entsperre();
    document.addEventListener("pointerdown", frei, { capture: true, once: true });
    return () => document.removeEventListener("pointerdown", frei, { capture: true });
  }, [an]);
  useEffect(() => {
    if (!an || !bereit || !text) return;
    const v = derVorleser();
    v.lies(sprecher, text, spielsprache(), abenteuerstimme.stimme);
    return () => v.brichAb();
    // Die Zeile als Objekt: Dieselbe Zeile zweimal hintereinander wird zweimal gelesen.
  }, [an, bereit, text, sprecher, abenteuerstimme.stimme, zeilenschluessel]);
}
