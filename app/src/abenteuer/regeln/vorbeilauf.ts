/**
 * Vorbeilauf (Befund des Autors, 28.11.2026): Eine Figur, deren Dialog ihr eigenes Kommen erzählt
 * („Eine Frau läuft vorbei“, „kommt dir am Fluss entgegen“), steht vorher nicht auf der Karte. Sie
 * wartet unsichtbar außerhalb des Bildes; kommt der Held in die Nähe ihres Platzes, beginnt ihr
 * Gespräch wie beim Ansprechen durch die Figur (Dialogvariable `angesprochen`), und das `#gehe` der
 * ersten Erzählzeile lässt sie hereinlaufen. Danach läuft sie weiter (`#gehe:…>nebenbei` in einen
 * Übergang) und steht auf dieser Karte nicht mehr.
 *
 * Warum: Tessa, die Joggerin, stand auf der Landstraße herum; sprach man sie an, sprang sie weg
 * (`#stelle:tessa>62,13`) und lief dann von oben rechts ins Bild. „Nie erst dastehen und dann
 * wegbeamen.“
 *
 * Daten: orte.json, Figur, `auftritt.vorbei`:
 * `{ "von": "66,13", "radius": 5, "merker": "tessaLandstrasseGesehen" }`. `von`: Feld, auf dem sie
 * wartet (außerhalb des Bildes, wenn der Held am Platz ankommt); `radius`: Luftlinie in Feldern
 * um ihren Platz (das Objekt der Karte); `merker`: Dialogvariable, die die Hülle beim Auslösen setzt.
 * Ist der Merker gesetzt, steht die Figur auf dieser Karte nicht mehr (wennMitVorbei); das löst
 * keinen Neuaufbau aus, weil nur `wenn` dafür zählt (oberwelt/useDialogende.ts).
 * Rolle im Gesamtbild: reine Regeln für oberwelt/vorbeilauf.ts, oberwelt/weltdaten.ts und
 * regeln/auftritt.ts; die Gesamtsimulation hält sie ein (gesamtsimulation.cjs, fasseAn), die Daten
 * prüft pipeline/abenteuer/auftritt_vorbei.py.
 * Abhängigkeiten: regeln/ansprechen.ts (Variable `angesprochen`), schnittstelle (Typen).
 */
import { ANGESPROCHEN } from "./ansprechen";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Die Angabe `auftritt.vorbei` einer Figur in orte.json. */
export interface Vorbeiangabe {
  /** Feld „x,y“, auf dem die Figur unsichtbar wartet. */
  readonly von: string;
  /** Luftlinie in Feldern um ihren Platz, in der der Vorbeilauf auslöst. */
  readonly radius: number;
  /** Dialogvariable, die beim Auslösen wahr wird. */
  readonly merker: string;
}

/** Was diese Regeln von einer Figur aus orte.json lesen. */
export interface Vorbeifigur {
  readonly wenn?: string;
  readonly auftritt?: { readonly vorbei?: Vorbeiangabe };
}

/**
 * Die Bedingung, unter der die Figur auf der Karte steht: `wenn` und, mit Vorbeilauf, „nicht
 * Merker“. Beispiel: wenn „nadelCedarCreek == 0“, Merker tessaLandstrasseGesehen →
 * „(nadelCedarCreek == 0) und nicht tessaLandstrasseGesehen“; ohne Vorbeilauf → `wenn`.
 */
export function wennMitVorbei(figur: Vorbeifigur | undefined): string | undefined {
  const merker = figur?.auftritt?.vorbei?.merker;
  if (!merker) return figur?.wenn;
  return figur.wenn ? `(${figur.wenn}) und nicht ${merker}` : `nicht ${merker}`;
}

/** Ein Feld in Kachelkoordinaten. */
export interface Vorbeifeld {
  readonly x: number;
  readonly y: number;
}

/** Eine wartende Figur mit Vorbeilauf auf der Karte: Name, Platz (Kartenobjekt), Angabe. */
export interface Vorbeistelle {
  readonly name: string;
  readonly platz: Vorbeifeld;
  readonly angabe: Vorbeiangabe;
}

/** Liest „66,13“ als Feld, sonst null. Beispiel: „66,13“ → { x: 66, y: 13 }; „tor“ → null. */
export function vorbeiStart(von: string): Vorbeifeld | null {
  const treffer = /^(\d+),(\d+)$/.exec(von.trim());
  return treffer ? { x: Number(treffer[1]), y: Number(treffer[2]) } : null;
}

/**
 * Die Stelle, deren Vorbeilauf jetzt auslöst, oder null: Held im Radius um den Platz, Merker
 * noch nicht gesetzt; bei mehreren die nächste.
 * Beispiel: Tessa auf 54,13 mit Radius 5, Held auf 50,14 → Tessa; auf 47,14 → null.
 */
export function vorbeiHier(
  stellen: readonly Vorbeistelle[],
  held: Vorbeifeld,
  variablen: Readonly<Record<string, unknown>>,
): Vorbeistelle | null {
  const quadrat = (s: Vorbeistelle) => (s.platz.x - held.x) ** 2 + (s.platz.y - held.y) ** 2;
  const nah = stellen
    .filter((s) => variablen[s.angabe.merker] !== true)
    .filter((s) => quadrat(s) <= s.angabe.radius ** 2);
  return [...nah].sort((a, b) => quadrat(a) - quadrat(b))[0] ?? null;
}

/**
 * Der Stand beim Auslösen: Merker gesetzt (einmal, auch wenn der Spieler das Gespräch abbricht)
 * und `angesprochen` wahr (die Figur spricht den Helden an, nicht umgekehrt).
 */
export function nachVorbei(stand: Abenteuerstand, merker: string): Abenteuerstand {
  return {
    ...stand,
    dialogvariablen: { ...stand.dialogvariablen, [merker]: true, [ANGESPROCHEN]: true },
  };
}
