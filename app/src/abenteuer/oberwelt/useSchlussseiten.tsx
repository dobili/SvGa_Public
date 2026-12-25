/**
 * Seiten nach einem Schlussgespräch: „Akt N geschafft“ (regeln/aktseite.ts, 25.12.2026) und nach dem
 * Finale der Abspann, in dieser Reihenfolge.
 *
 * Rolle im Gesamtbild: Teil von oberwelt/Oberwelt.tsx. Die Aktseite wartet, bis kein Gespräch und
 * keine Ergebniskarte offen ist, und kommt vor Meldungen und neuen Karten. Gemerkt wird sie erst
 * beim Schließen: Wer vorher neu lädt, sieht sie noch einmal. Das gilt auch für den Abspann, die
 * letzte Seite (ABSPANNSEITE); er kam früher nur aus dem Dialogende und fehlte nach einem Neuladen.
 * Abhängigkeiten: regeln/aktseite.ts, oberwelt/Aktseite.tsx, oberwelt/Abspann.tsx.
 */
import { useEffect, useState, type ReactNode } from "react";
import {
  ABSPANNSEITE,
  aktbilanz,
  mitAltenAktseiten,
  mitGezeigterAktseite,
  offeneAktseite,
} from "../regeln/aktseite";
import { Abspann } from "./Abspann";
import { Aktseite } from "./Aktseite";
import type { Oberweltkern } from "./kern";

/** Kurze Pause nach dem Gespräch, falls gleich das nächste beginnt (wie useKartenvorstellung.tsx). */
const RUHE_MS = 600;

/** Was die Oberwelt braucht. */
export interface Schlussseiten {
  /** Steht eine Seite an oder ist sie offen? Dann warten Held, Meldungen und neue Karten. */
  readonly offen: boolean;
  readonly fenster: ReactNode;
}

/**
 * Eingaben: Kern, ob sonst kein Fenster offen ist, und der Abspann aus dem Dialogende.
 * Beispiel: Ende von Akt 1 am Steg → nach dem letzten Satz „Akt 1 geschafft“, „Weiter“ schließt.
 * Sonderfall: In Erinnerungen (Ambroses Zeit) wartet die Seite bis zur Rückkehr.
 */
export function useSchlussseiten(
  k: Oberweltkern,
  frei: boolean,
  dialoge: { readonly abspann: boolean; readonly schliesseAbspann: () => void },
): Schlussseiten {
  const { stand, welt } = k;
  const { abspann, schliesseAbspann } = dialoge;
  const [ruhig, setzeRuhig] = useState(false);
  const seite =
    stand && welt && !welt.erinnerung && frei ? offeneAktseite(stand, welt.daten) : null;
  useEffect(() => {
    if (seite === null) return;
    const uhr = setTimeout(() => setzeRuhig(true), RUHE_MS);
    return () => {
      clearTimeout(uhr);
      setzeRuhig(false);
    };
  }, [seite]);
  useEffect(() => {
    // Auf dem neuesten Stand aufbauen, andere Effekte desselben Durchgangs schreiben auch.
    const jetzt = k.standRef.current;
    if (jetzt && welt && !jetzt.aktseiten)
      k.schreibe(mitAltenAktseiten(jetzt, welt.daten, new Date()));
  }, [k, stand, welt]);
  if (!stand || !welt) return { offen: false, fenster: null };
  const gezeigt = (nummer: number): void =>
    k.schreibe(mitGezeigterAktseite(k.standRef.current ?? stand, nummer, new Date()));
  if (seite !== null && seite !== ABSPANNSEITE) {
    const fenster = (ruhig || abspann) && (
      <Aktseite bilanz={aktbilanz(stand, welt.daten, seite)} beiSchliessen={() => gezeigt(seite)} />
    );
    return { offen: true, fenster };
  }
  if (!abspann && seite === null) return { offen: false, fenster: null };
  const schliesse = (): void => {
    schliesseAbspann();
    gezeigt(ABSPANNSEITE);
  };
  const fenster = (ruhig || abspann) && (
    <Abspann stand={stand} daten={welt.daten} beiSchliessen={schliesse} />
  );
  return { offen: true, fenster };
}
