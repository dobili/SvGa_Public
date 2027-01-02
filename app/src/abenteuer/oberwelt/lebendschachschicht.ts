/**
 * Lebendschach in der Szene (Regeln in regeln/lebendschach.ts, Befund 14 des Autors, 14.12.2026):
 * Kinder in Westen stehen als Figuren auf dem Rasenbrett, gehen ihre Züge Feld für Feld mit der
 * Laufanimation und gehen vom Brett, wenn sie geschlagen werden.
 *
 * Seit den Bögen von S3 (lebendschachbilder.ts) hat jede Figur ihr eigenes Kind in Weste und
 * Papphaube, Geschlagene verschränken kurz die Arme, und der Held trägt Weste und Krone.
 * Rolle im Gesamtbild: Bühnenteil wie fahrzeugregie.ts; den Ablauf (Ansage, Warten auf den Helden,
 * Speicherstand) steuert useLebendschach.ts. Die Kinder der Karte (Statisten weissesKindN,
 * schwarzesKindN) ruhen so lange (belebungsschicht.ts, ruhe); ihre Bögen tragen die Figuren, bei
 * mehr Figuren als Kindern wiederholt. Die Figuren sperren nicht: Der Held geht durch sie hindurch
 * auf sein Zielfeld, wie Kinder auf einer Wiese Platz machen.
 * Ihre Füße stehen mitten im Feld (lebendschachstand.ts).
 * Abhängigkeiten: Phaser, figurbilder.ts, gefuehrterweg.ts, lebendschachstand.ts, regeln/lebendschach.ts.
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
import { abgangsseite } from "../regeln/lebendschachwarten";
import { erzeugeLaufanimationen, fussUrsprungY, laufname, standbild } from "./figurbilder";
import { standbildrahmen } from "./figurzustand";
import { blickZu } from "./gefuehrterweg";
import { brettfeld, feldmitte, fusspunkt, standpunkt, type Punkt } from "./lebendschachstand";
import { bogenname, geladenerStandbildindex } from "./standbildindex";

/** Gehzeit je Feld (ms), wie geführte Figuren (fuehrungsschicht.ts). */
const MS_JE_FELD = 260;
/** So weit neben dem Brett stehen Geschlagene (Felder). */
const RAND_ABSTAND = 2;
/** Standbild und Dauer des Protests eines Geschlagenen (ms). */
const PROTEST = "standing-and-protest";
const PROTEST_MS = 900;
/** Ausblenden der Geschlagenen am Rand (ms). */
const AUSBLENDEN_MS = 400;
/** Marke auf dem Zielfeld: helles Gold, halb durchsichtig. */
const MARKE_FARBE = 0xf2d16b;
const MARKE_DECKKRAFT = 0.45;
/** Rahmenstärke der Marke (Kartenpixel) und ihr ruhiges Pulsen (Deckkraft, ms). */
const MARKE_RAHMEN = 2;
const MARKE_PULS = 0.65;
const MARKE_PULS_MS = 600;
/** Rahmen des Felds, auf dem der Held steht: weiß, dünn. */
const STANDFELD = { farbe: 0xffffff, deckkraft: 0.7 } as const;
/** Die Überlagerung liegt knapp über dem Helden. */
const UEBER_TIEFE = 0.01;
/** Name der Sprites (Prüfungen im Browser, e2e). */
export const LEBENDSCHACH_PRAEFIX = "lebendschach:";

/** Bögen der Kinder je Farbe (Texturschlüssel). */
export interface Kinderbilder {
  readonly w: readonly string[];
  readonly b: readonly string[];
}

/** Figuren als Sprites auf dem Rasenbrett. */
export class Lebendschachschicht {
  private readonly sprites = new Map<number, Phaser.GameObjects.Sprite>();

  constructor(
    private readonly szene: Phaser.Scene,
    private readonly a: Auffuehrung,
    figuren: readonly Steinfigur[],
    ersatz: Kinderbilder,
    private readonly kachel: number,
    eigene: ReadonlyMap<number, string> = new Map(),
  ) {
    const zaehler = { w: 0, b: 0 };
    for (const f of figuren) {
      if (f.held) continue;
      const liste = ersatz[f.farbe];
      const kind = liste[zaehler[f.farbe]++ % Math.max(liste.length, 1)];
      const bogen = eigene.get(f.id) ?? kind;
      if (bogen) this.stelle(f, bogen);
    }
  }

