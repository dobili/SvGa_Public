/**
 * Fassungswechsel im Gespräch: Hat ein Dialog die Fassung der Karte (zustand_der_karte) oder ihre
 * Jahreszeit (jahreszeit_zustaende) umgeschaltet, auf der der Held gerade steht?
 *
 * Warum (Schlussrunde Akt 1 und 2, 8.12.2026): Die Karte wählte ihre Fassung nur beim Laden. Wer im
 * Archiv von Cedar Creek die Kartons ordnete (archivGeordnet), sah das Chaos bis zum Verlassen des
 * Raums; nach dem Kauf des Werks (kaufGesehen) schneite es in Ironwood erst nach dem nächsten
 * Kartenwechsel, ebenso das neue Musikhaus, der geöffnete Schuppen, das reparierte Neonschild.
 * Jetzt stellt sich die Karte nach einem solchen Gespräch neu auf (useDialogende.ts,
 * kern.stelleNeuAuf), wie schon bei Begleitern und Figuren mit Bedingung.
 * Rolle im Gesamtbild: reine Regel ohne Phaser für oberwelt/useDialogende.ts.
 * Abhängigkeiten: kartenfassung.ts, kartenjahreszeit.ts.
 */
import { kartenfassung } from "./kartenfassung";
import { jahreszeitvorgabe, type Jahreszeitangabe } from "./kartenjahreszeit";

/** Was eine Karte aus orte.json für Fassung und Jahreszeit mitbringt. */
export type Fassungsangabe = Jahreszeitangabe & {
  readonly datei: string;
  readonly zustaende?: Readonly<Record<string, string>>;
};

type Variablen = Readonly<Record<string, unknown>>;

/**
 * Wechselt mit den Variablen nach dem Gespräch die Datei der Karte oder ihre Jahreszeit?
 * Beispiel: Archiv mit `zustaende: { archivGeordnet: … }`, vorher false, nachher true → true;
 * ein Gespräch, das nur `okaforGetroffen` setzt → false.
 */
export function fassungGewechselt(
  karte: Fassungsangabe,
  vorher: Variablen,
  nachher: Variablen,
): boolean {
  return (
    kartenfassung(karte, vorher).datei !== kartenfassung(karte, nachher).datei ||
    jahreszeitvorgabe(karte, vorher) !== jahreszeitvorgabe(karte, nachher)
  );
}
