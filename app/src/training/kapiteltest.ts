/**
 * Kapiteltest am Ende jedes Buchkapitels (Wunsch des Autors, 6.12.2026: „10 gemischte Aufgaben;
 * bestanden schaltet etwas frei“): Vorrat, Ziehung, Bestehensgrenze und Auswertung.
 *
 * Rolle im Gesamtbild: Der Bildschirm Kapiteltest.tsx stellt die gezogenen Aufgaben wie eine
 * Prüfung (ein Versuch je Aufgabe, keine Hilfe, Lösung erst danach). Regel 1 (das Buch ist die
 * einzige Quelle): Der Test erfindet nichts, er nimmt nur, was es zum Kapitel schon gibt:
 * - „uebung“: die Übungen des Kapitels mit spielbarer Lösung aus der freigegebenen Erklärung
 *   (training/uebungsaufgabe.ts, aufgabeZu); Denkaufgaben ohne Zug fallen weg, weil sie sich nur
 *   selbst einschätzen lassen und eine Prüfung ein klares Richtig oder Falsch braucht.
 * - „taktik“: Aufgaben des Taktiktrainers aus Abbildungen dieses Kapitels (herkunft „buch“);
 *   Lichess-Aufgaben fallen weg. Hat eine Übung dieselbe Abbildung, gilt nur die Übung.
 * - „frage“: die freigegebenen Warum-Fragen der Abbildungen (analyse/warumfragen.ts); Entwürfe
 *   fallen weg.
 * Die Ziehung mischt nach Art reihum (so weit die Arten reichen) und meidet dieselbe Abbildung
 * zweimal. Reine Funktionen, Zufall als Eingabe (training/zufall.ts).
 * Zahlen und Bestehensgrenze stehen in kapiteltestgrenzen.ts (ohne Abhängigkeiten, für Speicher
 * und Profil-Aussehen).
 * Abhängigkeiten: training/kapiteltestgrenzen.ts, training/uebungsaufgabe.ts, training/taktiktrainer.ts, training/zufall.ts,
 * analyse/warumfragen.ts, daten (Typen).
 */
import { warumFragen, type Frage } from "../analyse/warumfragen";
import type { Kapitel } from "../daten/generiert/kapitel";
import type { Taktikaufgabe } from "../daten/trainerdaten";
import { alsZugaufgabe, type Taktikzugaufgabe } from "./taktiktrainer";
import { aufgabeZu, zusaetzlichAkzeptiert } from "./uebungsaufgabe";
import { MINDESTAUFGABEN, TESTLAENGE } from "./kapiteltestgrenzen";
import { mische, type Zufall } from "./zufall";

export {
  BESTEHENSPROZENT,
  bestehensgrenze,
  istBestanden,
  KAPITEL_MIT_TEST,
  MINDESTAUFGABEN,
  TESTLAENGE,
} from "./kapiteltestgrenzen";

/** Die Arten der Testaufgaben in fester Reihenfolge (Texte „kapiteltest.art.<art>“). */
export const TESTARTEN = ["uebung", "taktik", "frage"] as const;
export type Testart = (typeof TESTARTEN)[number];

/** Gemeinsame Felder: Kennung (eindeutig im Test) und Abbildung des Buches. */
interface Testgrund {
  readonly kennung: string;
  readonly abbildung: string;
}

/** Eine Aufgabe des Tests: Zug am Brett (Übung, Taktik) oder Warum-Frage mit Antwortwahl. */
export type Testaufgabe =
  | (Testgrund & {
      readonly art: "uebung";
      /** Nummer der Übung im Buch („Übung 32“). */
      readonly nummer: number;
      readonly aufgabe: Taktikzugaufgabe;
    })
  | (Testgrund & { readonly art: "taktik"; readonly aufgabe: Taktikzugaufgabe })
  | (Testgrund & { readonly art: "frage"; readonly stelle: number; readonly frage: Frage });

/** Kapitel einer Abbildungsnummer. Beispiel: „7.44“ → 7. */
function kapitelDer(abbildung: string): number {
  return Number.parseInt(abbildung, 10);
}

/** Die Übungen des Kapitels mit spielbarer Lösung als Zugaufgaben. */
function uebungsaufgaben(kapitel: Kapitel): Testaufgabe[] {
  return kapitel.uebungen.flatMap((u): Testaufgabe[] => {
    const abbildung = u.abbildungen[0];
    const fen = kapitel.abbildungen.find((a) => a.id === abbildung)?.fen ?? null;
    const akzeptiert = [...(u.erklaerung?.akzeptiert ?? []), ...zusaetzlichAkzeptiert(u.id)];
    const aufgabe = aufgabeZu(fen, u.erklaerung?.loesung ?? null, akzeptiert);
    if (!abbildung || aufgabe.art !== "zug") return [];
    return [{ art: "uebung", kennung: u.id, abbildung, nummer: u.nummer, aufgabe }];
  });
}

