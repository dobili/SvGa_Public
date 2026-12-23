/**
 * Dieselbe Person mit anderer Kleidung, nach Spielvariable: Porträt im Gespräch und Figur auf der
 * Karte (Auftrag 23.12.2026, Nova trägt ab dem Serverraum einen zu großen Pullover).
 *
 * Warum Daten: Welche Person wann anders aussieht, steht in inhalte/abenteuer/portraetsaetze.json
 * (Sprecher → Liste aus `wenn` und `satz`), nicht im Code. `satz` heißt wie ein Sprecher und
 * bestimmt die Bilder: „novaPullover“ → portraets/blatt/nova-pullover.png und
 * figuren/nova-pullover.png. Fehlen sie im Paket, gelten die der Person wie bisher. `immer` nennt
 * Figuren, die den Satz schon beim Aufbau der Karte tragen: novaServer wartet unsichtbar in der Tür
 * und kommt erst im Gespräch herein, das die Bedingung setzt. Gespeichert wird nichts: Die Regel
 * liest nur Dialogvariablen, die es schon gibt; alte Spielstände passen von selbst.
 * orte.json und die Karten bleiben gleich, auch der Tagesablauf ordnet Personen weiter nach dem
 * dort genannten Bild zu.
 * Rolle im Gesamtbild: reine Regel für dialog/Portraet.tsx und oberwelt/weltdaten.ts;
 * modul/abenteuer.tsx verbindet den Spielstand. Abhängigkeiten: regeln/bedingung.ts, portraetsaetze.json.
 */
import saetze from "../../../../inhalte/abenteuer/portraetsaetze.json";
import { erfuellt } from "./bedingung";

type Variablen = Readonly<Record<string, unknown>>;
/** Sprecher → seine Sätze; der letzte, dessen Bedingung gilt, zählt. */
export type Portraetsaetze = Readonly<
  Record<
    string,
    readonly { readonly wenn: string; readonly satz: string; readonly immer?: readonly string[] }[]
  >
>;

/** Dateiname als Sprecher: „coach-delgado“ → „coachDelgado“; ein Sprecher bleibt, wie er ist. */
const camel = (name: string) => name.replace(/-([a-z])/g, (_, b: string) => b.toUpperCase());

/**
 * Der Bogen einer Figur in ihrem Satz, sonst null (dann gilt `sprite` aus orte.json).
 * Eingaben: Objektname der Figur, ihr `sprite`, Dialogvariablen. Beispiel: ("nova",
 * "figuren/nova.png", { ohrempfaengerGefunden: true }) → "figuren/nova-pullover.png"; vor dem Fund
 * null, für novaServer immer der Pullover.
 */
export function satzbogen(
  figur: string,
  sprite: string,
  variablen: Variablen,
  regeln: Portraetsaetze = saetze,
): string | null {
  const person = camel(sprite.replace(/^.*\//, "").replace(/\.png$/, ""));
  const immer = regeln[person]?.find((r) => r.immer?.includes(figur))?.satz;
  const satz = immer ?? portraetsatz(person, variablen, regeln);
  return satz ? `figuren/${satz.replace(/[A-Z]/g, (b) => `-${b.toLowerCase()}`)}.png` : null;
}

/**
 * Der Satz eines Sprechers, sonst null. Der Sprecher darf auch in der Schreibweise der Dateien
 * kommen (coach-delgado, Spielhülle). Beispiel: ("nova", { ohrempfaengerGefunden: true }) →
 * "novaPullover"; vorher und für alle anderen null.
 */
export function portraetsatz(
  sprecher: string,
  variablen: Variablen,
  regeln: Portraetsaetze = saetze,
): string | null {
  const name = camel(sprecher);
  const gueltig = (regeln[name] ?? []).filter((r) => erfuellt(r.wenn, variablen));
  return gueltig.at(-1)?.satz ?? null;
}

/** Woher die Variablen kommen (modul/abenteuer.tsx verbindet den Spielstand); ohne Stand keine. */
let quelle: () => Variablen = () => ({});

/** Verbindet die Regel mit dem Spielstand, einmal beim Start des Bausteins (wie rivalform.ts). */
export function verbindePortraetsaetze(neue: () => Variablen): void {
  quelle = neue;
}

/**
 * Der Satz im laufenden Spiel. `imDialog`: Variablen des offenen Gesprächs; sie gelten vor dem
 * Spielstand, weil Ink sie mitten im Gespräch setzt, der Stand sie aber erst beim nächsten Knoten
 * bekommt (Nova kommt gleich nach dem Fund der Ohrempfänger herein).
 */
export function portraetsatzJetzt(sprecher: string, imDialog: Variablen = {}): string | null {
  return portraetsatz(sprecher, { ...quelle(), ...imDialog });
}
