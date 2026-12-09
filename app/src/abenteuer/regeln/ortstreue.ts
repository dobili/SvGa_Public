/**
 * Ortstreue der Dialoge (Befund des Autors, 28.11.2026): Figuren mit Tagesablauf stehen je nach Uhr
 * woanders als in ihrer Szene, ihr Dialog erzählt aber den Szenenplatz. Mr. Dunmore saß abends auf
 * einer Bank in Cedar Creek und erzählte von Spänen und der Drechselbank. Deshalb sagt die App dem
 * Dialog beim Ansprechen, wo die Figur gerade steht, und Ink wählt die passende Fassung:
 *
 * - `amplatz` (true/false): Steht die Figur auf dem Platz, für den ihr Dialog geschrieben ist (ihr
 *   Szenenplatz, höchstens NAH_AM_PLATZ Felder entfernt, auf derselben Karte; in einem Innenraum
 *   der ganze Raum: Henri auf dem Hocker seiner Werkstatt ist in der Werkstatt)?
 * - `ablauf` („szene“, „arbeit“, „freizeit“, „nacht“, „schlaf“): Art des Blocks, nach dem die Uhr
 *   sie gestellt hat; „szene“, wenn die Szene sie stellt (kein Ablauf oder Regel 1).
 * - `tageszeit` („morgen“, „tag“, „abend“, „nacht“): Phase der Stunde, nach der die Karte steht.
 *
 * In Ink wie `{angesprochen: …|…}`: `{amplatz: Späne auf dem Boden …|Mr. Dunmore sitzt auf der
 * Bank …}`, die Variablen mit `VAR amplatz = true` usw. deklariert. Die Prüfung, ob jeder Dialog
 * einer Figur mit Tagesablauf an jedem ihrer Plätze passt, macht pipeline/abenteuer/ortstreue.py.
 *
 * Rolle im Gesamtbild: reine Regel; regeln/tagesablauf.ts schreibt die Eigenschaften an die
 * Figurenobjekte, oberwelt/useAusloeser.ts liest sie beim Ansprechen. Abhängigkeiten:
 * regeln/spieluhr.ts.
 */
import { phase, type Tagesphase } from "./spieluhr";

/** Dialogvariable: Steht die Figur auf dem Platz ihres Dialogs? */
export const AMPLATZ = "amplatz";
/** Dialogvariable: Art des Blocks, nach dem die Figur steht („szene“ ohne Uhr). */
export const ABLAUF = "ablauf";
/** Dialogvariable: Tageszeit der Aufstellung (morgen, tag, abend, nacht). */
export const TAGESZEIT = "tageszeit";
/** Ablauf einer Figur, die die Szene stellt (kein Tagesablauf oder Regel 1). */
export const ABLAUF_SZENE = "szene";
/**
 * So viele Felder (Schachbrettabstand) darf der Block vom Szenenplatz abweichen und gilt noch als
 * „am Platz“. Warum: Arbeitsblöcke stehen auf dem Szenenfeld oder dicht daneben (Stehplatz statt
 * Stuhl, ohnesitzbild.json); ein Block auf einer Bank zwei Häuser weiter ist ein anderer Ort.
 */
export const NAH_AM_PLATZ = 2;

/** Die Ortsvariablen, die beim Ansprechen in den Dialog gehen. */
export interface Ortsvariablen {
  readonly [AMPLATZ]: boolean;
  readonly [ABLAUF]: string;
  readonly [TAGESZEIT]: Tagesphase;
}

/** Eigenschaft eines Tiled-Objekts, soweit diese Regel sie liest und schreibt. */
export interface Objekteigenschaft {
  readonly name?: unknown;
  readonly value?: unknown;
}

/**
 * Liegt ein Feld höchstens NAH_AM_PLATZ Felder von einem der Szenenfelder entfernt?
 * Beispiel: Dunmore arbeitet auf (9, 9), Szene (9, 9) → true; abends auf der Bank (30, 30) der
 * Außenkarte, Szene in der Drechslerei → keine Szenenfelder hier → false.
 */
export function nahAmPlatz(feld: readonly number[], szenenfelder: readonly (readonly number[])[]) {
  const [x = 0, y = 0] = feld;
  return szenenfelder.some(
    ([sx = 0, sy = 0]) => Math.max(Math.abs(sx - x), Math.abs(sy - y)) <= NAH_AM_PLATZ,
  );
}