/** Taktikaufgaben aus Abbildungen des Kapitels, ohne Abbildungen, zu denen es eine Übung gibt. */
function taktikaufgaben(
  kapitel: number,
  taktik: readonly Taktikaufgabe[],
  vergeben: ReadonlySet<string>,
): Testaufgabe[] {
  return taktik.flatMap((t): Testaufgabe[] => {
    if (t.herkunft.quelle !== "buch") return [];
    const abbildung = t.herkunft.abbildung;
    if (kapitelDer(abbildung) !== kapitel || vergeben.has(abbildung)) return [];
    const aufgabe = alsZugaufgabe(t);
    return aufgabe ? [{ art: "taktik", kennung: t.id, abbildung, aufgabe }] : [];
  });
}

/** Die freigegebenen Warum-Fragen aller Abbildungen des Kapitels. */
function fragen(kapitel: Kapitel): Testaufgabe[] {
  return kapitel.abbildungen.flatMap((a) => {
    if (a.vorbereitet?.status !== "freigegeben") return [];
    return warumFragen(a.vorbereitet).map(
      (frage, stelle): Testaufgabe => ({
        art: "frage",
        kennung: `frage:${a.id}:${stelle}`,
        abbildung: a.id,
        stelle,
        frage,
      }),
    );
  });
}

/**
 * Alle Aufgaben, aus denen der Test eines Kapitels zieht.
 *
 * Eingaben: Kapitel aus den Buchdaten, Aufgaben des Taktiktrainers (leer, wenn sie nicht geladen
 * sind). Ausgabe: Übungen, Taktik, Fragen in dieser Reihenfolge.
 * Beispiel: Kapitel 7 → 17 Übungen mit Zug, Taktikaufgaben aus Abbildungen wie 7.6 (Spieß) und
 * die Warum-Fragen. Sonderfall: Kapitel 0 hat weder Taktik noch Fragen, nur Übungen.
 */
export function testvorrat(
  kapitel: Kapitel,
  taktik: readonly Taktikaufgabe[] = [],
): Testaufgabe[] {
  const uebungen = uebungsaufgaben(kapitel);
  const vergeben = new Set(kapitel.uebungen.flatMap((u) => u.abbildungen));
  return [...uebungen, ...taktikaufgaben(kapitel.kapitel, taktik, vergeben), ...fragen(kapitel)];
}

/** Hat ein Vorrat genug Aufgaben für einen Test? Beispiel: Kapitel 0 mit 1 Übung → nein. */
export function hatTest(vorrat: readonly Testaufgabe[]): boolean {
  return vorrat.length >= MINDESTAUFGABEN;
}

/** Nimmt aus einer Gruppe die erste Aufgabe mit unbenutzter Abbildung, sonst die erste. */
function nimm(gruppe: Testaufgabe[], benutzt: ReadonlySet<string>): Testaufgabe | undefined {
  const stelle = gruppe.findIndex((a) => !benutzt.has(a.abbildung));
  return gruppe.splice(Math.max(stelle, 0), 1)[0];
}

/**
 * Zieht die Aufgaben eines Versuchs.
 *
 * Warum reihum nach Art: Der Test soll gemischt sein (Wunsch des Autors), auch in Kapiteln mit
 * vielen Warum-Fragen und wenigen Übungen. Jeder Versuch zieht neu.
 * Eingaben: Vorrat (testvorrat), Zufallsquelle, Länge (Vorgabe 10).
 * Ausgabe: höchstens `anzahl` Aufgaben in gemischter Reihenfolge; hat der Vorrat weniger, alle.
 * Beispiel: Kapitel 1 mit 3 Übungen, 1 Taktikaufgabe und 18 Fragen → 3 Übungen, die Taktik und
 * 6 Fragen. Sonderfall: Dieselbe Abbildung kommt erst, wenn eine Art nichts anderes mehr hat.
 */
export function zieheTest(
  vorrat: readonly Testaufgabe[],
  zufall: Zufall,
  anzahl: number = TESTLAENGE,
): Testaufgabe[] {
  const gruppen = mische(
    TESTARTEN.map((art) => mische(vorrat.filter((a) => a.art === art), zufall)),
    zufall,
  ).filter((g) => g.length > 0);
  const gewaehlt: Testaufgabe[] = [];
  const benutzt = new Set<string>();
  while (gewaehlt.length < anzahl && gruppen.some((g) => g.length > 0)) {
    for (const gruppe of gruppen) {
      if (gewaehlt.length >= anzahl) break;
      const aufgabe = nimm(gruppe, benutzt);
      if (!aufgabe) continue;
      gewaehlt.push(aufgabe);
      benutzt.add(aufgabe.abbildung);
    }
  }
  return mische(gewaehlt, zufall);
}
