/**
 * Sperre von „Weiter“, solange die Bühne einer Dialogzeile noch arbeitet (useBuehne.ts): geführte
 * Wege (`#gehe`), Story-Fahrten (`#fahrzeug`) und das Warten auf die Szene nach einer Reise.
 *
 * Warum zählend (Vorbehalt des Verifizierers teil22, 22.12.2026): Vorher war es ein einzelner
 * Schalter, den jedes Ende auf „frei“ stellte. In Ironwood endete Mamas Weg vor der Ankunft des
 * Fernbusses, „Weiter“ war frei, der Bus fuhr noch, und das Ende seiner Ankunft gab später das
 * laufende Einsteigen frei. Jetzt ist erst frei, wenn alles fertig ist, und genau einmal.
 * Rolle im Gesamtbild: reine Zählung ohne React und Phaser. Beispiel: Weg und Ankunft beginnen →
 * gesperrt; Weg endet → weiter gesperrt; Ankunft endet → frei.
 */
export class Buehnensperre {
  private readonly offen = new Set<symbol>();

  /** `melde` bekommt jeden Wechsel: true gesperrt, false frei. */
  constructor(private readonly melde: (gesperrt: boolean) => void) {}

  /** Etwas beginnt, worauf die Zeile wartet. Ausgabe: das Ende dazu (mehrfach gerufen zählt einmal). */
  beginne(): () => void {
    const marke = Symbol("bühne");
    this.offen.add(marke);
    if (this.offen.size === 1) this.melde(true);
    return () => {
      if (this.offen.delete(marke) && this.offen.size === 0) this.melde(false);
    };
  }

  /**
   * Dialogende: Nichts hält das nächste Gespräch auf, auch nicht ein Weg, der nie endet, weil die
   * Szene mitten darin neu aufgebaut wurde. Spätere Enden der alten Wege bewirken nichts mehr.
   */
  leere(): void {
    if (this.offen.size === 0) return;
    this.offen.clear();
    this.melde(false);
  }
}
