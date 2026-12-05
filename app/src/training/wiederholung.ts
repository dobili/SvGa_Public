/**
 * Wiederholungssystem mit fünf Kästen (Konzept 9.1).
 *
 * Rolle im Gesamtbild: Die Übungen des Buches, der Taktiktrainer, „Falle oder Köder“, der
 * Strukturerkenner und der Endspieltrainer teilen sich diese Karten. Eine
 * Karte wandert bei richtiger Antwort einen Kasten weiter, bei falscher zurück in Kasten 1; nur
 * mit Hilfe gelöst bleibt sie, wo sie ist. Der Bereich „Training“ zeigt, wie viele Karten fällig
 * sind. Reine Funktionen; gespeichert werden die Karten in den Nutzerdaten (speicher/format.ts,
 * Format 3).
 * Seit 4.12.2026 (Prüfung des Trainers): Fällig ist eine Karte ab Mitternacht (Ortszeit) ihres
 * Zieltags, nicht erst zur Uhrzeit der letzten Antwort; „morgen wieder fällig“ gilt also schon am
 * Morgen. Eine richtige Antwort auf eine noch nicht fällige Karte ändert Kasten und Fälligkeit
 * nicht (Entscheidung T1, ENTSCHEIDUNGEN.md).
 * Abhängigkeiten: keine.
 */

/** Wieder fällig nach so vielen Tagen, je Kasten 1 bis 5 (Konzept 9.1). */
export const TAGE_JE_KASTEN = [1, 3, 7, 16, 35] as const;
/** Nummer des ersten Kastens: Hier beginnt jede neue oder falsch gelöste Karte. */
export const ERSTER_KASTEN = 1;
/** Nummer des letzten Kastens (5), längster Abstand bis zur nächsten Frage. */
export const LETZTER_KASTEN = TAGE_JE_KASTEN.length;
/** So viele Einträge merkt sich eine Karte im Verlauf (genug für eine Statistik über Wochen). */
const VERLAUF_HOECHSTENS = 20;

/** Ergebnis einer Antwort: richtig, nur mit Hilfe gelöst oder falsch (Konzept 9.2 „antworte“). */
export type Antwortergebnis = "richtig" | "mitHilfe" | "falsch";

export interface Verlaufseintrag {
  readonly datum: string;
  readonly ergebnis: Antwortergebnis;
}

/** Eine Wiederholungskarte. Die Kennung sagt, woher sie stammt („uebung:ueb:droh-ignorieren“). */
export interface Karte {
  readonly kasten: number;
  /** Ab wann die Karte wieder fällig ist, ISO 8601. */
  readonly faellig: string;
  readonly verlauf: readonly Verlaufseintrag[];
}

export type Karten = Readonly<Record<string, Karte>>;

/** Kennung der Karte zu einer Übung des Buches. */
export function uebungskarte(uebungsId: string): string {
  return `uebung:${uebungsId}`;
}

/** Die Übung zu einer Kartenkennung, sonst null (Karten anderer Trainer). */
export function uebungAusKarte(kennung: string): string | null {
  return kennung.startsWith("uebung:") ? kennung.slice("uebung:".length) : null;
}

/**
 * Trainer, deren Aufgaben in die Wiederholung kommen (Empfehlung U9, umgesetzt in 0.2.47; seit
 * 0.2.90 auch Strukturerkenner und Endspieltrainer, Pflichtenheft 7): Ihre Aufgaben haben feste
 * Kennungen. Seit dem Nebenchat (31.10.2026, Punkt B4) auch Zähltrainer, Röntgen-Trainer und die
 * LAP-Übung der Planbilanz: Ihre Aufgaben bekommen feste Kennungen aus Abbildung und Feld
 * (training/wiederholbar.ts). Koordinaten bleiben draußen (zufällige Felder). Das Speicherformat
 * bleibt gleich: Karten sind nach Kennung abgelegt („struktur:…“, „zaehlen:bilanz-1.26-d4“).
 * Seit 5.12.2026 (Funktion B) auch der Repertoire-Trainer: Seine Karten sind die eigenen
 * Eröffnungsabweichungen des Lesers aus Partien, Kennung aus der Stellung
 * („repertoire:r1bqkbnr/… w KQkq -“, training/eigeneabweichungen.ts).
 */
export const WIEDERHOLTE_TRAINER = [
  "taktik",
  "falle",
  "struktur",
  "endspiel",
  "zaehlen",
  "roentgen",
  "planbilanz",
  "repertoire",
] as const;
export type WiederholterTrainer = (typeof WIEDERHOLTE_TRAINER)[number];

/** Kennung der Karte zu einer Trainer-Aufgabe („taktik:taktik-b-7.6“). */
export function trainerkarte(trainer: WiederholterTrainer, aufgabe: string): string {
  return `${trainer}:${aufgabe}`;
}

/** Die Aufgaben eines Trainers aus Kartenkennungen, in derselben Reihenfolge. */
export function aufgabenAusKarten(
  kennungen: readonly string[],
  trainer: WiederholterTrainer,
): string[] {
  const vorsatz = `${trainer}:`;
  return kennungen.filter((k) => k.startsWith(vorsatz)).map((k) => k.slice(vorsatz.length));
}

/**
 * Beginn (Mitternacht, Ortszeit) des Tages, der `tage` Kalendertage nach `datum` liegt.
 * Warum Kalendertage statt 24 Stunden: Am Tag der Zeitumstellung hat ein Tag 23 oder 25 Stunden;
 * `new Date(jahr, monat, tag + n)` trifft trotzdem genau Mitternacht.
 * Beispiel: Do 3.12.2026 21:00, 1 → Fr 4.12.2026 0:00 Ortszeit.
 */
