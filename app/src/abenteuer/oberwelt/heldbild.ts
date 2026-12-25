/**
 * Das Bild des Helden je Bild der Szene: zu Fuß Geh-, Renn- und Standbilder, auf dem Rad Tret- und
 * Standbilder auf dem Rad, dazwischen Auf- und Absteigen (Aufgabe des Autors, 9.12.2026).
 *
 * Warum eigene Datei: szene.ts lag an der Größengrenze; hier liegt alles, was entscheidet, welches
 * Bild der Held zeigt (vorher zeigeHeld und bildrichtung in szene.ts), dazu der kleine Ablauf des
 * Rads: Will der Spieler auf- oder absteigen (Radknopf, radfahrt.ts), spielt die Aufsteigeanimation
 * einmal (rückwärts beim Absteigen); so lange steht der Held (sperrt). Beim Aufbau einer Karte
 * sitzt er ohne Animation auf dem Rad, wenn er draußen fahren soll (Kartenwechsel: drinnen zu Fuß,
 * draußen wieder auf dem Rad, wenn er vorher fuhr).
 * Sitzt oder liegt der Held (stellschicht.ts), zeigt diese Datei nichts; vor dem Hinsetzen geht er
 * zu Fuß (zuFuss), weil Sitz- und Liegebilder im Gehbogen liegen.
 * Abhängigkeiten: Phaser, figurbilder.ts, radbild.ts, radfahrt.ts, stellschicht.ts.
 */
import type Phaser from "phaser";
import { blickZu, istSchraege, type Achtrichtung } from "./achtrichtung";
import { BILD_JE_RICHTUNG, laufname, rennname, standbild, stelleAufKachel } from "./figurbilder";
import type { Steuereingabe } from "./heldsteuerung";
import { erzeugeRadanimationen, spieleAufsteigen, zeigeAufRad, zeigeZuFuss } from "./radbild";
import type { Radbild } from "./radbogen";
import { richteRadlichtEin } from "./radlicht";
import { radbildzeit, radImGespraech, setzeRadVerfuegbar, sollFahren } from "./radfahrt";
import { heldRuht } from "./stellschicht";
import type { Richtung } from "./szene";

/** Wie der Held gerade läuft: rennt er (großer Ausschlag), Tempofaktor dieses Bildes. */
export interface Heldgang {
  readonly rennt: boolean;
  readonly faktor: number;
}

export class Heldbild {
  /** Sitzt der Held auf dem Rad (auch während des Absteigens bis zu dessen Ende)? */
  private aufRad: boolean;
  /** Laufendes Auf- oder Absteigen: Restzeit und Ziel, sonst null. */
  private wechsel: { rest: number; ziel: boolean } | null = null;

  /**
   * Eingaben: Szene, Held, Schlüssel seines Gehbogens (null: Platzhalterbild ohne Bogen), sein
   * Radbogen (null: kein Rad auf dieser Karte, etwa drinnen) und die Kachelgröße.
   */
  constructor(
    private readonly szene: Phaser.Scene,
    private readonly held: Phaser.Physics.Arcade.Sprite,
    private readonly fuss: string | null,
    private readonly rad: Radbild | null,
    private readonly kachel: number,
  ) {
    if (fuss && rad) {
      erzeugeRadanimationen(szene, fuss, rad);
      richteRadlichtEin(szene, held, rad.figur); // nachts (radlicht.ts)
    }
    setzeRadVerfuegbar(this.radDa()); // Radknopf nur draußen mit Rad (Radknopf.tsx)
    this.aufRad = sollFahren();
  }

  /** Gibt es auf dieser Karte ein Rad für den Helden (Bogen geladen)? */
  radDa(): boolean {
    return (
      this.fuss !== null && this.rad !== null && this.szene.textures.exists(`${this.fuss}:rad`)
    );
  }

  /** Fährt der Held gerade (auf dem Rad, nicht im Auf- oder Absteigen)? Für Tempo und Begleiter. */
  faehrt(): boolean {
    return this.aufRad && this.wechsel === null;
  }

