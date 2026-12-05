/**
 * Fällige Wiederholungskarten des Taktiktrainers als Rätsel für das Schach-Abenteuer (Punkt F,
 * Freigabe des Autors 5.12.2026: fällige Karten als Rätsel im Spiel).
 *
 * Rolle im Gesamtbild: Lesende Schnittstelle zwischen Buch-App und Spiel. Das Spiel fragt hier,
 * welche Taktikaufgaben der Leser gerade wiederholen sollte, und bekommt Stellung und Lösung.
 * Lesen verändert nichts; nur ein im Spiel beim ersten Versuch ohne Hilfe gelöstes Rätsel zählt
 * als „richtig“ (werteBuchraetselRichtig, Wunsch des Spiel-Chats 5.12.2026: nicht doppelt lösen). In
 * Chessfare allein (ohne Buch, pwa/fassung.ts nurSpiel) meldet die Schnittstelle „nicht
 * vorhanden“, damit das Spiel dort sauber ohne Buch weiterläuft (Bedingung des Autors).
 * Nur Karten des Taktiktrainers („taktik:…“), weil nur sie eindeutig eine Stellung und eine
 * Lösung haben; die übrigen Trainer fragen nach Plänen, Strukturen oder Zählungen.
 * Abhängigkeiten: training/wiederholung.ts, training/taktiktrainer.ts, daten/trainerdaten.ts,
 * speicher/speicher.ts, pwa/fassung.ts.
 */
import { ladeTaktik, type Taktikaufgabe, type Taktikdaten } from "../daten/trainerdaten";
import { nurSpiel } from "../pwa/fassung";
import { aendere, speicherzustand } from "../speicher/speicher";
import { alsZugaufgabe } from "./taktiktrainer";
import {
  aufgabenAusKarten,
  beantworte,
  faellige,
  trainerkarte,
  type Karten,
} from "./wiederholung";

/** Ein Rätsel aus einer fälligen Karte. */
export interface Buchraetsel {
  /** Kennung der Wiederholungskarte („taktik:taktik-b-7.6“). */
  readonly karte: string;
  /** Kennung der Aufgabe im Taktiktrainer („taktik-b-7.6“). */
  readonly aufgabe: string;
  /** Stellung, die Seite am Zug löst. */
  readonly fen: string;
  /**
   * Richtige Linien in SAN, wie chessops schreibt (englische Figurenbuchstaben, „Rh1+“; die
   * Anzeige übersetzt wie im Trainer): die Lösung und jeder gleich gute erste Zug als eigene
   * Linie (taktiktrainer.ts alsZugaufgabe).
   */
  readonly linien: readonly (readonly string[])[];
  /** Führt die Lösung zum Matt? */
  readonly matt: boolean;
  /** Abbildung des Buches, aus der die Aufgabe stammt („7.6“), sonst null (Lichess-Aufgaben). */
  readonly abbildung: string | null;
}

/** Antwort der Schnittstelle: Rätsel oder „nicht vorhanden“ (ohne Buch oder ohne Daten). */
export type Buchraetselantwort =
  | { readonly art: "da"; readonly raetsel: readonly Buchraetsel[] }
  | { readonly art: "nichtVorhanden" };

/** Das Rätsel zu einer Aufgabe; null, wenn ihre Lösung nicht spielbar ist (Datenfehler). */
function alsRaetsel(aufgabe: Taktikaufgabe): Buchraetsel | null {
  const zugaufgabe = alsZugaufgabe(aufgabe);
  if (!zugaufgabe) return null;
  return {
    karte: trainerkarte("taktik", aufgabe.id),
    aufgabe: aufgabe.id,
    fen: zugaufgabe.fen,
    linien: zugaufgabe.linien,
    matt: zugaufgabe.matt ?? false,
    abbildung: aufgabe.herkunft.quelle === "buch" ? aufgabe.herkunft.abbildung : null,
  };
}

/**
 * Die fälligen Taktikkarten als Rätsel, die am längsten fälligen zuerst.
 *
 * Warum reine Funktion: Das Spiel und die Tests geben Karten und Aufgaben selbst hinein; nichts
 * wird gelesen oder geschrieben.
 * Eingaben: Karten des Lesers, Taktikdaten, Zeitpunkt, höchstens so viele Rätsel.
 * Ausgabe: bis zu `hoechstens` Rätsel.
 * Beispiel: Karte „taktik:taktik-b-7.6“ seit gestern fällig → Rätsel mit der Stellung von
 * Abb. 7.6 (Spieß) und abbildung „7.6“.
 * Sonderfälle: Karten anderer Trainer, Karten ohne Aufgabe in den Daten (Aufgabe entfernt) und
 * Aufgaben mit unspielbarer Lösung fallen weg; `hoechstens` ≤ 0 ergibt eine leere Liste.
 */