function tagesbeginn(datum: Date, tage: number): Date {
  return new Date(datum.getFullYear(), datum.getMonth(), datum.getDate() + tage);
}

/**
 * Ist die Karte fällig? Ja, sobald ihr Fälligkeitstag (Ortszeit) erreicht ist.
 *
 * Warum: Karten, die vor 4.12.2026 gespeichert wurden, tragen noch die Uhrzeit der Antwort
 * („Do 21:00“ + 1 Tag). Der Vergleich mit dem Beginn des nächsten Tages macht auch sie schon am
 * Morgen ihres Tages fällig, ohne dass sich das Speicherformat ändert.
 * Beispiel: fällig Fr 4.12. 21:00, jetzt Fr 4.12. 9:00 → ja; jetzt Do 3.12. 23:59 → nein.
 */
export function istFaellig(karte: Pick<Karte, "faellig">, jetzt: Date): boolean {
  return Date.parse(karte.faellig) < tagesbeginn(jetzt, 1).getTime();
}

function tageFuer(kasten: number): number {
  return TAGE_JE_KASTEN[Math.min(Math.max(kasten, ERSTER_KASTEN), LETZTER_KASTEN) - 1] ?? 1;
}

/**
 * Neuer Stand einer Karte nach einer Antwort.
 *
 * Warum: Konzept 9.1. Eine neue Karte (alt null) beginnt in Kasten 1: richtig gelöst rückt sie
 * sofort in Kasten 2. Entscheidung T1 (4.12.2026): Ist eine vorhandene Karte noch nicht fällig,
 * lassen „richtig“ und „mitHilfe“ Kasten und Fälligkeit stehen; sonst rückte eine Karte durch
 * mehrmaliges Lösen am selben Tag bis in Kasten 5. „falsch“ setzt sie immer zurück.
 * Eingaben: bisherige Karte oder null, Ergebnis, Zeitpunkt.
 * Ausgabe: Karte mit Kasten, nächster Fälligkeit (Mitternacht, Ortszeit, des Tages heute plus
 * Tage des Kastens) und Verlauf (jede Antwort steht im Verlauf).
 * Beispiel: neu, „richtig“ → Kasten 2, fällig in 3 Tagen um 0:00; Kasten 4, „falsch“ → Kasten 1,
 * fällig morgen um 0:00; Kasten 3 fällig, „mitHilfe“ → bleibt in Kasten 3, fällig in 7 Tagen;
 * Kasten 1 erst morgen fällig, „richtig“ → bleibt Kasten 1, morgen fällig.
 */
export function beantworte(alt: Karte | null, ergebnis: Antwortergebnis, jetzt: Date): Karte {
  const verlauf = [...(alt?.verlauf ?? []), { datum: jetzt.toISOString(), ergebnis }].slice(
    -VERLAUF_HOECHSTENS,
  );
  if (alt !== null && ergebnis !== "falsch" && !istFaellig(alt, jetzt)) return { ...alt, verlauf };
  const kasten = alt?.kasten ?? ERSTER_KASTEN;
  const neuerKasten =
    ergebnis === "richtig"
      ? Math.min(kasten + 1, LETZTER_KASTEN)
      : ergebnis === "falsch"
        ? ERSTER_KASTEN
        : kasten;
  return {
    kasten: neuerKasten,
    faellig: tagesbeginn(jetzt, tageFuer(neuerKasten)).toISOString(),
    verlauf,
  };
}

/**
 * Die fälligen Karten, die am längsten wartenden zuerst.
 *
 * Beispiel: Karte fällig gestern und Karte fällig nächste Woche → nur die erste; Karte fällig
 * heute um 21:00 (alter Stand) → schon am Morgen dabei (istFaellig).
 */
export function faellige(karten: Karten, jetzt: Date): string[] {
  return Object.entries(karten)
    .filter(([, karte]) => istFaellig(karte, jetzt))
    .sort(([, a], [, b]) => Date.parse(a.faellig) - Date.parse(b.faellig))
    .map(([kennung]) => kennung);
}

/** Karten aus Rohdaten (Sicherung, IndexedDB): nur gültige Einträge, Unbekanntes fällt weg. */
export function kartenAus(roh: unknown): Karten {
  if (typeof roh !== "object" || roh === null || Array.isArray(roh)) return {};
  const ergebnis: Record<string, Karte> = {};
  for (const [kennung, wert] of Object.entries(roh as Record<string, unknown>)) {
    const karte = karteAus(wert);
    if (karte) ergebnis[kennung] = karte;
  }
  return ergebnis;
}

function karteAus(roh: unknown): Karte | null {
  if (typeof roh !== "object" || roh === null) return null;
  const { kasten, faellig, verlauf } = roh as Record<string, unknown>;
  if (typeof kasten !== "number" || !Number.isInteger(kasten)) return null;
  if (typeof faellig !== "string" || Number.isNaN(Date.parse(faellig))) return null;
  const eintraege = Array.isArray(verlauf) ? verlauf.filter(istVerlaufseintrag) : [];
  return {
    kasten: Math.min(Math.max(kasten, ERSTER_KASTEN), LETZTER_KASTEN),
    faellig,
    verlauf: eintraege,
  };
}

function istVerlaufseintrag(wert: unknown): wert is Verlaufseintrag {
  if (typeof wert !== "object" || wert === null) return false;
  const { datum, ergebnis } = wert as Record<string, unknown>;
  return (
    typeof datum === "string" &&
    (ergebnis === "richtig" || ergebnis === "mitHilfe" || ergebnis === "falsch")
  );
}
