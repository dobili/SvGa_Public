/**
 * Wiedereinstieg nach einer Pause (Durchgang „Aktübergänge und Wiedereinstieg“, 20.11.2026): Wer
 * nach mehr als einem Tag weiterspielt, bekommt einmal zwei Sätze, was bisher geschah, dazu die
 * Aufgabe und ihren nächsten Schritt.
 *
 * Warum: Das Spiel dauert 13 bis 18 Stunden und wird über viele Tage gespielt. Beim Laden stand der
 * Held einfach da; was er gerade vorhatte, stand nur im Tagebuch, und das öffnet nicht jeder.
 * Gute Abenteuer erinnern nach einer Pause in einem Satz an das laufende Ziel, ohne Rückblende.
 * Rolle im Gesamtbild: reine Regel für oberwelt/useWiedereinstieg.ts (zeigt die Meldung) und
 * oberwelt/useWeltladen.ts (stempelt „zuletztGespielt“ beim Sichern der Sitzung).
 * Abhängigkeiten: daten/laden.ts (Questdaten), regeln/bedingung.ts, quests.ts, verfolgung.ts.
 */
import type { Questdaten } from "../daten/laden";
import type { Abenteuerstand, Queststand } from "../schnittstelle/spielstand";
import { erfuellt } from "./bedingung";
import { naechsterSchritt } from "./quests";
import { verfolgteLaufendeQuest } from "./verfolgung";

/** Ab dieser Pause (ein Tag) kommt die Erinnerung. */
export const PAUSE_MS = 24 * 60 * 60 * 1000;

/** Titel und nächster Schritt der Aufgabe, an die erinnert wird (Textschlüssel). */
export interface Erinnerungszeile {
  readonly titel: string;
  readonly schritt: string;
  /** Zwei Sätze davor, was bisher geschah, aus der laufenden Hauptquest; null ohne. */
  readonly rueckblick: Rueckblick | null;
}

/** Ein Rückblick: Textschlüssel und wer ihn sagt. */
export interface Rueckblick {
  readonly text: string;
  readonly von: "ambrose" | "erzaehler";
}

/**
 * Hauptquests, deren Rückblick der Erzähler spricht: Ambrose ist noch nicht wach, er schweigt, oder er
 * hat sich verabschiedet. Alle übrigen spricht Ambrose (Wunsch des Autors, 24.12.2026).
 */
const VOM_ERZAEHLER: ReadonlySet<string> = new Set([
  "mapleFalls.einzug",
  "mapleFalls.dasBrett",
  "portDelacroix.tiefpunkt",
  "desertSprings.versoehnung",
  "mapleFalls.epilog",
]);

/**
 * Andere Fassung, solange die Bedingung gilt (Prüfrunde 24.12.2026): Der Satz zur ganzen Quest nannte
 * einen Ort, an dem man noch nicht war, oder ein Geheimnis, das schon gelüftet ist.
 */
const FASSUNGEN: Readonly<Record<string, { readonly wenn: string; readonly fassung: string }>> = {
  "mapleFalls.dasBrett": { wenn: "ambroseErwachtGesehen", fassung: "wach" },
  "ironwood.mamasFinale": { wenn: "mamaFotoGesehen", fassung: "erzaehlt" },
  "siliconBay.akademie": { wenn: "nicht ankunftSiliconBayGesehen", fassung: "unterwegs" },
  "summitCity.endspiel": { wenn: "nicht ankunftSummitGesehen", fassung: "unterwegs" },
};

/** Der Textschlüssel des Rückblicks. Beispiel: „siliconBay.akademie“ an der Raststätte → „….unterwegs“. */
function rueckblicktext(kennung: string, variablen: Abenteuerstand["dialogvariablen"]): string {
  const andere = FASSUNGEN[kennung];
  const zusatz = andere && erfuellt(andere.wenn, variablen) ? `.${andere.fassung}` : "";
  return `wiedereinstieg.quest.${kennung}${zusatz}`;
}

