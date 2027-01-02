/**
 * Erst das Bild, dann der Text: Ablauf eines Erzählbilds (`#szenenbild`) im Gespräch.
 *
 * Warum (Befund des Autors, 1.1.2027): Der Textkasten lag sofort über dem Bild, oft über dem wichtigen
 * Teil. Jetzt steht ein neues Bild zuerst FREI_MS lang ganz frei, dann blendet der Text ein; ein Tipp
 * zeigt ihn sofort. Außerdem lässt er sich einklappen, um das ganze Motiv anzusehen.
 * Solange das Bild frei steht, zählt es wie eine Pause: „Weiter“ und Antworten nehmen nichts an, und
 * der Schutz gegen Doppeltipps beginnt erst mit dem Text. Beim Überspringen entfällt die Wartezeit.
 * Eingeklappt ist das ganze Feld fort und das Gespräch wartet.
 * Das gilt nur für diese Zeile: Die nächste zeigt ihren Text wieder, sonst läse ihn niemand.
 * Rolle im Gesamtbild: Hook für dialog/Dialog.tsx. Abhängigkeiten: keine.
 */
import { useCallback, useEffect, useState } from "react";

/** So lange steht ein geladenes Bild frei, mit seiner Blende von 0,8 s (szenenbild.css). */
export const FREI_MS = 1600;
/** So lange wartet der Text auf ein Bild, das noch lädt oder fehlt. */
export const LADEFRIST_MS = 2500;

/** Was das Gespräch über sein Erzählbild weiß. */
export interface Erzaehlbild {
  /** Das Bild steht noch frei, der Text ist unsichtbar. */
  readonly frei: boolean;
  /** Der Leser hat den Text dieser Zeile eingeklappt. */
  readonly zu: boolean;
  readonly zeigeText: () => void;
  readonly klappe: () => void;
  /** Das Bild zu diesem Pfad ist da. */
  readonly beiGeladen: (pfad: string) => void;
}

/**
 * Eingaben: Pfad des Bilds oder null, der Schritt des Gesprächs, läuft „Überspringen“?
 * Beispiel: neues Bild „motelPoolNacht“ → frei, nach 1,6 s Text; nächste Zeile unter demselben Bild
 * → Text sofort.
 */
export function useErzaehlbild(
  pfad: string | null,
  schritt: object,
  springt: boolean,
): Erzaehlbild {
  const [geladen, setzeGeladen] = useState<string | null>(null);
  const [mitText, setzeMitText] = useState<string | null>(null);
  const [eingeklappt, setzeEingeklappt] = useState<object | null>(null);
  const frei = pfad !== null && mitText !== pfad && !springt;
  const dauer = geladen === pfad ? FREI_MS : LADEFRIST_MS;
  useEffect(() => {
    if (!frei) return;
    const uhr = window.setTimeout(() => setzeMitText(pfad), dauer);
    return () => window.clearTimeout(uhr);
  }, [frei, pfad, dauer]);
  const zu = pfad !== null && !frei && eingeklappt === schritt;
  const beiGeladen = useCallback((da: string) => setzeGeladen(da), []);
  return {
    frei,
    zu,
    zeigeText: () => setzeMitText(pfad),
    klappe: () => setzeEingeklappt(zu ? null : schritt),
    beiGeladen,
  };
}