  private stelle(f: Steinfigur, bogen: string): void {
    const p = standpunkt(feldAufKarte(this.a, f.quadrat), this.kachel);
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
    const von = brettfeld(s, this.kachel);
    const blick = blickZu(von, ziel);
    const anim = blick ? laufname(s.texture.key, blick) : "";
    // Das Platzhalterbild hat keine Laufbilder: Seine Animation ist leer, Phaser bräche daran ab.
    const bilder = this.szene.anims.exists(anim) ? this.szene.anims.get(anim)?.frames : undefined;
    if (bilder?.length) s.play(anim);
    const p = standpunkt(ziel, this.kachel);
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

  /** Geschlagen: kurz die Arme verschränkt (Standbild „standing-and-protest“ von S3), wenn es eins gibt. */
  private protestiere(s: Phaser.GameObjects.Sprite): Promise<void> {
    const index = geladenerStandbildindex()[bogenname(s.texture.key.replace(/^.*:/, ""))];
    const blick = s.getData("farbe") === "w" ? "oben" : "unten";
    const rahmen = standbildrahmen(index, PROTEST, blick);
    if (rahmen === null) return Promise.resolve();
    s.setFrame(rahmen);
    return new Promise((fertig) => this.szene.time.delayedCall(PROTEST_MS, fertig));
  }

  /** Ein Geschlagener geht zum nächsten Rand neben das Brett und blendet aus. */
  private async geheVomBrett(id: number): Promise<void> {
    const s = this.sprites.get(id);
    if (!s) return;
    const { x, y } = brettfeld(s, this.kachel);
    const rand =
      abgangsseite(this.a, x) === "links"
        ? Math.min(this.a.a1.x, this.a.h8.x) - RAND_ABSTAND
        : Math.max(this.a.a1.x, this.a.h8.x) + RAND_ABSTAND;
    const ziel = { x: rand, y };
    await this.protestiere(s);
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
   * Markiert das Zielfeld des Helden (nach einem falschen Feld oder langem Suchen, als Hilfe); null nimmt die Marke weg.
   * Beispiel: markiere("g5") → ein heller, ruhig pulsender Rahmen auf g5.
   */
  markiere(quadrat: string | null): void {
    if (this.marke) this.szene.tweens.killTweensOf(this.marke);
    this.marke?.destroy();
    this.marke = null;
    if (!quadrat) return;
    const p = feldmitte(feldAufKarte(this.a, quadrat), this.kachel);
    this.marke = this.szene.add.rectangle(
      p.x,
      p.y,
      this.kachel,
      this.kachel,
      MARKE_FARBE,
      MARKE_DECKKRAFT,
    );
    this.marke
      .setStrokeStyle(MARKE_RAHMEN, MARKE_FARBE)
      .setDepth(p.y - this.kachel)
      .setName(`${LEBENDSCHACH_PRAEFIX}marke`);
    this.szene.tweens.add({
      targets: this.marke,
      alpha: MARKE_PULS,
      duration: MARKE_PULS_MS,
      yoyo: true,
      repeat: -1,
    });
  }

  private standfeld: Phaser.GameObjects.Rectangle | null = null;

  /** Dünner Rahmen um das Feld unter dem Helden; null nimmt ihn weg (lebendschachgang.ts). */
  readonly zeigeStandfeld = (f: Kartenfeld | null): void => {
    if (!f) return void this.standfeld?.setVisible(false);
    const k = this.kachel;
    const p = feldmitte(f, k);
    this.standfeld ??= this.szene.add
      .rectangle(p.x, p.y, k - 1, k - 1)
      .setStrokeStyle(1, STANDFELD.farbe, STANDFELD.deckkraft);
    this.standfeld
      .setPosition(p.x, p.y)
      .setDepth(p.y - k)
      .setVisible(true);
  };

  /** Fußpunkte aller Kinder auf dem Brett in Kartenpixeln (Prüfhaken, lebendschachlauf.ts). */
  fuesse(): Punkt[] {
    return [...this.sprites.values()].map(fusspunkt);
  }

  /** Ist dieses Kind (Kennung) noch auf dem Brett? (Geschlagener Held: kein Sprite.) */
  hat(id: number): boolean {
    return this.sprites.has(id);
  }

  private ueber: { sprite: Phaser.GameObjects.Sprite; held: Phaser.GameObjects.Sprite } | null =
    null;

  /** Die Überlagerung folgt dem Helden: Bild, Spiegelung, Maßstab, Tiefe, Sichtbarkeit. */
  private readonly folge = (): void => {
    const u = this.ueber;
    if (!u) return;
    const { sprite: s, held: h } = u;
    s.setPosition(h.x, h.y).setScale(h.scaleX, h.scaleY).setFlipX(h.flipX);
    if (s.frame.name !== h.frame.name && s.texture.has(h.frame.name)) s.setFrame(h.frame.name);
    // Füße gleich weit vom unteren Rand (S3): Ursprung vom unteren Rand her umrechnen.
    s.setOrigin(h.originX, 1 - ((1 - h.originY) * h.frame.height) / s.frame.height);
    s.setDepth(h.depth + UEBER_TIEFE)
      .setVisible(h.visible)
      .setAlpha(h.alpha);
  };

  /**
   * Legt die Überlagerung (Weste und Krone, gleicher Rahmenaufbau wie der Heldenbogen, 4 Zeilen
   * höher) über den Helden, bis `entferne` sie abnimmt.
   */
  ueberlagere(held: Phaser.GameObjects.Sprite, schluessel: string): void {
    const sprite = this.szene.add.sprite(held.x, held.y, schluessel, held.frame.name);
    // Ohne Namen: Benannte Sprites zählen als Figur auf ihrem Feld (feldfrei.ts). Nach dem Neuladen wich
    // der Held deshalb vor der eigenen Krone auf das Nachbarfeld aus (24.12.2026).
    this.ueber = { sprite, held };
    this.folge();
    this.szene.events.on("postupdate", this.folge);
  }

  /** Räumt alle Figuren ab (Ende der Aufführung oder Kartenwechsel). */
  entferne(): void {
    this.szene.events.off("postupdate", this.folge);
    this.ueber?.sprite.destroy();
    this.ueber = null;
    for (const s of this.sprites.values()) s.destroy();
    this.sprites.clear();
    this.markiere(null);
    this.standfeld?.destroy();
    this.standfeld = null;
  }
}
