/**
 * Suche in den Bildunterschriften aller Abbildungen des Buches (App-Prüfung, 22.12.2026).
 *
 * Rolle im Gesamtbild: Bisher fand man eine Abbildung nur über ihre Nummer oder durch Blättern.
 * Der Bildschirm ui/bildschirme/Abbildungssuche.tsx zeigt die Treffer als Diagramme. Gesucht wird
 * im Text der Unterschrift, im Titel des Abschnitts und in der Nummer. Reine Funktionen.
 * Abhängigkeiten: daten/laden.ts (Typen).
 */
import type { Abbildung, Kapitel } from "./laden";

/** Kürzer als so viele Zeichen sucht die App nicht (ein Buchstabe träfe fast alles). */
export const MINDESTLAENGE = 2;

/** Nur Ziffern und Punkte: eine Abbildungsnummer oder ihr Anfang, etwa „7.“ oder „7.12“. */
const NUMMER = /^\d{1,2}\.\d{0,2}$/;

/** Vergleich ohne Groß- und Kleinschreibung und ohne Akzente (ä bleibt ä, é wird e). */
function normal(text: string): string {
  return text
    .toLocaleLowerCase("de")
    .normalize("NFD")
    .replace(/[\u0300-\u0302]/g, "");
}

/** Der reine Text der Unterschrift. Beispiel: Abb. 1.4 → „Nach 5. Ld3 – Ziel 2: Beide …“. */
export function unterschriftstext(abbildung: Abbildung): string {
  return abbildung.unterschrift.map((teil) => teil.text).join("");
}

/** Lohnt sich die Suche schon? Beispiel: „f“ → nein, „fe“ → ja. */
export function istSuchbar(suchtext: string): boolean {
  return suchtext.trim().length >= MINDESTLAENGE;
}

/**
 * Die Abbildungen zum Suchtext, in der Reihenfolge des Buches.
 *
 * Eingaben: alle Kapitel, Suchtext. Mehrere Wörter müssen alle vorkommen, in beliebiger Folge.
 * Beispiele: „turm fesselung“ → Abbildungen, deren Text beide Wörter enthält; „7.1“ → Abb. 7.1,
 * 7.10, 7.11 …; „7.“ → alle Abbildungen aus Kapitel 7.
 * Sonderfall: weniger als zwei Zeichen → keine.
 */
export function sucheAbbildungen(kapitel: readonly Kapitel[], suchtext: string): Abbildung[] {
  if (!istSuchbar(suchtext)) return [];
  const gesucht = suchtext.trim();
  const alle = kapitel.flatMap((k) => k.abbildungen);
  if (NUMMER.test(gesucht)) return alle.filter((a) => a.id.startsWith(gesucht));
  const woerter = normal(gesucht).split(/\s+/);
  return alle.filter((a) => {
    const text = normal(`${unterschriftstext(a)} ${a.abschnitt?.titel ?? ""}`);
    return woerter.every((wort) => text.includes(wort));
  });
}
