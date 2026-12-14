/**
 * Lebendschach in der Szene (Regeln in regeln/lebendschach.ts, Befund 14 des Autors, 14.12.2026):
 * Kinder in Westen stehen als Figuren auf dem Rasenbrett, gehen ihre Züge Feld für Feld mit der
 * Laufanimation und gehen vom Brett, wenn sie geschlagen werden.
 *
 * Rolle im Gesamtbild: Bühnenteil wie fahrzeugregie.ts; den Ablauf (Ansage, Warten auf den Helden,
 * Speicherstand) steuert useLebendschach.ts. Die Kinder der Karte (Statisten weissesKindN,
 * schwarzesKindN) ruhen so lange (belebungsschicht.ts, ruhe); ihre Bögen tragen die Figuren, bei
 * mehr Figuren als Kindern wiederholt. Die Figuren sperren nicht: Der Held geht durch sie hindurch
 * auf sein Zielfeld, wie Kinder auf einer Wiese Platz machen.
 * Abhängigkeiten: Phaser, figurbilder.ts, gefuehrterweg.ts, regeln/lebendschach.ts.
 * Beispiel: Halbzug „Nxc4“ → das Kind auf c4 geht nach links vom Brett, dann geht der schwarze
 * Springer von a5 nach c4.
 */
import Phaser from "phaser";
import {
  feldAufKarte,
  type Auffuehrung,
  type Halbzug,
  type Kartenfeld,
  type Steinfigur,
} from "../regeln/lebendschach";
import { erzeugeLaufanimationen, fussUrsprungY, laufname, standbild } from "./figurbilder";
import { blickZu } from "./gefuehrterweg";

/** Gehzeit je Feld (ms), wie geführte Figuren (fuehrungsschicht.ts). */
const MS_JE_FELD = 260;
/** So weit neben dem Brett stehen Geschlagene (Felder). */
const RAND_ABSTAND = 2;
/** Ausblenden der Geschlagenen am Rand (ms). */
const AUSBLENDEN_MS = 400;
/** Marke auf dem Zielfeld: helles Gold, halb durchsichtig. */
const MARKE_FARBE = 0xf2d16b;
const MARKE_DECKKRAFT = 0.35;
/** Name der Sprites (Prüfungen im Browser, e2e). */
export const LEBENDSCHACH_PRAEFIX = "lebendschach:";

/** Bögen der Kinder je Farbe (Texturschlüssel). */
export interface Kinderbilder {
  readonly w: readonly string[];
  readonly b: readonly string[];
}

/** Punkt der Kachelmitte in der Welt. */
const punkt = (f: Kartenfeld, k: number) => ({ x: (f.x + 0.5) * k, y: (f.y + 0.5) * k });

/** Figuren als Sprites auf dem Rasenbrett. */
export class Lebendschachschicht {
  private readonly sprites = new Map<number, Phaser.GameObjects.Sprite>();

  constructor(
    private readonly szene: Phaser.Scene,
    private readonly a: Auffuehrung,
    figuren: readonly Steinfigur[],
    bilder: Kinderbilder,
    private readonly kachel: number,
  ) {
    const zaehler = { w: 0, b: 0 };
    for (const f of figuren) {
      if (f.held) continue;
      const liste = bilder[f.farbe];
      const bogen = liste[zaehler[f.farbe]++ % Math.max(liste.length, 1)];
      if (bogen) this.stelle(f, bogen);
    }
  }

  private stelle(f: Steinfigur, bogen: string): void {
    const p = punkt(feldAufKarte(this.a, f.quadrat), this.kachel);
    const blick = f.farbe === "w" ? "oben" : "unten";
    const sprite = this.szene.add.sprite(p.x, p.y, bogen, standbild(blick));
    erzeugeLaufanimationen(this.szene, bogen);
    sprite.setOrigin(0.5, fussUrsprungY(sprite, this.kachel)).setDepth(p.y);
    sprite.setName(`${LEBENDSCHACH_PRAEFIX}${f.quadrat}`).setData("farbe", f.farbe);
    this.sprites.set(f.id, sprite);
  }

