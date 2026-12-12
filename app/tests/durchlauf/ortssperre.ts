/**
 * Ortssperre des Spieler-Durchlaufs (DURCHLAUF_NUR_ORT=desertSprings): Der Spieler sieht sich nur
 * in diesem Ort um und folgt nur Zielen, deren Karte dort liegt.
 *
 * Warum: Ab der Ankunft in Desert Springs zog die Hauptquest den Durchlauf nach 6 Minuten weiter
 * nach Summit City; der Ort blieb kaum gespielt, die Garage einmal gar nicht (Auftrag des
 * Hauptchats, 11.12.2026).
 * Abhängigkeiten: planer.ts, welt.ts.
 * Beispiel: new Ortsplaner(daten, false, "desertSprings").naechstes(stand) im Diner → ein Ziel in
 * Desert Springs (Rückweg dorthin), nie Summit City.
 */
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";
import { Planer, type Ziel } from "./planer";
import { findeKarte, type Spieldaten } from "./welt";

/** So viele Ziele außerhalb des Orts legt der Planer je Schritt zur Seite, bevor er aufgibt. */
const ZUR_SEITE_HOECHSTENS = 200;

/** Planer, der nur Ziele im Ort `ort` zurückgibt; die übrigen zählen als versucht. */
export class Ortsplaner extends Planer {
  constructor(
    private readonly spieldaten: Spieldaten,
    nurHauptquest: boolean,
    private readonly ort: string,
  ) {
    super(spieldaten, nurHauptquest);
  }

  /** Wie Planer.naechstes, aber nur Ziele im Ort; Sonderfall: nichts mehr im Ort → null. */
  override naechstes(stand: Abenteuerstand): Ziel | null {
    for (let i = 0; i < ZUR_SEITE_HOECHSTENS; i++) {
      const ziel = super.naechstes(stand);
      if (!ziel || findeKarte(this.spieldaten, ziel.karte)?.ort.kennung === this.ort) return ziel;
      this.merke(ziel);
    }
    return null;
  }
}
