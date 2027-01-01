/**
 * Schilder in der Sprache des Spiels (Auftrag 1.1.2027): Im englischen Spiel hing im Clubraum
 * „ERST ZÄHLEN“, während der Text „COUNT FIRST“ vorliest.
 *
 * Ein Möbel mit deutscher Aufschrift nennt im Katalog je Sprache ein zweites Möbel mit demselben Maß
 * (`sprachbild`: { "en": "mf13PlakatZaehlenEn" }). Der Paketbau legt dessen Bild auf die Bögen derselben
 * Orte (skripte/abenteuerpaket-moebel.mjs, nebenbilder); die App zeichnet es an seiner Stelle. Karte,
 * Maße, Masken und Tiefe bleiben die des Grundmöbels.
 * Abhängigkeiten: keine.
 */

/** Katalogfeld: Sprache → Name des Möbels mit der übersetzten Aufschrift. */
export interface Sprachangabe {
  readonly sprachbild?: Readonly<Record<string, string>>;
}

interface Bildangabe extends Sprachangabe {
  readonly bogen?: string;
  readonly rahmen?: readonly [number, number, number, number];
  readonly jeOrt?: unknown;
  readonly fein?: number;
}

/**
 * Die Angabe `angabe` mit dem Bild der Sprache. Eingaben: Möbelangabe, alle Angaben, Sprache.
 * Beispiel: Plakat „ERST ZÄHLEN“, „en“ → dieselbe Angabe mit Bogen und Rahmen von „COUNT FIRST“.
 * Sonderfall: kein `sprachbild`, andere Sprache oder Bild nicht im Paket → `angabe` unverändert.
 */
export function inSprache<T extends Bildangabe>(
  angabe: T | undefined,
  alle: Readonly<Record<string, T>>,
  sprache: string,
): T | undefined {
  const bild = alle[angabe?.sprachbild?.[sprache] ?? ""];
  if (!angabe || !bild?.rahmen) return angabe;
  const rest = { ...angabe };
  delete (rest as { jeOrt?: unknown }).jeOrt;
  delete (rest as { fein?: number }).fein;
  const { bogen, rahmen, jeOrt, fein } = bild;
  return { ...rest, bogen, rahmen, ...(jeOrt ? { jeOrt } : {}), ...(fein ? { fein } : {}) };
}