  /** Geht ein Kind auf ein Feld der Karte; am Ende schaut es zur Mitte des Bretts. */
  private gehe(id: number, ziel: Kartenfeld): Promise<void> {
    const s = this.sprites.get(id);
    if (!s) return Promise.resolve();
    const von = { x: Math.floor(s.x / this.kachel), y: Math.floor(s.y / this.kachel) };
    const blick = blickZu(von, ziel);
    const anim = blick ? laufname(s.texture.key, blick) : "";
    if (anim && this.szene.anims.exists(anim)) s.play(anim);
    const p = punkt(ziel, this.kachel);
    const felder = Math.max(Math.abs(ziel.x - von.x), Math.abs(ziel.y - von.y));
    return new Promise((fertig) => {
      this.szene.tweens.add({
        targets: s,
        x: p.x,
        y: p.y,
        duration: Math.max(felder, 1) * MS_JE_FELD,
        onUpdate: () => s.setDepth(s.y),
        onComplete: () => {
          s.stop().setFrame(standbild(s.getData("farbe") === "w" ? "oben" : "unten"));
          fertig();
        },
      });
    });
  }

  /** Ein Geschlagener geht zum nächsten Rand neben das Brett und blendet aus. */
  private async geheVomBrett(id: number): Promise<void> {
    const s = this.sprites.get(id);
    if (!s) return;
    const x = Math.floor(s.x / this.kachel);
    const links = Math.min(this.a.a1.x, this.a.h8.x) - RAND_ABSTAND;
    const rechts = Math.max(this.a.a1.x, this.a.h8.x) + RAND_ABSTAND;
    const ziel = { x: x - links < rechts - x ? links : rechts, y: Math.floor(s.y / this.kachel) };
    await this.gehe(id, ziel);
    await new Promise((fertig) =>
      this.szene.tweens.add({ targets: s, alpha: 0, duration: AUSBLENDEN_MS, onComplete: fertig }),
    );
    s.destroy();
    this.sprites.delete(id);
  }

  /**
   * Ein Halbzug: erst geht der Geschlagene, dann zieht die Figur (beim Zug des Helden nur der
   * Rest: Geschlagener und Turm der Rochade, der Held steht schon). Ausgabe, wenn alle stehen.
   */
  async ziehe(z: Halbzug): Promise<void> {
    if (z.geschlagen !== null) await this.geheVomBrett(z.geschlagen);
    const wege: Promise<void>[] = [];
    if (!z.heldZieht) wege.push(this.gehe(z.figur, feldAufKarte(this.a, z.nach)));
    if (z.turm) wege.push(this.gehe(z.turm.figur, feldAufKarte(this.a, z.turm.nach)));
    await Promise.all(wege);
  }

  private marke: Phaser.GameObjects.Rectangle | null = null;

  /**
   * Markiert das Zielfeld des Helden (nach einem falschen Feld, als Hilfe); null nimmt die Marke weg.
   * Beispiel: markiere("g5") → ein heller Rahmen auf g5.
   */
  markiere(quadrat: string | null): void {
    this.marke?.destroy();
    this.marke = null;
    if (!quadrat) return;
    const p = punkt(feldAufKarte(this.a, quadrat), this.kachel);
    this.marke = this.szene.add.rectangle(
      p.x,
      p.y,
      this.kachel,
      this.kachel,
      MARKE_FARBE,
      MARKE_DECKKRAFT,
    );
    this.marke
      .setStrokeStyle(1, MARKE_FARBE)
      .setDepth(p.y - this.kachel)
      .setName(`${LEBENDSCHACH_PRAEFIX}marke`);
  }

  /** Ist dieses Kind (Kennung) noch auf dem Brett? (Geschlagener Held: kein Sprite.) */
  hat(id: number): boolean {
    return this.sprites.has(id);
  }

  /** Räumt alle Figuren ab (Ende der Aufführung oder Kartenwechsel). */
  entferne(): void {
    for (const s of this.sprites.values()) s.destroy();
    this.sprites.clear();
    this.markiere(null);
  }
}
