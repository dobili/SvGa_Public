/**
 * Freiwillige Erinnerung als Kalendereintrag (Datei im iCalendar-Format, RFC 5545).
 *
 * Rolle im Gesamtbild: Wunsch des Autors (22.12.2026). Benachrichtigungen einer Web-App brauchen
 * einen Server, der jedes Gerät kennt; die App verspricht aber „ohne Konto, nichts verlässt das
 * Gerät“. Ein wiederkehrender Termin im eigenen Kalender leistet dasselbe auf iPhone, Android und
 * Rechner, und wer ihn nicht mehr will, löscht ihn dort. Rein; die Zeile dazu steht in
 * einstellungen/Erinnerungszeile.tsx.
 * Abhängigkeiten: keine.
 */

/** An welchen Tagen erinnert wird. */
export const ERINNERUNGSTAGE = ["taeglich", "werktags", "wochenende"] as const;
export type Erinnerungstage = (typeof ERINNERUNGSTAGE)[number];

/** Wochentage der Wiederholung (RFC 5545, BYDAY). */
const WOCHENTAGE: Readonly<Record<Erinnerungstage, string>> = {
  taeglich: "MO,TU,WE,TH,FR,SA,SU",
  werktags: "MO,TU,WE,TH,FR",
  wochenende: "SA,SU",
};
/** Tag der Woche (0 = Sonntag) je Auswahl, für den ersten Termin. */
const WOCHENTAGNUMMERN: Readonly<Record<Erinnerungstage, readonly number[]>> = {
  taeglich: [0, 1, 2, 3, 4, 5, 6],
  werktags: [1, 2, 3, 4, 5],
  wochenende: [0, 6],
};

const UHRZEIT = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Was im Kalender steht, schon übersetzt. */
export interface Erinnerungsangabe {
  /** „18:30“, Ortszeit des Geräts. */
  readonly uhrzeit: string;
  readonly tage: Erinnerungstage;
  readonly titel: string;
  readonly text: string;
  readonly adresse: string;
}

const zweistellig = (zahl: number) => String(zahl).padStart(2, "0");

/** Datum als „20261222“, Ortszeit. */
function datumszahl(tag: Date): string {
  return `${tag.getFullYear()}${zweistellig(tag.getMonth() + 1)}${zweistellig(tag.getDate())}`;
}

/** Maskiert Text für iCalendar. Beispiel: „Eins, zwei“ → „Eins\, zwei“. */
function maskiere(text: string): string {
  return text.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
}

/** Der erste Tag ab morgen, der zur Auswahl passt; so klingelt es nicht sofort. */
function ersterTag(jetzt: Date, tage: Erinnerungstage): Date {
  const tag = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + 1);
  while (!WOCHENTAGNUMMERN[tage].includes(tag.getDay())) tag.setDate(tag.getDate() + 1);
  return tag;
}

/**
 * Die Kalenderdatei: ein zehnminütiger Termin mit Wiederholung und Hinweis zur vollen Zeit.
 *
 * Eingaben: Angabe und Zeitpunkt. Ausgabe: Text der Datei, oder null bei ungültiger Uhrzeit.
 * Beispiel: „18:30“, werktags, am Freitag angelegt → erster Termin am Montag um 18:30.
 * Sonderfall: Die Zeit steht ohne Zeitzone, gilt also auch auf Reisen nach Ortszeit.
 */
export function erinnerungsdatei(angabe: Erinnerungsangabe, jetzt: Date): string | null {
  const zeit = UHRZEIT.exec(angabe.uhrzeit);
  if (!zeit) return null;
  const stempel = `${jetzt.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Schach von Grund auf//App//DE",
    "BEGIN:VEVENT",
    `UID:erinnerung-${jetzt.getTime()}@schach-von-grund-auf.com`,
    `DTSTAMP:${stempel}`,
    `DTSTART:${datumszahl(ersterTag(jetzt, angabe.tage))}T${zeit[1]}${zeit[2]}00`,
    "DURATION:PT10M",
    `RRULE:FREQ=WEEKLY;BYDAY=${WOCHENTAGE[angabe.tage]}`,
    `SUMMARY:${maskiere(angabe.titel)}`,
    `DESCRIPTION:${maskiere(angabe.text)}`,
    `URL:${angabe.adresse}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${maskiere(angabe.titel)}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
