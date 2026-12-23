/**
 * Musikwechsel ohne Überlagerung (Wunsch des Autors, 10.12.2026): Das alte Stück wird bis null
 * leiser, erst danach wird das neue langsam lauter. Gilt für jeden Wechsel der Musik: Ort, Partie,
 * Kampf und Ende.
 *
 * Rolle im Gesamtbild: Der Tonspieler (ton/tonspieler.ts) und die Musikspuren (ton/musikspuren.ts,
 * ton/spurenspieler.ts) fragen hier, wie lange ein Stück ausblendet und ab wann das nächste
 * einblenden darf. Die Blende merkt sich, wann alles Alte verklungen ist; so ist auch bei schnellen
 * Wechseln hintereinander nie mehr als ein Stück laut: Ein Wechsel mitten in der Blende lässt das
 * gerade einblendende Stück von seinem jetzigen Pegel aus verklingen, und das neueste wartet, bis
 * auch dieses still ist.
 * Abhängigkeiten: keine (Zeiten in Sekunden des Tonerzeugers).
 */

/** Ausblenden des alten Stücks bis null (Sekunden). */
export const MUSIK_AUS_S = 1.2;
/** Einblenden des neuen Stücks danach (Sekunden). */
export const MUSIK_EIN_S = 1.5;
/**
 * Vom Kampfthema zurück zur Karte geht es schneller, weiter ohne Überlagerung (Befund des Autors,
 * 23.12.2026: Nach einer Partie kam die Musik nicht gleich wieder). Sekunden aus und ein.
 */
export const RUECKKEHR_AUS_S = 0.5;
export const RUECKKEHR_EIN_S = 0.7;
/** Unter diesem Pegel gilt ein Stück als still (exponentielle Rampen dürfen nicht bis 0). */
export const MUSIK_STILL = 0.0001;

/** Wann ein Stück leiser und lauter wird, als Punkte der Lautstärkekurve. */
export interface Blendepunkte {
  /** Ab hier steigt das Stück vom stillen Pegel (Start der Quelle). */
  readonly ab: number;
  /** Hier ist es voll laut. */
  readonly voll: number;
}

export class Musikblende {
  /** Bis wann das zuletzt ausgeblendete Stück noch klingt (Zeit des Tonerzeugers). */
  private stillAb = 0;

  /**
   * Ein Stück blendet aus. Eingaben: jetzt, sein Pegel jetzt (1 voll, darunter mitten in einer
   * Blende), gewünschte Dauer bei vollem Pegel. Ausgabe: Dauer bis zur Stille in Sekunden; ein
   * fast stilles Stück (noch nicht eingeblendet) ist sofort still.
   * Beispiel: voll, 1,2 s → 1,2; halb eingeblendet → 0,6; noch still → 0.
   */
  ausblenden(jetzt: number, pegel: number, dauer = MUSIK_AUS_S): number {
    const anteil = pegel <= MUSIK_STILL ? 0 : Math.min(1, Math.max(0, pegel));
    const bis = jetzt + dauer * anteil;
    this.stillAb = Math.max(this.stillAb, bis);
    return bis - jetzt;
  }

  /**
   * Wann das neue Stück einblendet: sobald alles Alte still ist, nie vor jetzt.
   * Eingabe `dauer`: Sekunden bis voll.
   * Beispiel: Wechsel bei 10 s mit vollem alten Stück → ab 11,2 s, voll bei 12,7 s.
   */
  einblenden(jetzt: number, dauer = MUSIK_EIN_S): Blendepunkte {
    const ab = Math.max(jetzt, this.stillAb);
    return { ab, voll: ab + dauer };
  }
}

/**
 * Hält einen Regler auf seinem Pegel jetzt und verwirft alles, was für später geplant war.
 * Warum: Ein Stück, das beim nächsten Wechsel noch auf sein Einblenden wartet, behielte sonst
 * seine geplante Rampe und würde danach doch laut (Test „schneller Wechsel“, 10.12.2026).
 */
export function halteJetzt(gain: AudioParam, jetzt: number): void {
  const pegel = Math.max(gain.value, MUSIK_STILL);
  gain.cancelScheduledValues(jetzt);
  gain.setValueAtTime(pegel, jetzt);
}

/** Ein Punkt der geplanten Lautstärke: ab `zeit` der Wert, mit `rampe` exponentiell dorthin. */
export interface Kurvenpunkt {
  readonly zeit: number;
  readonly wert: number;
  readonly rampe: boolean;
}

/**
 * Die Lautstärke einer Kurve zur Zeit t, wie Web Audio sie aus `setValueAtTime` und
 * `exponentialRampToValueAtTime` rechnet (für Tests und den Tonmesser).
 * Beispiel: [(0, still), Rampe (1,5, 1)] → bei 0,75 s etwa 0,01, bei 1,5 s 1.
 */
export function pegelZur(kurve: readonly Kurvenpunkt[], t: number): number {
  let wert = 1;
  let zeit = Number.NEGATIVE_INFINITY;
  for (const p of [...kurve].sort((a, b) => a.zeit - b.zeit)) {
    if (p.zeit <= t) {
      wert = p.wert;
      zeit = p.zeit;
      continue;
    }
    if (!p.rampe || zeit === Number.NEGATIVE_INFINITY) return wert;
    const anteil = (t - zeit) / (p.zeit - zeit);
    return wert * (p.wert / wert) ** anteil;
  }
  return wert;
}
