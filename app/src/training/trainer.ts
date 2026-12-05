/**
 * Verzeichnis aller Trainer mit Kapitel und Ausbaustufe (Pflichtenheft 7).
 *
 * Rolle im Gesamtbild: Das Trainingsmenü zeigt alle Trainer, auch die aus Stufe 2 und 3; alle
 * sind spielbar, „folgt mit einem Update“ (Konzept 10.1) ist für künftige Trainer gedacht. Die
 * Namen stehen in i18n/de.json (`trainer.<kennung>.name`) und kommen vor dem Druck in die
 * Trainingskästen des Buches (AP 16); danach werden sie nicht mehr geändert.
 * Abhängigkeiten: keine.
 */

/** Ein Trainer. `fertig` wird true, sobald er in der App spielbar ist (ab AP 13). */
export interface Trainer {
  readonly kennung: TrainerKennung;
  /** Kapitel, zu denen er gehört; der erste Eintrag bestimmt den Platz im Menü. */
  readonly kapitel: readonly number[];
  readonly stufe: 2 | 3;
  readonly fertig: boolean;
}

export type TrainerKennung =
  | "koordinaten"
  | "roentgen"
  | "zaehlen"
  | "repertoire"
  | "zielbilanz"
  | "abweichung"
  | "faktorenbilanz"
  | "falle"
  | "struktur"
  | "planbilanz"
  | "taktik"
  | "endspiel"
  | "studien"
  | "zugErraten"
  | "dreissigMinuten"
  | "kurzplaene"
  | "fehlerdatenbank"
  | "denkroutine"
  | "blindschach";

/** Reihenfolge wie in der Tabelle in Pflichtenheft 7. */
export const TRAINER: readonly Trainer[] = [
  { kennung: "koordinaten", kapitel: [0], stufe: 2, fertig: true },
  { kennung: "roentgen", kapitel: [1], stufe: 2, fertig: true },
  { kennung: "zaehlen", kapitel: [1], stufe: 2, fertig: true },
  { kennung: "repertoire", kapitel: [2, 3], stufe: 2, fertig: true },
  { kennung: "zielbilanz", kapitel: [2], stufe: 2, fertig: true },
  { kennung: "abweichung", kapitel: [2, 3], stufe: 3, fertig: true },
  { kennung: "faktorenbilanz", kapitel: [3], stufe: 2, fertig: true },
  { kennung: "falle", kapitel: [4], stufe: 2, fertig: true },
  { kennung: "struktur", kapitel: [5], stufe: 2, fertig: true },
  { kennung: "planbilanz", kapitel: [6], stufe: 3, fertig: true },
  { kennung: "taktik", kapitel: [7], stufe: 2, fertig: true },
  { kennung: "endspiel", kapitel: [8, 9], stufe: 2, fertig: true },
  { kennung: "studien", kapitel: [10], stufe: 3, fertig: true },
  { kennung: "zugErraten", kapitel: [11], stufe: 3, fertig: true },
  { kennung: "dreissigMinuten", kapitel: [12], stufe: 3, fertig: true },
  { kennung: "kurzplaene", kapitel: [12], stufe: 3, fertig: true },
  { kennung: "fehlerdatenbank", kapitel: [12], stufe: 3, fertig: true },
  { kennung: "denkroutine", kapitel: [12], stufe: 3, fertig: true },
  // Blindschach (freigegeben vom Autor, 12/2026): eine Trainingsform wie die übrigen aus
  // Kapitel 12; Felder (Kapitel 0) und Taktik (Kapitel 7) sind ihr Stoff.
  { kennung: "blindschach", kapitel: [12], stufe: 3, fertig: true },
];

/**
 * Die Trainer eines Kapitels, auch die, die mehrere Kapitel abdecken.
 *
 * Beispiel: Kapitel 9 → „Endspieltrainer“ (Kapitel 8 und 9).
 */
export function trainerZuKapitel(kapitel: number): Trainer[] {
  return TRAINER.filter((trainer) => trainer.kapitel.includes(kapitel));
}

/**
 * Trainer ohne Runde (sie melden keinen Durchgang): Die Fehlerdatenbank ist eine Liste eigener
 * Fehler, keine Runde. Ein Durchgang dort kann also nie gezählt werden; Ringe, Aufträge und die
 * Nebenaufgaben des Lernpfads lassen sie deshalb weg (seit 31.10.2026 hier statt in
 * auftragsarten.ts, damit auch speicher/fortschritt.ts sie ohne Kreis einbinden kann).
 */
export const TRAINER_OHNE_RUNDE: ReadonlySet<TrainerKennung> = new Set(["fehlerdatenbank"]);
