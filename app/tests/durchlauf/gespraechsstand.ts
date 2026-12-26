/**
 * Der Spielstand vor einem Gespräch der Gesamtsimulation, für Gesprächslauf und Partienlauf: Der Held
 * steht neben der Figur oder dem Ding, und das Gespräch beginnt beim Laden von selbst.
 *
 * Abhängigkeiten: gespraechslauf.ts (startNeben), simstand.ts, welt.ts.
 * Beispiel: standVor(daten, ordner, "0114", { knoten: "maple-falls-clubraum.coach", … }).
 */
import { join } from "node:path";
import { startNeben } from "./gespraechslauf";
import { standAus } from "./simstand";
import { kartenwissen, type Spieldaten } from "./welt";

/** Wo und womit das Gespräch beginnt. */
export interface Einstieg {
  readonly knoten: string;
  readonly karte: string;
  readonly besucht: readonly string[];
}

/** Hinweise und Erklärungen, die ein Spieler längst weggetippt hat; offen hielten sie den Dialog an. */
const HINWEISE_GESEHEN = {
  hinweisSteuerkreuz: true,
  hinweisAktion: true,
  hinweisMenue: true,
  hinweisTagebuch: true,
  muenzenErklaert: true,
  staerkeErklaert: true,
  spruchErklaert: true,
};

/** Der Spielstand `name` aus dem Ordner vor dem Gespräch; das Gespräch steht als offen darin und beginnt beim Laden. */
export function standVor(daten: Spieldaten, ordner: string, name: string, g: Einstieg) {
  const geladen = standAus(daten, join(ordner, `${name}.json`));
  const stand = {
    ...geladen,
    dialogvariablen: { ...geladen.dialogvariablen, ...HINWEISE_GESEHEN },
  };
  const neben = startNeben(kartenwissen(daten, g.karte, stand), [g.knoten, ...g.besucht]);
  const position = neben ? { ...stand.position, ...neben } : stand.position;
  // Ein Eingangsdialog beginnt beim Betreten von selbst; als offenes Gespräch käme er zweimal.
  const vonSelbst = daten.orte.some((o) =>
    o.karten.some(
      (k) =>
        k.kennung === g.karte &&
        (k as { eingang?: { dialog?: string } }).eingang?.dialog === g.knoten,
    ),
  );
  return { ...stand, position, ...(vonSelbst ? {} : { rueckmeldungOffen: g.knoten }) };
}
