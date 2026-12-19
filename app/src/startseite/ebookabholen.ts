/**
 * Verhalten der Abholseite des E-Books /ebook/ (Wunsch des Autors, 19.12.2026, nur Beta).
 *
 * Rolle im Gesamtbild: Das Formular schickt ohne Skript an den Worker (worker/ebook.ts). Geht
 * etwas schief, leitet der Worker zurück auf /ebook/?fehler=GRUND&bestellung=NUMMER; nach einem
 * Probekauf auf /ebook/?bestellung=PROBE-…&probe=1. Dieses Modul zeigt dann den passenden Satz
 * (die Sätze stehen in der Seite, aus de.json) und füllt die Bestellnummer wieder ein.
 * Abhängigkeiten: rechtliches.ts (Stil der statischen Seiten).
 */
import "./rechtliches";

/**
 * Wertet die Adresse aus. Eingaben: Suchteil der Adresse und das Dokument.
 * Beispiel: „?fehler=aufgebraucht&bestellung=X1“ → Satz „aufgebraucht“ sichtbar, Feld „X1“.
 */
export function zeigeRueckmeldung(suche: string, dokument: Document): void {
  const angaben = new URLSearchParams(suche);
  const meldung = angaben.get("fehler") ?? (angaben.get("probe") === "1" ? "probe" : null);
  if (meldung) {
    const satz = dokument.querySelector<HTMLElement>(`[data-meldung="${CSS.escape(meldung)}"]`);
    if (satz) satz.hidden = false;
  }
  const bestellung = angaben.get("bestellung");
  const feld = dokument.querySelector<HTMLInputElement>(
    'form[action$="abholen"] [name="bestellung"]',
  );
  if (bestellung && feld) feld.value = bestellung;
}

if (typeof window !== "undefined") zeigeRueckmeldung(window.location.search, document);