  /** Steigt der Held gerade auf oder ab? Dann bleibt er stehen. */
  sperrt(): boolean {
    return this.wechsel !== null;
  }

  /** Im Gespräch: sofort vom Rad, ohne Animation. */
  private steigeSofortAb(blick: Richtung): void {
    this.aufRad = false;
    this.zuFuss(blick);
  }

  /** Vor dem Hinsetzen oder Hinlegen (`#stelle`): sofort zu Fuß, ohne Animation. */
  zuFuss(blick: Richtung): void {
    this.wechsel = null;
    if (this.fuss) zeigeZuFuss(this.held, this.fuss, standbild(blick), this.richteAus);
  }

  /**
   * Ein Bild weiter: Auf- oder Absteigen beginnen oder beenden. `delta` in Millisekunden.
   * Sonderfall: Sitzt oder liegt der Held, wartet ein Wunsch, bis er steht.
   */
  schritt(delta: number, blick: Richtung): void {
    if (this.wechsel) {
      this.wechsel.rest -= delta;
      if (this.wechsel.rest <= 0) {
        this.aufRad = this.wechsel.ziel;
        this.wechsel = null;
      }
      return;
    }
    const soll = this.radDa() && sollFahren();
    if (soll === this.aufRad || heldRuht(this.held) || !this.fuss || !this.rad) return;
    // Im Gespräch sofort zu Fuß, ohne Animation (radfahrt.ts, radImGespraech).
    if (!soll && radImGespraech()) return this.steigeSofortAb(blick);
    const lage = { blick, ab: !soll };
    const dauer = spieleAufsteigen(this.held, this.fuss, this.rad, lage, this.richteAus);
    if (dauer > 0) this.wechsel = { rest: dauer, ziel: soll };
    else this.aufRad = soll;
  }

  /** Ursprung und Körper nach einem Texturwechsel (Füße und Reifen auf derselben Linie). */
  private readonly richteAus = (s: Phaser.GameObjects.Sprite): void => {
    stelleAufKachel(s as Phaser.Physics.Arcade.Sprite, this.kachel);
  };

  /**
   * Zeigt das Bild zu Zug (null: steht) und Blick. Auf dem Rad Tretbilder mit Zeitmaß nach dem
   * Tempo; zu Fuß Lauf- oder Rennanimation (schräg, wenn der Bogen Schrägen hat), sonst Standbild.
   */
  zeige(zug: Steuereingabe | null, blick: Richtung, gang: Heldgang): void {
    const held = this.held;
    if (heldRuht(held) || this.wechsel) return; // sitzend, liegend, beim Auf- und Absteigen
    if (!this.fuss) {
      if (zug) held.setFrame(BILD_JE_RICHTUNG[zug.blick]);
      return;
    }
    if (this.aufRad && this.rad) {
      const zeige = { richtung: zug?.richtung ?? null, blick, zeitmass: radbildzeit(gang.faktor) };
      if (zeigeAufRad(held, this.fuss, this.rad, zeige, this.richteAus)) return;
    }
    zeigeZuFuss(held, this.fuss, standbild(blick), this.richteAus);
    const bildname = gang.rennt ? rennname : laufname; // ohne Rennreihe: Gehbilder schneller
    if (zug) held.anims.play(bildname(this.fuss, this.bildrichtung(zug, bildname)), true);
    else if (held.anims.isPlaying) held.anims.stop();
    if (!zug) held.setFrame(standbild(blick));
  }

  /** Richtung der Laufbilder: die Schräge, wenn es ihre Animation gibt, sonst eine Hauptrichtung. */
  private bildrichtung(zug: Steuereingabe, name: typeof laufname): Achtrichtung {
    const { richtung, blick } = zug;
    if (!istSchraege(richtung) || !this.fuss) return richtung;
    if (this.szene.anims.exists(name(this.fuss, richtung))) return richtung;
    return blickZu(richtung, blick);
  }
}
