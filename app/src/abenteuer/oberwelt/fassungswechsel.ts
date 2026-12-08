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
  /** Bedingungen aus `zustaende`, deren Fassung erst beim nächsten Betreten gilt (orte.json). */
  readonly fassung_beim_betreten?: readonly string[];
};

/**
 * Die Karte ohne die Zustände, die erst beim nächsten Betreten gelten.
 * Warum: Wunsch des Autors (8.12.2026): Keine Karte wechselt unter den Füßen, wenn die Geschichte
 * Zeit zwischen Ereignis und Folge verlangt (Diplomtag auf der Hochebene, über Nacht umgebaut).
 */
function ohneSpaeteZustaende(karte: Fassungsangabe): Fassungsangabe {
  const spaet = new Set(karte.fassung_beim_betreten ?? []);
  if (spaet.size === 0 || !karte.zustaende) return karte;
  const zustaende = Object.fromEntries(
    Object.entries(karte.zustaende).filter(([bedingung]) => !spaet.has(bedingung)),
  );
  return { ...karte, zustaende };
}

type Variablen = Readonly<Record<string, unknown>>;

/**
 * Wechselt mit den Variablen nach dem Gespräch die Datei der Karte oder ihre Jahreszeit?
 * Beispiel: Archiv mit `zustaende: { archivGeordnet: … }`, vorher false, nachher true → true;
 * ein Gespräch, das nur `okaforGetroffen` setzt → false. Zustände in `fassung_beim_betreten`
 * zählen hier nicht: Ihre Fassung erscheint erst beim nächsten Laden der Karte.
 */
export function fassungGewechselt(
  karte: Fassungsangabe,
  vorher: Variablen,
  nachher: Variablen,
): boolean {
  const jetzt = ohneSpaeteZustaende(karte);
  return (
    kartenfassung(jetzt, vorher).datei !== kartenfassung(jetzt, nachher).datei ||
    jahreszeitvorgabe(karte, vorher) !== jahreszeitvorgabe(karte, nachher)
  );
}
