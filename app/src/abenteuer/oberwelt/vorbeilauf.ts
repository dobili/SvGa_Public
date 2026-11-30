/**
 * Vorbeilauf in der Oberwelt (Regeln in regeln/vorbeilauf.ts, Befund des Autors, 28.11.2026):
 * Kommt der Held in die Nähe des Platzes einer Figur mit `auftritt.vorbei`, die noch unsichtbar
 * wartet, beginnt ihr Gespräch so, als spräche sie ihn an. Das `#gehe` ihrer ersten Erzählzeile
 * holt sie vom Wartefeld herein (auftrittsbild.ts, trittHervor).
 *
 * Rolle im Gesamtbild: aufgerufen im Takt von useAnsprechen.ts (dieselben Sperren: Ruhe nach dem
 * Kartenwechsel, freie Welt, kein Eingangsdialog, keine Erinnerung). Hier stehen nur die Wahl der
 * Stelle und das Auslösen, damit useAnsprechen.ts schlank bleibt.
 * Dazu (30.11.2026) Auslöser im Vorbeigehen (regeln/ortsvorbei.ts): Ein Ding mit `vorbei` in
 * orte.json (der Steg von Cedar Creek am Abend) öffnet sein Gespräch, sobald der Held in der Nähe ist.
 * Abhängigkeiten: regeln/vorbeilauf.ts, regeln/ortsvorbei.ts, regeln/dialogvariablen.ts,
 * auftrittsbild.ts (Marke „wartet“), weltdaten.ts.
 */
import type Phaser from "phaser";
import { variablenAusBesitz } from "../regeln/dialogvariablen";
import { ortsvorbeiHier, type Ortsstelle } from "../regeln/ortsvorbei";
import { nachVorbei, vorbeiHier, type Vorbeifeld, type Vorbeistelle } from "../regeln/vorbeilauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { AUFTRITT } from "./auftrittsbild";
import { objektposition, type Weltdaten } from "./weltdaten";

/**
 * Die Figuren der Karte mit Vorbeilauf, die noch warten (Sprite mit der Marke „wartet“), mit
 * ihrem Platz aus der Karte. Beispiel: Landstraße vor Cedar Creek → [Tessa auf 54,13, Radius 5].
 * Sonderfall: Hat die Karte die Figur nicht (Merker gesetzt, `wenn` falsch) → nicht dabei.
 */
export function wartendeVorbeistellen(
  welt: Weltdaten,
  szene: Pick<Phaser.Scene, "children">,
): Vorbeistelle[] {
  return welt.ort.figuren.flatMap((f) => {
    const angabe = f.auftritt?.vorbei;
    const name = f.kennung.slice(f.kennung.indexOf(".") + 1);
    const platz = angabe ? objektposition(welt.karte, name) : null;
    const wartet = szene.children.getByName(name)?.getData(AUFTRITT) === "wartet";
    return angabe && platz && wartet ? [{ name, platz, angabe }] : [];
  });
}

/** Was das Auslösen braucht: Stand schreiben und das Gespräch der Figur öffnen. */
export interface Vorbeizugang {
  readonly schreibe: (neu: Abenteuerstand) => void;
  readonly sprich: (name: string, vonDerFigur: boolean) => void;
}

/**
 * Löst den Vorbeilauf aus, wenn der Held in der Nähe einer wartenden Figur ist; true, wenn ja.
 * Eingaben: Stand, Welt, Szene, Feld des Helden, Zugang. Die Sperren prüft der Aufrufer.
 * Beispiel: Held auf 50,14 der Landstraße → Merker tessaLandstrasseGesehen, Tessas Gespräch beginnt.
 */
export function loeseVorbeilaufAus(
  stand: Abenteuerstand,
  lage: {
    readonly welt: Weltdaten;
    readonly szene: Pick<Phaser.Scene, "children">;
    readonly held: Vorbeifeld;
  },
  zugang: Vorbeizugang,
): boolean {
  const stelle = vorbeiHier(
    wartendeVorbeistellen(lage.welt, lage.szene),
    lage.held,
    stand.dialogvariablen,
  );
  if (!stelle) return false;
  zugang.schreibe(nachVorbei(stand, stelle.angabe.merker));
  zugang.sprich(stelle.name, true);
  return true;
}

/**
 * Die Auslöser dieser Karte mit `vorbei` (orte.json) und ihrem Feld auf der Karte.
 * Beispiel: Cedar Creek, Ortskern → [Steg auf 49,14, Radius 4]; in der Bibliothek → [].
 * Sonderfall: Ein Auslöser für eine andere Karte des Orts (`karte`) oder ohne Feld auf dieser Karte
 * zählt nicht.
 */
export function ortsstellen(welt: Weltdaten): Ortsstelle[] {
  return welt.ort.ausloeser.flatMap((a) => {
    const passt = a.vorbei && a.dialog && (!a.karte || a.karte === welt.kennung);
    const feld = passt ? objektposition(welt.karte, a.name) : null;
    return a.vorbei && feld ? [{ name: a.name, feld, angabe: a.vorbei }] : [];
  });
}

/**
 * Ein Takt der Auslöser im Vorbeigehen; true, wenn ein Gespräch beginnt. Die Sperren prüft der
 * Aufrufer (useAnsprechen.ts); `ausgeloest` hält er zwischen den Takten (einmal je Annäherung).
 * Beispiel: Nach dem Clubkampf geht der Held am Ufer auf den Steg zu → „cedar-creek-aussen.steg“.
 */
export function loeseOrtsvorbeiAus(
  stand: Abenteuerstand,
  lage: { readonly welt: Weltdaten; readonly held: Vorbeifeld },
  ausgeloest: { current: ReadonlySet<string> },
  oeffne: (name: string) => void,
): boolean {
  const stellen = ortsstellen(lage.welt);
  if (stellen.length === 0) return false;
  const bedingungen = { ...stand.dialogvariablen, ...variablenAusBesitz(stand) };
  const takt = ortsvorbeiHier(stellen, lage.held, bedingungen, ausgeloest.current);
  ausgeloest.current = takt.ausgeloest;
  if (!takt.stelle) return false;
  oeffne(takt.stelle.name);
  return true;
}
