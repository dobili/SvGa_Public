/**
 * Porträtsatz je Sprecher nach Spielvariable: dieselbe Person mit anderer Kleidung (Auftrag
 * 23.12.2026, Nova trägt ab dem Serverraum einen zu großen Pullover).
 *
 * Warum Daten: Welche Person wann anders aussieht, steht in inhalte/abenteuer/portraetsaetze.json
 * (Sprecher → Liste aus `wenn` und `satz`), nicht im Code. `satz` heißt wie ein Sprecher und
 * bestimmt die Bilder: „novaPullover“ → portraets/blatt/nova-pullover.png. Fehlen sie im Paket,
 * zeigt dialog/portraetsuche.ts den Satz des Sprechers wie bisher. Gespeichert wird nichts: Die Regel
 * liest nur Dialogvariablen, die es schon gibt; alte Spielstände passen von selbst.
 * Rolle im Gesamtbild: reine Regel für dialog/Portraet.tsx; modul/abenteuer.tsx verbindet den
 * Spielstand. Abhängigkeiten: regeln/bedingung.ts, portraetsaetze.json.
 */
import saetze from "../../../../inhalte/abenteuer/portraetsaetze.json";
import { erfuellt } from "./bedingung";

type Variablen = Readonly<Record<string, unknown>>;
/** Sprecher → seine Sätze; der letzte, dessen Bedingung gilt, zählt. */
export type Portraetsaetze = Readonly<
  Record<string, readonly { readonly wenn: string; readonly satz: string }[]>
>;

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
  const name = sprecher.replace(/-([a-z])/g, (_, b: string) => b.toUpperCase());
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
