/**
 * Sichtbarer Lernfortschritt (25.12.2026): die Spielstärke im Abenteuer als Verlauf und als Vergleich mit
 * einem Gegner („etwa so stark wie Dex“), für die Aktseite und das Tagebuch.
 *
 * Warum so: Die Abenteuerwertung A gibt es schon (regeln/wertung.ts), sie rechnet mit jeder gezählten
 * Partie. Jede gespielte Partie hat außerdem gespeichert, wie stark beide beim Start waren
 * (`staerkevergleich`). Der Verlauf entsteht daraus; ein eigenes Feld im Spielstand braucht er nicht, und
 * auch ältere Stände haben ihn.
 * Ehrlich: Es ist eine Schätzung und heißt auch so. Vor drei gezählten Partien steht keine Zahl da. Die
 * Anzeige fällt nie unter den Startwert, damit ein schlechter Tag nicht den ganzen Weg entwertet;
 * dazwischen zeigt die Linie auch Rückschritte. Gerechnet wird weiter mit A, die Anzeige ändert nichts.
 * Rolle im Gesamtbild: reine Funktionen für regeln/aktseite.ts und oberwelt/Staerkekarte.tsx.
 * Abhängigkeiten: schnittstelle/spielstand.ts.
 */
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Ab so vielen gezählten Partien gibt es eine Zahl. */
export const MINDESTPARTIEN = 3;
/** Ein Gegner gilt als „etwa so stark“, wenn er höchstens so weit entfernt ist (Elo). */
const VERGLEICH_HOECHSTENS = 60;
/** Ambrose spielt in seinen Lektionen absichtlich schwach; er taugt nicht als Vergleich. */
const OHNE_VERGLEICH = "mapleFalls.ambrose";

/** Die Schätzung für die Anzeige. */
export interface Staerkeschaetzung {
  /** Startwert, dazwischen je Partie der Wert, zuletzt der heutige; nie unter dem Startwert. */
  readonly verlauf: readonly number[];
  /** Womit der Leser anfing; null, wenn die ersten Partien nicht mehr gespeichert sind. */
  readonly start: number | null;
  readonly jetzt: number;
  /**
   * Kennung des Gegners, der zuletzt etwa so stark war; null ohne einen, und solange die Anzeige
   * über der gerechneten Wertung steht (Untergrenze): Dann wäre der Vergleich zu freundlich.
   */
  readonly wie: string | null;
}

type Quelle = Pick<
  Abenteuerstand,
  "protokoll" | "revanchen" | "wertung" | "wertungPartien" | "handlung"
>;

/** Eine Partie mit den Stärken beim Start. */
interface Punkt {
  readonly beendet: string;
  readonly gegner: string;
  readonly staerkeGegner: number;
  readonly held: number;
}

/** Alle Partien mit gespeicherten Stärken, älteste zuerst (Geschichte und Revanchen). */
function punkte(stand: Quelle): readonly Punkt[] {
  const partien = [
    ...stand.protokoll.map((p) => ({ ...p, beendet: p.ergebnis.beendet })),
    ...(stand.revanchen ?? []),
  ];
  return partien
    .flatMap((p) =>
      p.staerkevergleich
        ? [
            {
              beendet: p.beendet,
              gegner: p.gegner,
              staerkeGegner: p.staerkevergleich.gegner,
              held: p.staerkevergleich.held,
            },
          ]
        : [],
    )
    .sort((a, b) => a.beendet.localeCompare(b.beendet));
}

/** Der zuletzt gespielte Gegner, der höchstens VERGLEICH_HOECHSTENS von `wert` entfernt ist. */
function vergleich(liste: readonly Punkt[], wert: number): string | null {
  const nah = liste.filter(
    (p) => p.gegner !== OHNE_VERGLEICH && Math.abs(p.staerkeGegner - wert) <= VERGLEICH_HOECHSTENS,
  );
  return nah.at(-1)?.gegner ?? null;
}

/**
 * Die Schätzung aus dem Spielstand, oder null, solange zu wenige Partien zählen.
 * Beispiel: Start 600, nach fünf Partien 700, zuletzt gegen Dex (680) → { start: 600, jetzt: 700,
 * wie: „cedarCreek.dex“ }.
 * Sonderfall: Fehlen gezählte Partien im Verlauf (Neues Spiel+ mit leerem Protokoll, ältere Partien
 * ohne gespeicherte Stärken), ist der Anfang unbekannt: Dann steht nur die heutige Zahl da, ohne
 * Startwert und Untergrenze (Fund N67, 25.12.2026).
 */
export function staerkeschaetzung(stand: Quelle): Staerkeschaetzung | null {
  const liste = punkte(stand);
  if (stand.wertungPartien < MINDESTPARTIEN) return null;
  const vonAnfang = stand.handlung.durchlauf === 1 && liste.length >= stand.wertungPartien;
  const start = vonAnfang ? (liste[0]?.held ?? null) : null;
  const mindestens = (wert: number) => Math.max(start ?? wert, wert);
  const verlauf = [...liste.map((p) => p.held), stand.wertung].map(mindestens);
  const jetzt = mindestens(stand.wertung);
  return { verlauf, start, jetzt, wie: jetzt === stand.wertung ? vergleich(liste, jetzt) : null };
}

/**
 * Zuwachs der Anzeige seit einem Zeitpunkt (ISO), für „seit dem letzten Akt“.
 * Beispiel: Akt 2 begann mit 700, jetzt 780 → 80. Ohne Partie seither 0.
 */
export function zuwachsSeit(stand: Quelle, von: string): number {
  const s = staerkeschaetzung(stand);
  if (!s) return 0;
  const erste = punkte(stand).find((p) => p.beendet >= von);
  return erste ? s.jetzt - Math.max(s.start ?? erste.held, erste.held) : 0;
}

/** Zeichenfläche der Linie in Einheiten der viewBox und der Rand für den Endpunkt. */
export const BREITE = 240;
export const HOEHE = 56;
const RAND = 6;
/** Kleinere Schwankungen als so viel Elo füllen nicht die ganze Höhe: Die Linie übertriebe sonst. */
const SPANNE_MINDESTENS = 100;

/** Punkte der Verlaufslinie (x, y). Beispiel: [600, 700] → links unten nach rechts oben. */
export function linienpunkte(verlauf: readonly number[]): readonly (readonly [number, number])[] {
  const unten = Math.min(...verlauf);
  const spanne = Math.max(SPANNE_MINDESTENS, Math.max(...verlauf) - unten);
  const schritt = (BREITE - 2 * RAND) / Math.max(1, verlauf.length - 1);
  return verlauf.map((wert, i) => [
    RAND + i * schritt,
    HOEHE - RAND - ((wert - unten) / spanne) * (HOEHE - 2 * RAND),
  ]);
}
