/**
 * Porträtsammlung für das eigene Profil und eigene Bots (Wunsch des Autors vom 6.12.2026: „eine
 * große Sammlung fertiger Porträts; für das eigene Profil und die eigenen Bots gilt dieselbe
 * Auswahl“).
 *
 * Rolle im Gesamtbild: 120 Pixelporträts im Stil der Bot-Porträts, je 24 Kinder, Jugendliche,
 * junge Erwachsene, Erwachsene und Ältere, je zur Hälfte Frauen und Männer, mit verschiedenen
 * Haut- und Haarfarben, Brillen, Bärten und Kopfbedeckungen und je einem eigenen Ausdruck. Sie
 * ersetzen die 30 Baukastenbilder und den Baukasten (vom 19. und 25.10.2026). Die Bilder liegen
 * in app/public/gegner/sammlung/bild-001.png bis bild-120.png (gezeichnet mit Gemini, von Claude
 * geprüft und zugeschnitten, Regel 7a), die Beschreibungen in i18n („portraet.bild-001“).
 * Abhängigkeiten: keine.
 */

/** Altersgruppen in der Reihenfolge der Auswahl. */
export const ALTERSGRUPPEN = [
  "kind",
  "jugendlich",
  "jungErwachsen",
  "erwachsen",
  "aelter",
] as const;
export type Altersgruppe = (typeof ALTERSGRUPPEN)[number];

/** Porträts je Altersgruppe: zuerst zwölf Frauen oder Mädchen, dann zwölf Männer oder Jungen. */
export const JE_GRUPPE = 24;
/** Bisherige Porträts je Altersgruppe (wahl-01 bis wahl-30): drei weiblich, drei männlich. */
const ALT_JE_GRUPPE = 6;
const ALT_JE_GESCHLECHT = 3;
const HAELFTE = JE_GRUPPE / 2;
const STELLEN = 3;

/** Kennung eines Porträts der Sammlung, etwa „bild-007“. */
export type Portraetkennung = `bild-${string}`;

/** Kennung zur laufenden Nummer ab 1. Beispiel: 7 → „bild-007“. */
function kennungZu(nummer: number): Portraetkennung {
  return `bild-${String(nummer).padStart(STELLEN, "0")}`;
}

/** Alle Porträts zur Wahl mit ihrer Altersgruppe, in der Reihenfolge der Sammlung. */
export const PORTRAETWAHL: readonly { kennung: Portraetkennung; gruppe: Altersgruppe }[] =
  ALTERSGRUPPEN.flatMap((gruppe, g) =>
    Array.from({ length: JE_GRUPPE }, (_, i) => ({
      kennung: kennungZu(g * JE_GRUPPE + i + 1),
      gruppe,
    })),
  );

const KENNUNGEN: ReadonlySet<string> = new Set(PORTRAETWAHL.map((p) => p.kennung));

/**
 * Ist das eine Kennung aus der Sammlung? Für Rohdaten aus dem Speicher und der Sicherung.
 * Beispiel: "bild-007" → true; "wahl-07" (bisheriges Porträt) und "lotta" (Bot) → false.
 */
export function istPortraetwahl(wert: unknown): wert is Portraetkennung {
  return typeof wert === "string" && KENNUNGEN.has(wert);
}

/**
 * Ein gespeichertes Porträt der Sammlung, auch eines der 30 bisherigen: Diese gehen auf ein
 * Porträt derselben Altersgruppe und desselben Geschlechts über, damit eine frühere Wahl nicht
 * einfach verschwindet. Sonst null.
 * Beispiel: "wahl-07" (erste Jugendliche) → "bild-025"; "wahl-04" (erster Junge) → "bild-013".
 */
export function portraetwahlAus(wert: unknown): Portraetkennung | null {
  if (istPortraetwahl(wert)) return wert;
  const alt = typeof wert === "string" ? /^wahl-(\d\d)$/.exec(wert) : null;
  const nummer = alt ? Number(alt[1]) - 1 : -1;
  if (nummer < 0 || nummer >= ALTERSGRUPPEN.length * ALT_JE_GRUPPE) return null;
  const gruppe = Math.floor(nummer / ALT_JE_GRUPPE);
  const stelle = nummer % ALT_JE_GRUPPE;
  const versatz = stelle < ALT_JE_GESCHLECHT ? stelle : HAELFTE + stelle - ALT_JE_GESCHLECHT;
  return kennungZu(gruppe * JE_GRUPPE + versatz + 1);
}

/** Die Altersgruppe eines Porträts. Beispiel: "bild-025" → "jugendlich". */
export function gruppeVon(kennung: Portraetkennung): Altersgruppe {
  return PORTRAETWAHL.find((p) => p.kennung === kennung)?.gruppe ?? ALTERSGRUPPEN[0];
}
