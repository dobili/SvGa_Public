/**
 * Touren der Trainer: je Trainer ein Rundgang über Startkarte, Wahl, Runde und Wiederholung.
 *
 * Rolle im Gesamtbild: Teil der Touren (touren.ts, Wunsch des Autors R52). Eigene Datei, seit die
 * Prüfung der Tour (8.12.2026: „die Tour auf allen Seiten auf den neuesten Stand“) Schritte
 * ergänzte und touren.ts über 400 Zeilen wuchs. Ziele über `data-tour`, Texte in de.json und
 * en.json unter „tour.trainer.…“; touren.test.ts prüft beides.
 * Abhängigkeiten: touren.ts (nur Typen), training/trainer.ts (Kennungen), i18n (Schlüssel).
 */
import type { Textschluessel } from "../i18n/sprache";
import type { TrainerKennung } from "../training/trainer";
import type { Tour, Tourschritt } from "./touren";

/** Ein Schritt mit Ziel; mit `ersatzMitte` erscheint er auch ohne Ziel (in der Mitte). */
function ziel(kennung: string, text: Textschluessel, ersatzMitte = false): Tourschritt {
  return { ziel: kennung, ersatzMitte, text };
}

/** Ein Schritt ohne Ziel, immer in der Mitte (Erklärung einer Runde). */
function mitte(text: Textschluessel): Tourschritt {
  return { ziel: null, ersatzMitte: true, text };
}

function tour(titel: Textschluessel, schritte: readonly Tourschritt[]): Tour {
  return { titel, schritte };
}

// Gemeinsame Schritte der Trainer: vorn der Ablauf, hinten die Runde (ohne 30-Minuten-Plan und
// Fehlerdatenbank). Seit der Startkarte (G1, 31.10.2026) zeigt der erste Schritt auf sie.
const ANFANG = ziel("trainer-ablauf", "tour.trainer.ablauf");
const STUFE = ziel("trainer-wahl", "tour.trainer.stufe");
const WIEDERHOLEN = ziel("trainer-wiederholen", "tour.trainer.wiederholen");
/** Trainer ohne Startkarte (Fehlerdatenbank, 30-Minuten-Plan): oben die ganze Beschreibung. */
const ANFANG_TEXT = ziel("trainer-ablauf", "tour.trainer.ablaufText");
/** Stufe leicht, mittel, schwer der Worttrainer (Zielbilanz, Denkroutine). */
const WORTSTUFE = ziel("trainer-wahl", "tour.trainer.wortstufe");
const RUNDE: readonly Tourschritt[] = [
  ziel("runde-stand", "tour.trainer.runde", true),
  mitte("tour.trainer.sammeln"),
  mitte("tour.trainer.ende"),
];