/**
 * Der Rückblick zur zuletzt angenommenen laufenden Hauptquest (Texte wiedereinstieg.quest.…). Er
 * passt zu ihren Schritten (FASSUNGEN), deshalb nennt er keine Tage und verrät nichts.
 * Beispiel: „riverton.parkclub“ läuft → Ambrose über Riverton. Sonderfall: Schweigt Ambrose gerade
 * (nach dem Vorwurf, nach dem Abschied), entfällt sein Rückblick.
 */
export function rueckblickFuer(
  stand: Abenteuerstand,
  quests: readonly Questdaten[],
): Rueckblick | null {
  const haupt = stand.quests.filter(
    (q) => !q.erledigt && quests.find((d) => d.kennung === q.kennung)?.haupt === true,
  );
  const kennung = zuletztAngenommen(haupt)?.kennung;
  if (!kennung) return null;
  const v = stand.dialogvariablen;
  const text = rueckblicktext(kennung, v);
  if (VOM_ERZAEHLER.has(kennung)) return { text, von: "erzaehler" };
  const schweigt = v.tiefpunktGesehen === true && v.ambroseSprichtWieder !== true;
  return schweigt || v.abschiedGesehen === true ? null : { text, von: "ambrose" };
}

/** Die zuletzt angenommene laufende Quest aus der Liste, oder null. */
function zuletztAngenommen(laufend: readonly Queststand[]): Queststand | null {
  return laufend.reduce<Queststand | null>(
    (beste, q) => (beste === null || q.angenommen > beste.angenommen ? q : beste),
    null,
  );
}

/**
 * Die Quest, an die erinnert wird: die verfolgte (Zielpfeil), sonst die zuletzt angenommene
 * Hauptquest, sonst die zuletzt angenommene überhaupt.
 * Beispiel: verfolgt nichts, laufend „mapleFalls.ersterAbend“ (Haupt) und „mapleFalls.samsDame“
 * → „mapleFalls.ersterAbend“.
 */
export function erinnerungsquest(
  stand: Abenteuerstand,
  quests: readonly Questdaten[],
): Queststand | null {
  const laufend = stand.quests.filter((q) => !q.erledigt);
  const verfolgt = verfolgteLaufendeQuest(stand);
  const v = laufend.find((q) => q.kennung === verfolgt);
  if (v) return v;
  const haupt = laufend.filter((q) => quests.find((d) => d.kennung === q.kennung)?.haupt === true);
  return zuletztAngenommen(haupt) ?? zuletztAngenommen(laufend);
}

/**
 * Die Erinnerungszeile nach einer Pause, oder null (keine Pause, kein Zeitstempel, keine Aufgabe).
 * Eingaben: Spielstand beim Laden, Questdaten, Jetzt.
 * Beispiel: zuletzt gespielt vor zwei Tagen, Quest „Ein Abend im neuen Haus“ im zweiten Schritt →
 * { titel: „quest.ersterAbend.titel“, schritt: „quest.ersterAbend.schritt2“, rueckblick: Ambrose }.
 * Sonderfall: Alte Spielstände ohne „zuletztGespielt“ bekommen keine Erinnerung.
 */
export function erinnerungNachPause(
  stand: Abenteuerstand,
  quests: readonly Questdaten[],
  jetzt: Date,
): Erinnerungszeile | null {
  if (!stand.zuletztGespielt) return null;
  const pause = jetzt.getTime() - new Date(stand.zuletztGespielt).getTime();
  if (!(pause >= PAUSE_MS)) return null;
  const q = erinnerungsquest(stand, quests);
  const daten = q ? quests.find((d) => d.kennung === q.kennung) : undefined;
  const schritt = q && daten ? naechsterSchritt(daten, q, stand.dialogvariablen) : null;
  return daten && schritt
    ? { titel: daten.titel, schritt, rueckblick: rueckblickFuer(stand, quests) }
    : null;
}
