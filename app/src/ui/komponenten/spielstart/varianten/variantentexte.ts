/**
 * Texte der Schachvarianten in der App: Name und Regel aus den Texten der App (i18n), die
 * dieselben Schlüssel tragen wie die Texte des Schach-Abenteuers („variante.<kennung>.name“).
 *
 * Warum eigene Kopien: Die Fassung für den App-Store hat kein Spiel und damit keine Spieltexte
 * (public/abenteuer/texte). Die Namen und Regeln stehen deshalb auch in src/i18n (seit 14.12.2026).
 * Abhängigkeiten: i18n.
 */
import { istTextschluessel, t } from "../../../../i18n/sprache";

/** Text zu einem Schlüssel, wenn es ihn gibt; sonst der Ersatz. */
function textOder(schluessel: string, ersatz: string): string {
  return istTextschluessel(schluessel) ? t(schluessel) : ersatz;
}

/** Name einer Variante. Beispiel: "dreischach" → „Drei-Schach“; unbekannt → die Kennung. */
export function variantenname(kennung: string): string {
  return textOder(`variante.${kennung}.name`, kennung);
}

/** Regel einer Variante in einem Satz. Beispiel: "raeuberschach" → „Schlagen ist Pflicht. …“. */
export function variantenregel(kennung: string): string {
  return textOder(`variante.${kennung}.regel`, "");
}

/** Text eines Spieltext-Schlüssels der Variante (Ende, Zähler) mit Werten; unbekannt → leer. */
export function variantentext(
  schluessel: string,
  werte: Readonly<Record<string, string | number>> = {},
): string {
  return istTextschluessel(schluessel) ? t(schluessel, werte) : "";
}

/**
 * Die ausführliche Regelerklärung (3 bis 5 Sätze) zum Aufklappen, Wunsch des Autors 14.12.2026.
 * Beispiel: "atomschach" → „Jeder Schlag löst eine Explosion aus: …“; unbekannt → leer.
 */
export function variantenerklaerung(kennung: string): string {
  return textOder(`spielvarianten.erklaerung.${kennung}`, "");
}

/**
 * Der Ort einer Begegnung des Schach-Abenteuers für den Hinweis bei gesperrten Varianten.
 * Beispiel: "mapleFalls.koenigsrennen" → „Maple Falls“; unbekannter Ort → leer.
 */
export function variantenort(begegnung: string): string {
  return textOder(`spielvarianten.ort.${begegnung.split(".")[0] ?? ""}`, "");
}
