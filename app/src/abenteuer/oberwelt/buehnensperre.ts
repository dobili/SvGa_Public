/**
 * Sperre von „Weiter“, solange die Bühne einer Dialogzeile noch arbeitet (useBuehne.ts): geführte
 * Wege (`#gehe`), Story-Fahrten (`#fahrzeug`) und das Warten auf die Szene nach einer Reise.
 *
 * Warum zählend (Vorbehalt des Verifizierers teil22, 22.12.2026): Vorher war es ein einzelner
 * Schalter, den jedes Ende auf „frei“ stellte. In Ironwood endete Mamas Weg vor der Ankunft des
 * Fernbusses, „Weiter“ war frei, der Bus fuhr noch, und das Ende seiner Ankunft gab später das
 * laufende Einsteigen frei. Jetzt ist erst frei, wenn alles fertig ist, und genau einmal.
 * Obergrenze (Fund N78, 25.12.2026): Ein Weg, der nie endet, hielt „Weiter“ für immer gesperrt, und
 * die Hauptquest stand still. Mit `hoechstensMs` gilt er danach als fertig; die Konsole meldet es.
 * Rolle im Gesamtbild: reine Zählung ohne React und Phaser. Beispiel: Weg und Ankunft beginnen →
 * gesperrt; Weg endet → weiter gesperrt; Ankunft endet → frei.
 */
/** So lange hält ein geführter Weg das Gespräch höchstens auf; der längste im Spiel braucht 12 s. */
export const WEG_HOECHSTENS_MS = 30_000;

export class Buehnensperre {
  private readonly offen = new Set<symbol>();

  /** `melde` bekommt jeden Wechsel: true gesperrt, false frei. */
  constructor(private readonly melde: (gesperrt: boolean) => void) {}

  /**
   * Etwas beginnt, worauf die Zeile wartet. Ausgabe: das Ende dazu (mehrfach gerufen zählt einmal).
   * `hoechstensMs`: Danach endet es von selbst (geführte Wege, WEG_HOECHSTENS_MS); ohne Angabe wartet
   * die Zeile, bis das Ende kommt.
   */
  beginne(hoechstensMs?: number): () => void {
    const marke = Symbol("bühne");
    this.offen.add(marke);
    if (this.offen.size === 1) this.melde(true);
    let frist: ReturnType<typeof setTimeout> | undefined;
    const ende = () => {
      clearTimeout(frist);
      if (this.offen.delete(marke) && this.offen.size === 0) this.melde(false);
    };
    if (hoechstensMs !== undefined) {
      frist = setTimeout(() => {
        if (this.offen.has(marke))
          console.warn("Bühne: Ein Weg endet nicht, das Gespräch geht weiter.");
        ende();
      }, hoechstensMs);
    }
    return ende;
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