/** Die Touren der Trainer, nach Kennung „trainer.…“. */
export const TRAINERTOUREN: Readonly<Record<`trainer.${TrainerKennung}`, Tour>> = {
  "trainer.koordinaten": tour("trainer.koordinaten.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.koordinaten.wahl"),
    mitte("tour.trainer.koordinaten.notation"),
    ...RUNDE,
  ]),
  "trainer.roentgen": tour("trainer.roentgen.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.roentgen.wahl"),
    WIEDERHOLEN,
    mitte("tour.trainer.roentgen.schritte"),
    mitte("tour.trainer.roentgen.pfeile"),
    ...RUNDE,
  ]),
  "trainer.zaehlen": tour("trainer.zaehlen.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.zaehlen.wahl"),
    WIEDERHOLEN,
    mitte("tour.trainer.zaehlen.bilanz"),
    ...RUNDE,
  ]),
  "trainer.repertoire": tour("trainer.repertoire.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.repertoire.wahl"),
    ziel("repertoire-praxis", "tour.trainer.repertoire.praxis"),
    ziel("trainer-wiederholen", "tour.trainer.repertoire.wiederholen"),
    mitte("tour.trainer.repertoire.ziehen"),
    ...RUNDE,
  ]),
  "trainer.zielbilanz": tour("trainer.zielbilanz.name", [
    ANFANG,
    WORTSTUFE,
    mitte("tour.trainer.zielbilanz.ausfuellen"),
    ...RUNDE,
  ]),
  "trainer.abweichung": tour("trainer.abweichung.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.abweichung.wahl"),
    mitte("tour.trainer.abweichung.antworten"),
    ...RUNDE,
  ]),
  "trainer.faktorenbilanz": tour("trainer.faktorenbilanz.name", [
    ANFANG,
    mitte("tour.trainer.faktorenbilanz.waage"),
    ...RUNDE,
  ]),
  "trainer.falle": tour("trainer.falle.name", [
    ANFANG,
    STUFE,
    WIEDERHOLEN,
    mitte("tour.trainer.falle.entscheiden"),
    ...RUNDE,
  ]),
  "trainer.struktur": tour("trainer.struktur.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.struktur.stufen"),
    WIEDERHOLEN,
    mitte("tour.trainer.struktur.schritte"),
    ...RUNDE,
  ]),
  "trainer.planbilanz": tour("trainer.planbilanz.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.planbilanz.wahl"),
    WIEDERHOLEN,
    mitte("tour.trainer.planbilanz.ablaufArten"),
    ...RUNDE,
  ]),
  "trainer.taktik": tour("trainer.taktik.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.taktik.wahl"),
    ziel("taktik-serie", "tour.trainer.taktik.serie"),
    WIEDERHOLEN,
    ziel("trainer-drucken", "tour.trainer.taktik.drucken"),
    mitte("tour.trainer.taktik.hilfen"),
    mitte("tour.trainer.taktik.motiv"),
    ...RUNDE,
  ]),
  "trainer.endspiel": tour("trainer.endspiel.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.endspiel.wahl"),
    WIEDERHOLEN,
    ziel("endspiel-kurz", "tour.trainer.endspiel.kurz"),
    mitte("tour.trainer.endspiel.spielen"),
    ...RUNDE,
  ]),
  "trainer.studien": tour("trainer.studien.name", [
    ANFANG,
    mitte("tour.trainer.studien.ziehen"),
    ...RUNDE,
  ]),
  "trainer.zugErraten": tour("trainer.zugErraten.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.zugErraten.wahl"),
    mitte("tour.trainer.zugErraten.raten"),
    mitte("tour.trainer.zugErraten.werkzeuge"),
    ...RUNDE,
  ]),
  "trainer.dreissigMinuten": tour("trainer.dreissigMinuten.name", [
    ANFANG_TEXT,
    ziel("trainer-wahl", "tour.trainer.dreissigMinuten.plan"),
    mitte("tour.trainer.dreissigMinuten.einheit"),
  ]),
  "trainer.kurzplaene": tour("trainer.kurzplaene.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.kurzplaene.plan"),
  ]),
  "trainer.fehlerdatenbank": tour("trainer.fehlerdatenbank.name", [
    ANFANG_TEXT,
    // Reihenfolge wie auf dem Bildschirm: erst „Neuer Eintrag“, dann die Auswertung.
    ziel("fehler-neu", "tour.trainer.fehlerdatenbank.neu"),
    ziel("fehler-auswertung", "tour.trainer.fehlerdatenbank.auswertung"),
    ziel("fehler-eintraege", "tour.trainer.fehlerdatenbank.eintraege"),
  ]),
  "trainer.blindschach": tour("trainer.blindschach.name", [
    ANFANG,
    ziel("trainer-wahl", "tour.trainer.blindschach.wahl"),
    mitte("tour.trainer.blindschach.merken"),
    ...RUNDE,
  ]),
  "trainer.denkroutine": tour("trainer.denkroutine.name", [
    ANFANG,
    WORTSTUFE,
    mitte("tour.trainer.denkroutine.minute"),
    ...RUNDE,
  ]),
};