/**
 * Steht ein Block am Platz des Dialogs? Draußen nahe am Szenenfeld, drinnen irgendwo im Raum einer
 * Szenenfigur der Person. Beispiel: Odile abends auf einem Stuhl der Turnhalle (14, 7), Szene am
 * Schiedsrichtertisch → true; Dunmore auf der Bank draußen ohne Szenenfigur dort → false.
 */
export function amPlatz(
  feld: readonly number[],
  szenenfelder: readonly (readonly number[])[],
  innen: boolean,
): boolean {
  return (innen && szenenfelder.length > 0) || nahAmPlatz(feld, szenenfelder);
}

/**
 * Die Eigenschaften, die die Tagesaufstellung an ein Figurenobjekt hängt. Beispiel: ("freizeit",
 * false) → [{ablauf: "freizeit"}, {amplatz: false}].
 */
export function platzeigenschaften(art: string, amPlatz: boolean): Objekteigenschaft[] {
  return [
    { name: ABLAUF, value: art },
    { name: AMPLATZ, value: amPlatz },
  ];
}

/**
 * Die Ortsvariablen einer angesprochenen Figur aus den Eigenschaften ihres Objekts und der Stunde
 * der Aufstellung. Ohne Eigenschaften (die Szene stellt sie) gilt sie als am Platz.
 * Beispiel: Dunmore um 19 Uhr auf der Bank → {amplatz: false, ablauf: "freizeit", tageszeit: "abend"}.
 */
export function ortsvariablen(
  eigenschaften: readonly Objekteigenschaft[] | undefined,
  stunde: number,
): Ortsvariablen {
  const wert = (name: string) => (eigenschaften ?? []).find((e) => e.name === name)?.value;
  const amplatz = wert(AMPLATZ);
  const ablauf = wert(ABLAUF);
  return {
    [AMPLATZ]: typeof amplatz === "boolean" ? amplatz : true,
    [ABLAUF]: typeof ablauf === "string" ? ablauf : ABLAUF_SZENE,
    [TAGESZEIT]: phase(stunde),
  };
}

/** Kartenobjekt einer Tiled-Karte, soweit die Suche es liest. */
interface Objekt {
  readonly name?: unknown;
  readonly type?: unknown;
  readonly properties?: readonly Objekteigenschaft[];
}

/**
 * Die Eigenschaften des Figurenobjekts `name` einer Tiled-Karte (undefined, wenn es fehlt).
 * Beispiel: Cedar Creek außen um 19 Uhr, "dunmore" → [{ablauf: "freizeit"}, {amplatz: false}, …].
 */
export function figureigenschaften(
  karte: object,
  name: string,
): readonly Objekteigenschaft[] | undefined {
  const ebenen = (karte as { layers?: readonly { objects?: readonly Objekt[] }[] }).layers ?? [];
  for (const e of ebenen) {
    const o = (e.objects ?? []).find((x) => x.type === "figur" && x.name === name);
    if (o) return o.properties ?? [];
  }
  return undefined;
}

/** Was ausloeserfigur von einer Figur aus orte.json liest. */
interface Dialogfigur {
  readonly kennung: string;
  readonly dialog?: string;
}

/**
 * Die Figur dieser Karte, deren Dialog ein Auslöser öffnet, als Objektname der Karte.
 * Warum (Spieltest Akt 1, 8.12.2026, Spieltest-Helfer Punkt 5): Der Steg in Maple Falls öffnet
 * Pratts Dialog, der Karton im Archiv Okafors. Ein Auslöser setzte `amplatz` immer auf wahr; stellte
 * die Uhr die Figur woanders hin, erzählte ihr Dialog den falschen Ort. Jetzt nimmt der Auslöser die
 * Ortsvariablen der Figur, wenn sie auf dieser Karte steht.
 * Eingaben: Figuren des Orts, Kennung des Orts, Tiled-Karte, Dialog des Auslösers.
 * Ausgabe: Objektname der Figur (etwa "prattSteg") oder undefined, wenn keine solche Figur auf der
 * Karte steht. Beispiel: Steg (maple-falls-park.steg) mit Figur mapleFalls.prattSteg → "prattSteg".
 */
export function ausloeserfigur(
  figuren: readonly Dialogfigur[],
  ort: string,
  karte: object,
  dialog: string,
): string | undefined {
  return figuren
    .filter((f) => f.dialog === dialog)
    .map((f) => (f.kennung.startsWith(`${ort}.`) ? f.kennung.slice(ort.length + 1) : f.kennung))
    .find((name) => figureigenschaften(karte, name) !== undefined);
}
