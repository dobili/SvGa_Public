/**
 * Körper der Fahrzeuge: je Wagen ein unsichtbares Rechteck auf seinem Grundriss
 * (fahrzeuggrundriss.ts), das den Helden immer sperrt, ob das Fahrzeug fährt, hält oder wartet.
 *
 * Warum (Befund des Autors 21.12.2026, Foto 6, Bus in Desert Springs): Man kam bei manchen Autos und
 * Bussen aus manchen Richtungen durch das Fahrzeug. Ursachen: Der Körper war ein Streifen von einer
 * Kachel auf der Routenreihe (das Bild lag in der Spur versetzt und war breiter), in Kurven nur die
 * mittlere Kachel, und er schaltete ab, sobald er den Helden berührte oder das Fahrzeug auf ihn
 * wartete. Regel jetzt: Von keiner Richtung durch ein Fahrzeug.
 * - Der Körper bleibt an. Steckt der Held doch einmal darin (ein Story-Bus steht beim Betreten am
 *   Halt, Teleport), schiebt ihn `befreie` auf dem kürzesten Weg auf freie Zellen hinaus; Arcade
 *   trennt tief steckende Körper nicht selbst. Nur wenn kein Ausweg frei ist, schaltet der Körper
 *   ab, bis der Held draußen ist (nie einklemmen).
 * - Fahrende Fahrzeuge fahren nie in jemanden hinein: `trifft` sagt verkehr.ts, ob der nächste
 *   Schritt den Grundriss auf den Helden, eine Figur oder einen Begleiter schöbe; dann hält es an.
 * - Wartet ein Fahrzeug lange auf den Helden (er steht auf der Fahrbahn vor ihm), zählt `wartet`
 *   die Zeit; verkehrsschicht.ts blendet es nach WARTEN_HOECHSTENS aus (es biegt ab), statt
 *   durchzufahren oder den Helden zu schieben.
 * Abhängigkeiten: Phaser, fahrzeuggrundriss.ts.
 */
import Phaser from "phaser";
import {
  FIGURENSPIEL_PX,
  ausweg,
  eindringtiefe,
  kachelnUnter,
  ueberschneiden,
  type Rechteck,
} from "./fahrzeuggrundriss";

/** So lange (Sekunden) darf ein Fahrzeug auf den Helden warten, dann weicht es aus (blendet aus). */
export const WARTEN_HOECHSTENS = 6;

/** Datenfeld am Helden: Er ist eingestiegen und unsichtbar (fahrzeugregie.ts). */
export const EINGESTIEGEN = "eingestiegen";

/** Begehbarkeit in Zellen von 4 Pixeln (sperrkarte.ts, zelle). */
export interface Zellen {
  readonly zelle: (zx: number, zy: number) => boolean;
}

export class Fahrzeugkoerper {
  private readonly gruppe: Phaser.Physics.Arcade.StaticGroup;
  private readonly sperren = new Map<number, Phaser.GameObjects.Rectangle[]>();
  private readonly rechtecke = new Map<number, readonly Rechteck[]>();
  private readonly aus = new Set<number>();
  private readonly gewartet = new Map<number, number>();

  constructor(
    private readonly szene: Phaser.Scene,
    private readonly held: Phaser.Physics.Arcade.Sprite,
    private readonly zellen: Zellen | null,
  ) {
    this.gruppe = szene.physics.add.staticGroup();
    szene.physics.add.collider(held, this.gruppe);
  }

  /** Setzt die Körper eines Fahrzeugs auf seine Grundrisse (ein Rechteck je Wagen). */
  setze(id: number, grundrisse: readonly Rechteck[]): void {
    const liste = this.sperren.get(id) ?? [];
    while (liste.length < grundrisse.length) {
      const r = this.szene.add.rectangle(0, 0, 1, 1).setVisible(false);
      this.gruppe.add(r);
      liste.push(r);
    }
    while (liste.length > grundrisse.length) {
      const weg = liste.pop();
      if (weg) this.gruppe.remove(weg, true, true);
    }
    this.sperren.set(id, liste);
    this.rechtecke.set(id, grundrisse);
    grundrisse.forEach((g, i) => {
      const r = liste[i];
      if (!r) return;
      r.setPosition(g.x + g.breite / 2, g.y + g.hoehe / 2).setSize(g.breite, g.hoehe);
      const koerper = r.body as Phaser.Physics.Arcade.StaticBody;
      koerper.setSize(g.breite, g.hoehe).position.set(g.x, g.y);
      koerper.enable = !this.aus.has(id);
    });
  }

  /** Entfernt die Körper eines Fahrzeugs. */
  entferne(id: number): void {
    for (const r of this.sperren.get(id) ?? []) this.gruppe.remove(r, true, true);
    for (const liste of [this.sperren, this.rechtecke, this.gewartet]) liste.delete(id);
    this.aus.delete(id);
  }

  /** Alle Grundrisse jetzt (Probe, Tests). */
  alle(): readonly Rechteck[] {
    return [...this.rechtecke.values()].flat();
  }