export function faelligeBuchraetsel(
  karten: Karten,
  taktik: Pick<Taktikdaten, "aufgaben">,
  jetzt: Date,
  hoechstens: number,
): Buchraetsel[] {
  if (hoechstens <= 0) return [];
  const jeKennung = new Map(taktik.aufgaben.map((a) => [a.id, a]));
  const ergebnis: Buchraetsel[] = [];
  for (const kennung of aufgabenAusKarten(faellige(karten, jetzt), "taktik")) {
    const aufgabe = jeKennung.get(kennung);
    const raetsel = aufgabe ? alsRaetsel(aufgabe) : null;
    if (raetsel) ergebnis.push(raetsel);
    if (ergebnis.length >= hoechstens) break;
  }
  return ergebnis;
}

/**
 * Lädt die fälligen Rätsel des Lesers für das Spiel.
 *
 * Warum: Das Spiel braucht eine Antwort, die in Chessfare allein „nicht vorhanden“ heißt, statt
 * Buchdaten zu laden, die dort fehlen (Bedingung des Autors, 5.12.2026).
 * Eingaben: Zeitpunkt, höchstens so viele Rätsel.
 * Ausgabe: { art: "da", raetsel } (auch mit leerer Liste, wenn nichts fällig ist) oder
 * { art: "nichtVorhanden" }.
 * Beispiel: Buch-App mit drei fälligen Taktikkarten, hoechstens 2 → die zwei ältesten.
 * Sonderfälle: Chessfare allein → nichtVorhanden ohne Abruf. Laden der Taktikdaten scheitert
 * (offline ohne Speicher) → nichtVorhanden, der Fehler steht in der Konsole.
 */
export async function ladeBuchraetsel(jetzt: Date, hoechstens: number): Promise<Buchraetselantwort> {
  if (nurSpiel()) return { art: "nichtVorhanden" };
  try {
    const taktik = await ladeTaktik();
    const karten = speicherzustand().daten.karten;
    return { art: "da", raetsel: faelligeBuchraetsel(karten, taktik, jetzt, hoechstens) };
  } catch (fehler) {
    console.warn("Buchrätsel: Taktikdaten nicht geladen, das Spiel zeigt keine", fehler);
    return { art: "nichtVorhanden" };
  }
}

/** Ist die Kennung eine Karte des Taktiktrainers („taktik:…“)? */
function istTaktikkarte(karte: string): boolean {
  return aufgabenAusKarten([karte], "taktik").length === 1;
}

/**
 * Wertet ein im Spiel gelöstes Rätsel als „richtig“ in der Wiederholung.
 *
 * Warum: Wer die fällige Karte im Spiel beim ersten Versuch ohne Hilfe löst, soll sie im Buch
 * nicht noch einmal lösen müssen. Ein Fehlversuch im Spiel wertet nichts (die Karte bleibt
 * fällig); das entscheidet das Spiel und ruft diese Funktion dann nicht auf.
 * Eingaben: Kennung der Karte (Buchraetsel.karte), Zeitpunkt.
 * Ausgabe: true, wenn die Karte gewertet und gespeichert wurde.
 * Beispiel: „taktik:taktik-b-7.6“ in Kasten 2, fällig → Kasten 3, fällig in 7 Tagen.
 * Sonderfälle: Chessfare allein, eine Karte, die es nicht gibt, oder keine Taktikkarte → false,
 * nichts geändert. Eine noch nicht fällige Karte bleibt in Kasten und Fälligkeit (beantworte, T1).
 */
export async function werteBuchraetselRichtig(karte: string, jetzt: Date): Promise<boolean> {
  if (nurSpiel() || !istTaktikkarte(karte)) return false;
  if (!speicherzustand().daten.karten[karte]) return false;
  return aendere((d) => {
    const alt = d.karten[karte];
    if (!alt) return d;
    return { ...d, karten: { ...d.karten, [karte]: beantworte(alt, "richtig", jetzt) } };
  });
}
