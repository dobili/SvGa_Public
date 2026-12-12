/**
 * Gelernte Schachvarianten sichtbar machen (Wunsch des Autors 12.12.2026): Er fand bis Ende Akt 3
 * keine Variante. Jede Variante hat eine Dialogvariable `variante<Name>Gelernt`, die Ink setzt, wenn
 * ein Lehrer sie erklärt (Bell das Atomschach, Juniper das Drei-Schach …). Hier steht, welche
 * Variable zu welcher Variante gehört, wann eine neu gelernt ist, und wo und bei wem; die
 * Oberwelt meldet „Neue Variante gelernt: …“ (useDialogende.ts), das Tagebuch zeigt die Liste
 * (SammlungSeite.tsx).
 *
 * Warum Ort und Lehrer gemerkt und nicht fest eingetragen: S1 und S2 bauen frühe Lehrer in Akt 1
 * bis 3 ein; was gilt, ist, wo der Leser die Variante wirklich gelernt hat. Gemerkt wird beim
 * ersten Lernen der Ort der Karte (orte.json `name`) und die Figur des Gesprächs (Knoten des
 * Dialogs, wenn es `figur.<knoten>.name` gibt), in den Dialogvariablen `variantenort.<kennung>`
 * und `variantenlehrer.<kennung>` (Ink kennt sie nicht und lässt sie aus, dialog/geschichte.ts).
 * Abhängigkeiten: keine (reine Regeln, getestet in variantenbuch.test.ts).
 */

/** Eine Variante: Kennung der Texte (variante.<kennung>.name/.regel) und ihre Dialogvariable. */
export interface Variante {
  readonly kennung: string;
  readonly variable: string;
}

/** Alle Varianten mit Lehrer im Spiel, in der Reihenfolge des Buchs (Schach960 lehrt Mabel am Musikhaus, blaeser_regel). */
export const VARIANTEN: readonly Variante[] = [
  { kennung: "dreischach", variable: "varianteDreischachGelernt" },
  { kennung: "koenigDerHuegel", variable: "varianteKoenigDerHuegelGelernt" },
  { kennung: "koenigsrennen", variable: "varianteKoenigsrennenGelernt" },
  { kennung: "atomschach", variable: "varianteAtomschachGelernt" },
  { kennung: "raeuberschach", variable: "varianteRaeuberschachGelernt" },
  { kennung: "ente", variable: "varianteEntenschachGelernt" },
  { kennung: "nebel", variable: "varianteNebelschachGelernt" },
  { kennung: "schach960", variable: "varianteSchach960Gelernt" },
  { kennung: "blind", variable: "varianteBlindschachGelernt" },
  { kennung: "tandem", variable: "varianteTandemGelernt" },
  { kennung: "falkeUndBison", variable: "varianteFalkeUndBisonGelernt" },
  { kennung: "drache", variable: "varianteDracheGelernt" },
];

type Variablen = Readonly<Record<string, string | number | boolean>>;

/** Präfixe der gemerkten Angaben in den Dialogvariablen. */
export const ORT_PRAEFIX = "variantenort.";
export const LEHRER_PRAEFIX = "variantenlehrer.";

/**
 * Die Varianten, die zwischen `vorher` und `nachher` neu gelernt wurden.
 * Beispiel: vorher {}, nachher { varianteAtomschachGelernt: true } → [atomschach].
 */
export function neuGelernt(vorher: Variablen, nachher: Variablen): Variante[] {
  return VARIANTEN.filter((v) => nachher[v.variable] === true && vorher[v.variable] !== true);
}

/** Wo und bei wem gelernt: Textschlüssel des Orts und der Figur (leer: unbekannt). */
export interface Lernort {
  readonly ort: string;
  readonly lehrer: string;
}

/**
 * Merkt Ort und Lehrer der neu gelernten Varianten (nur beim ersten Mal; Vorhandenes bleibt).
 * Ausgabe: neue Variablen (dieselben, wenn nichts neu ist).
 */
export function mitLernort(variablen: Variablen, neu: readonly Variante[], wo: Lernort): Variablen {
  if (neu.length === 0) return variablen;
  const erg: Record<string, string | number | boolean> = { ...variablen };
  for (const v of neu) {
    erg[ORT_PRAEFIX + v.kennung] ??= wo.ort;
    erg[LEHRER_PRAEFIX + v.kennung] ??= wo.lehrer;
  }
  return erg;
}

/** Eine gelernte Variante für das Tagebuch: Textschlüssel für Name und Regel, Ort und Lehrer. */
export interface GelernteVariante {
  readonly kennung: string;
  readonly name: string;
  readonly regel: string;
  readonly ort: string;
  readonly lehrer: string;
}

/**
 * Alle gelernten Varianten in der Reihenfolge von VARIANTEN. Ort und Lehrer leer, wenn sie vor dem
 * Merken gelernt wurden (alte Spielstände).
 */
export function gelernteVarianten(variablen: Variablen): GelernteVariante[] {
  return VARIANTEN.filter((v) => variablen[v.variable] === true).map((v) => ({
    kennung: v.kennung,
    name: `variante.${v.kennung}.name`,
    regel: `variante.${v.kennung}.regel`,
    ort: String(variablen[ORT_PRAEFIX + v.kennung] ?? ""),
    lehrer: String(variablen[LEHRER_PRAEFIX + v.kennung] ?? ""),
  }));
}