  /** Kacheln unter allen Grundrissen (Statisten, Tiere, `#gehe` warten davor), mit `id` unter diesem. */
  kacheln(k: number, id?: number): Set<string> {
    const alle = id === undefined ? this.alle() : (this.rechtecke.get(id) ?? []);
    return new Set(alle.flatMap((r) => kachelnUnter(r, k)));
  }

  /** Steckt der Held jetzt in einem Fahrzeug (Probe fahrzeugprobe.spec.ts: muss nie sein)? */
  heldImFahrzeug(): boolean {
    const held = this.heldkoerper();
    return held !== null && this.alle().some((r) => ueberschneiden(held, r));
  }

  /** Sitzt der Held gerade in einem Fahrzeug? */
  get eingestiegen(): boolean {
    return this.held.getData(EINGESTIEGEN) === true;
  }

  /**
   * Rechteck des Körpers des Helden jetzt; null, solange er keinen hat (Szene im Aufbau) oder in einem
   * Fahrzeug sitzt: Beim Zug steht er nach dem Schritt durch die Tür im Wagen, und der Zug fuhr nicht
   * ab, weil er vor seinem eigenen Fahrgast hielt (Verifizierer 22.12.2026, Morgenzug).
   */
  heldkoerper(): Rechteck | null {
    if (this.eingestiegen) return null;
    const h = this.held.body;
    if (!(h instanceof Phaser.Physics.Arcade.Body)) return null;
    return { x: h.x, y: h.y, breite: h.width, hoehe: h.height };
  }

  /**
   * Steckt der Held in einem Fahrzeug, schiebt sie ihn auf dem kürzesten freien Weg hinaus; ohne
   * freien Ausweg schaltet sie die Körper dieses Fahrzeugs ab, bis er draußen ist.
   */
  befreie(): void {
    const held = this.heldkoerper();
    if (!held) return;
    for (const [id, liste] of this.rechtecke) {
      const drin = liste.some((r) => ueberschneiden(held, r));
      if (!drin) this.aus.delete(id);
    }
    const alle = this.alle();
    if (!alle.some((r) => ueberschneiden(held, r))) return;
    const frei = this.zellen?.zelle ?? (() => true);
    const weg = ausweg(held, alle, frei);
    if (weg) {
      const h = this.held.body as Phaser.Physics.Arcade.Body;
      h.reset(this.held.x + weg.dx, this.held.y + weg.dy);
      return;
    }
    for (const [id, liste] of this.rechtecke) {
      if (liste.some((r) => ueberschneiden(held, r))) this.aus.add(id);
    }
  }

  /**
   * Würden die Grundrisse den Helden oder einen der geschützten Körper treffen (Figuren,
   * Begleiter)? Wer schon darin steckt, zählt auch: Ein Fahrzeug zieht niemanden mit. Der Held
   * zählt bei jeder Berührung, die übrigen erst tiefer als FIGURENSPIEL_PX (Bordstein). `amHalt`:
   * Grundrisse am eigenen Halt, solange das Fahrzeug dorthin fährt (ohneGaesteAmHalt).
   */
  trifft(
    grundrisse: readonly Rechteck[],
    alleGeschuetzten: readonly Rechteck[],
    amHalt: readonly Rechteck[] = [],
  ): boolean {
    const held = this.heldkoerper();
    const geschuetzt = ohneGaesteAmHalt(alleGeschuetzten, amHalt);
    return grundrisse.some(
      (g) =>
        (held !== null && ueberschneiden(g, held)) ||
        geschuetzt.some((k) => eindringtiefe(g, k) > FIGURENSPIEL_PX),
    );
  }

  /** Wartezeit eines Fahrzeugs auf den Helden zählen (oder zurücksetzen); Ausgabe: Sekunden. */
  wartet(id: number, aufHelden: boolean, dt: number): number {
    const zeit = aufHelden ? (this.gewartet.get(id) ?? 0) + dt : 0;
    this.gewartet.set(id, zeit);
    return zeit;
  }
}

/**
 * Geschützte Körper ohne die, die am eigenen Halt des Fahrzeugs stehen (in seinem Grundriss dort,
 * tiefer als FIGURENSPIEL_PX): Wer an der Haltestelle wartet oder einsteigt, hält die Ankunft nicht
 * auf (Entscheidung des Hauptchats zu teil18 B, 21.12.2026). Nur bis zum Halt und nur für sie; wer
 * unterwegs im Weg steht, zählt weiter (Auflage des Verifizierers). Beispiel: Edna an der Haltestelle
 * Ironwood → fällt heraus; Juno zehn Felder vor dem Halt → bleibt.
 */
export function ohneGaesteAmHalt(
  geschuetzt: readonly Rechteck[],
  amHalt: readonly Rechteck[],
): Rechteck[] {
  return geschuetzt.filter((k) => !amHalt.some((g) => eindringtiefe(g, k) > FIGURENSPIEL_PX));
}
