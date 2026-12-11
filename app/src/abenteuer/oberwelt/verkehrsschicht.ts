/**
 * Verkehrsschicht (Wunsch des Autors, 11.12.2026): zeichnet die Fahrzeuge der Routen einer Karte
 * (verkehr.ts) in Phaser, sperrt mit ihrem Körper den Helden und sagt ihnen, wer im Weg steht.
 *
 * Rolle im Gesamtbild: szene.ts legt die Schicht in create() an und ruft `aktualisiere` je Bild.
 * Die Regeln (Takt, Halten, Anfahren, Verschwinden außer Sicht) stehen in verkehr.ts; hier nur
 * Bild, Körper und Belegung. Bilder: bis die Fahrzeugbögen da sind (Absprache mit S3) das Möbelbild
 * gleichen Namens, wenn die Karte es geladen hat (moebel.ts), sonst ein Platzhalterrechteck.
 * Abhängigkeiten: Phaser, verkehr.ts, verkehrsroute.ts, heldkoerper.ts, moebel.ts (Typ).
 * Beispiel: Desert Springs, Hauptstraße: alle ein bis zwei Minuten ein Pickup von links bis zum
 * Bahnhof; steht der Held auf der Fahrbahn, hält es ein bis zwei Felder vor ihm und fährt an, wenn er geht.
 * Sonderfälle: Steht ein Fahrzeug schon auf dem Helden (er lief seitlich hinein), schaltet sein
 * Körper ab, bis beide frei sind: Der Held wird nie eingeklemmt.
 */
import Phaser from "phaser";
import type { Feld } from "./belebung";
import { fusskachel } from "./heldkoerper";
import { geglaettet } from "./verkehrsbogen";
import type { Moebel } from "./moebel";
import {
  bildnummer,
  fahrzeuglaenge,
  gleislage,
  himmelVon,
  KUPPLUNG_PX,
  ladeFahrzeugbilder,
  teileVon,
  VORGABEBILDER,
  wagenlaenge,
  type Fahrzeugbild,
  type Gleislage,
} from "./fahrzeugbogen";
import {
  FAHRZEUGLAENGE,
  fahreAb,
  lageVon,
  neuerVerkehr,
  schrittVerkehr,
  setzeEin,
  type Belegt,
  type Fahrzeug,
  type Sicht,
  type Verkehr,
} from "./verkehr";
import {
  gegenspur,
  laenge,
  lageBei,
  liesRouten,
  streckeZu,
  type Lage,
  type Route,
} from "./verkehrsroute";

/** Platzhalter: Textur und Farbe, bis ein Bild da ist. */
const PLATZHALTER = "verkehr:platzhalter";
const PLATZHALTER_FARBE = 0x8a3b2e;
/** Längster Rechenschritt (Sekunden), damit ein Ruckler kein Fahrzeug durch den Helden springt. */
const LAENGSTER_SCHRITT = 0.1;
const MS_JE_S = 1000;

/**
 * Lage eines Wagens auf der Straße: Räder genau auf der Unterkante seiner Spurreihe, nie tiefer.
 * Warum (Hauptchat 11.12.2026, Foto Diner): 4 px tiefer, damit der Körper mittig wirkt, ragten
 * die Räder in die Reihe daneben, und das Auto stand auf Held und Begleitung. Die Seitenansicht
 * (etwa 26 px) ist höher als eine Spur (16 px); dass das Dach über die Mittellinie reicht, ist
 * die Draufsicht von schräg oben, wie bei Figuren.
 */
function strassenlage(b: Fahrzeugbild, l: Lage, k: number): Gleislage {
  const unten = b.angabe.unten[himmelVon(l.richtung)] ?? b.angabe.zelle;
  const fuss = (l.y + 1) * k;
  return { x: (l.x + 0.5) * k, y: fuss - (unten - b.angabe.mitte[1]), tiefe: fuss };
}

/** Die nächste der vier Hauptrichtungen zu einem Winkel (Züge, Gleisstücke nur waagrecht/senkrecht). */
function gleisrichtung(winkel: number): Lage["richtung"] {
  const viertel = ((Math.round(winkel / (Math.PI / 2)) % 4) + 4) % 4;
  return (["rechts", "unten", "links", "oben"] as const)[viertel] ?? "rechts";
}

/** Deckkraft an einer Stelle der Route: über ein Feld am Anfang ein-, am Ende ausblenden. */
const randblende = (r: Route, strecke: number): number =>
  Phaser.Math.Clamp(Math.min(strecke, laenge(r) - strecke), 0, 1);

/** Texturschlüssel eines Fahrzeugbogens. */
const bogenschluessel = (teil: string) => `fahrzeug:${teil}`;

/** Ein Fahrzeug im Bild: ein Bild je Wagen (Auto: eins), dazu der Körper, der den Helden sperrt. */
interface Darstellung {
  readonly bilder: Phaser.GameObjects.Image[];
  readonly sperre: Phaser.GameObjects.Rectangle;
}

/**
 * Alle Routen der Karte mit ihren Gegenspuren (Gegenverkehr, `gegen`); Routen ohne `bilder`
 * bekommen die Vorgabebilder ihrer Art (fahrzeugbogen.ts); Ecken mit Halbmesser werden Bögen
 * (verkehrsbogen.ts).
 */
export function routenMitGegenverkehr(karte: object): Route[] {
  return liesRouten(karte)
    .map((r) => (r.bilder.length ? r : { ...r, bilder: VORGABEBILDER[r.art] ?? [] }))
    .flatMap((r) => (r.gegen > 0 ? [r, gegenspur(r)] : [r]))
    .map(geglaettet);
}

/** Proben setzen `window.__verkehrSofort = true`: kein Warten auf den ersten Takt. */
const verkehrSofort = () => (globalThis as { __verkehrSofort?: unknown }).__verkehrSofort === true;
/** Fährt das Fahrzeug nach rechts (auch schräg)? */
const nachRechts = (l: Lage) => l.richtung.toLowerCase().includes("rechts");
/**
 * Blick des Katalogbildes (moebel.json `blick`: links, rechts, oben, unten). Ohne Angabe „links“:
 * So sind die Autos im Katalog gezeichnet (rvAutoBlau, Foto 11.12.2026: Rücklichter rechts).
 */
const bildblick = (m: Moebel | undefined): string => {
  const angabe: { readonly blick?: unknown } = m?.angabe ?? {};
  return typeof angabe.blick === "string" ? angabe.blick : "links";
};
/** Fährt es senkrecht (oben oder unten)? */
const senkrecht = (l: Lage) => l.richtung === "oben" || l.richtung === "unten";

export class Verkehrsschicht {
  private readonly verkehr: Verkehr;
  private readonly darstellungen = new Map<number, Darstellung>();
  private readonly gruppe: Phaser.Physics.Arcade.StaticGroup;
  /** Bögen der Fahrzeuge (S3); bis sie geladen sind, fährt nichts. */
  private boegen: Readonly<Record<string, Fahrzeugbild>> = {};
  private bereit = false;
  private uhr = 0;

  constructor(
    private readonly szene: Phaser.Scene,
    karte: object,
    private readonly moebel: readonly Moebel[],
    private readonly kachel: number,
    private readonly held: Phaser.Physics.Arcade.Sprite,
  ) {
    this.verkehr = neuerVerkehr(routenMitGegenverkehr(karte), Math.random, (b) => this.laenge(b));
    this.gruppe = szene.physics.add.staticGroup();
    szene.physics.add.collider(held, this.gruppe);
    if (!szene.textures.exists(PLATZHALTER)) this.erzeugePlatzhalter();
    if (!this.leer) void this.ladeBoegen();
    // Fotos und Proben (verkehrsfoto.spec.ts): das erste Fahrzeug je Route kommt sofort.
    if (!verkehrSofort()) return;
    for (const r of this.verkehr.routen) this.verkehr.bisNaechstes.set(r.name, 0);
    (globalThis as { __verkehrsschicht?: Verkehrsschicht }).__verkehrsschicht = this; // Probe liest
  }

  /** Hat die Karte Verkehr? Ohne Routen rechnet die Schicht nichts. */
  get leer(): boolean {
    return this.verkehr.routen.length === 0;
  }

  /** Die Fahrzeuge jetzt (Tests, Durchlauf). */
  fahrzeuge(): readonly Fahrzeug[] {
    return this.verkehr.fahrzeuge;
  }

  /** Ein Bild weiter; belegt sind Held, Figuren, Begleiter und was die Belebung meldet (tierweg.ts). */
  aktualisiere(deltaMs: number, held: Feld, belebung?: Belegt): void {
    if (this.leer || !this.bereit) return;
    this.uhr += deltaMs / MS_JE_S;
    const belegt = verkehrsbelegung(this.szene, held, this.kachel, belebung ?? null);
    const dt = Math.min(deltaMs / MS_JE_S, LAENGSTER_SCHRITT);
    for (const f of schrittVerkehr(this.verkehr, dt, this.sicht(), belegt)) this.entferne(f);
    for (const f of this.verkehr.fahrzeuge) this.zeige(f);
  }

  /** Proben (verkehrsfoto.spec.ts): Auf jeder Route kommt das nächste Fahrzeug sofort. */
  sofort(): void {
    for (const r of this.verkehr.routen) this.verkehr.bisNaechstes.set(r.name, 0);
  }

  /** Bilder der Fahrzeuge (Probe verkehrsfoto.spec.ts): Lage, Tiefe, Sichtbarkeit, Textur. */
  bildlagen(): readonly object[] {
    return [...this.darstellungen.values()]
      .map(({ bilder: [b = null] }) => b)
      .flatMap((b) =>
        b
          ? [
              {
                x: b.x,
                y: b.y,
                tiefe: b.depth,
                sichtbar: b.visible,
                alpha: b.alpha,
                textur: b.texture.key,
                rahmen: b.frame.name,
                breite: b.displayWidth,
              },
            ]
          : [],
      );
  }

  /** Story-Fahrt `ankunft`: ein Fahrzeug der Route fährt bis zu ihrem Halt und bleibt dort stehen. */
  ankunft(routenname: string): boolean {
    const r = this.verkehr.routen.find((x) => x.name === routenname);
    if (!r) return false;
    const halt = r.halt ? streckeZu(r, r.halt) : null;
    return setzeEin(this.verkehr, r, () => false, halt) !== null;
  }

  /** Story-Fahrt `abfahrt`: das gehaltene Fahrzeug der Route fährt weiter bis zum Ende. */
  abfahrt(routenname: string): boolean {
    const f = this.verkehr.fahrzeuge.find((x) => x.route.name === routenname && x.haltBei !== null);
    if (f) fahreAb(f);
    return f !== undefined;
  }

  /**
   * Lädt die Bögen aller Bilder der Routen aus dem Paket und dann in Phaser; danach fährt der
   * Verkehr. Ohne Bögen (ohne gekaufte Grafik) fahren Katalogbilder oder Platzhalter.
   */
  private async ladeBoegen(): Promise<void> {
    try {
      this.boegen = await ladeFahrzeugbilder(this.verkehr.routen.flatMap((r) => r.bilder));
    } catch (fehler) {
      console.warn("Fahrzeugbögen nicht geladen", fehler);
    }
    const lader = this.szene.load;
    const neu = Object.entries(this.boegen).filter(
      ([t]) => !this.szene.textures.exists(bogenschluessel(t)),
    );
    for (const [teil, b] of neu) {
      const groesse = { frameWidth: b.angabe.zelle, frameHeight: b.angabe.zelle };
      lader.spritesheet(bogenschluessel(teil), b.adresse, groesse);
    }
    if (neu.length === 0) {
      this.bereit = true;
      return;
    }
    lader.once(Phaser.Loader.Events.COMPLETE, () => (this.bereit = true));
    lader.start();
  }

  /** Länge eines Fahrzeugs in Feldern: aus dem Bogen, sonst Katalogbild (Breite oder Höhe). */
  private laenge(bild: string): number {
    const ausBogen = fahrzeuglaenge(bild, this.boegen, this.kachel);
    if (ausBogen !== null) return ausBogen;
    const m = this.moebel.find((x) => x.name === bild);
    if (!m) return FAHRZEUGLAENGE;
    const seitlich = bildblick(m) !== "oben" && bildblick(m) !== "unten";
    return Math.max(1, (seitlich ? m.angabe.breite : m.angabe.hoehe) / this.kachel);
  }

  /** Kameraausschnitt in Feldern. */
  private sicht(): Sicht {
    const w = this.szene.cameras.main.worldView;
    const k = this.kachel;
    return { links: w.x / k, oben: w.y / k, rechts: w.right / k, unten: w.bottom / k };
  }

  private zeige(f: Fahrzeug): void {
    const d = this.darstellungen.get(f.id) ?? this.neueDarstellung(f);
    const l = lageVon(f);
    const k = this.kachel;
    const mitte = { x: (l.x + 0.5) * k, y: (l.y + 0.5) * k };
    if (this.mitBoegen(f.bild)) this.zeigeBoegen(f, d);
    else this.zeigeKatalogbild(f, d.bilder[0], l, randblende(f.route, f.strecke));
    const lang = f.laenge * k;
    const [breite, hoehe] = senkrecht(l) ? [k, lang] : [lang, k];
    d.sperre.setPosition(mitte.x, mitte.y).setSize(breite, hoehe);
    const koerper = d.sperre.body as Phaser.Physics.Arcade.StaticBody;
    koerper.setSize(breite, hoehe).position.set(mitte.x - breite / 2, mitte.y - hoehe / 2);
    koerper.enable = !this.ueberlapptHeld(koerper);
  }

  /** Haben alle Wagen des Fahrzeugs einen Bogen? */
  private mitBoegen(bild: string): boolean {
    return teileVon(bild).every((t) => this.boegen[t] !== undefined);
  }

  /**
   * Wagen für Wagen von vorn nach hinten auf der Route (Züge biegen so sauber um die Ecke): Spalte
   * nach der eigenen Richtung, Fahrbild nach der Zeit, Unterkante des Wagens auf der Unterkante
   * des Felds (Tiefe danach), Züge mit `gleismitte` auf der Gleismitte (fahrzeugbogen.ts). Jeder Wagen blendet für sich
   * am Routenende aus und am Anfang ein (ein Zug fährt Wagen für Wagen in den Bahnhof).
   */
  private zeigeBoegen(f: Fahrzeug, d: Darstellung): void {
    const k = this.kachel;
    let vorn = f.strecke + f.laenge / 2;
    const zug = f.route.art === "zug";
    teileVon(f.bild).forEach((teil, i) => {
      const b = this.boegen[teil];
      const bild = d.bilder[i];
      if (!b || !bild) return;
      const lang = wagenlaenge(b.angabe) / k;
      const strecke = vorn - lang / 2;
      const echt = lageBei(f.route, strecke);
      // Züge zeigen nur die vier Gleisrichtungen: Schräge Gleisstücke gibt es nicht, im Bogen
      // wechselt der Wagen einmal von O auf N statt schräg über dem Sand zu schweben.
      const l = zug ? { ...echt, richtung: gleisrichtung(echt.winkel) } : echt;
      vorn -= lang + KUPPLUNG_PX / k;
      const lage = (zug && gleislage(b.angabe, l, k)) || strassenlage(b, l, k);
      bild.setFrame(bildnummer(b.angabe, l.richtung, this.uhr));
      bild.setPosition(lage.x, lage.y).setDepth(lage.tiefe);
      bild.setAlpha(randblende(f.route, strecke));
    });
  }

  /** Bis zu den Bögen: Katalogbild (gespiegelt nach Blick) oder Platzhalter, auf der Fußlinie. */
  private zeigeKatalogbild(
    f: Fahrzeug,
    bild: Phaser.GameObjects.Image | undefined,
    l: Lage,
    alpha: number,
  ): void {
    if (!bild) return;
    const fuss = (l.y + 1) * this.kachel;
    bild
      .setPosition((l.x + 0.5) * this.kachel, fuss)
      .setDepth(fuss)
      .setAlpha(alpha);
    const blick = bildblick(this.moebel.find((x) => x.name === f.bild));
    const gespiegelt = blick === "links" ? nachRechts(l) : blick === "rechts" && !nachRechts(l);
    bild.setFlipX(gespiegelt && !senkrecht(l));
    if (bild.texture.key === PLATZHALTER) bild.setAngle(senkrecht(l) ? 90 : 0);
  }

  /** Liegt der Körper schon auf dem Helden? Dann sperrt er nicht (nie einklemmen). */
  private ueberlapptHeld(koerper: Phaser.Physics.Arcade.StaticBody): boolean {
    const h = this.held.body as Phaser.Physics.Arcade.Body;
    return (
      h.right > koerper.x &&
      h.x < koerper.x + koerper.width &&
      h.bottom > koerper.y &&
      h.y < koerper.y + koerper.height
    );
  }

  private neueDarstellung(f: Fahrzeug): Darstellung {
    const sperre = this.szene.add.rectangle(0, 0, this.kachel, this.kachel).setVisible(false);
    this.gruppe.add(sperre);
    const bilder = this.mitBoegen(f.bild)
      ? teileVon(f.bild).map((t) => this.szene.add.image(0, 0, bogenschluessel(t), 0))
      : [this.katalogbild(f)];
    const d = { bilder, sperre };
    this.darstellungen.set(f.id, d);
    return d;
  }

  private katalogbild(f: Fahrzeug): Phaser.GameObjects.Image {
    const m = this.moebel.find((x) => x.name === f.bild);
    const mitBild = m !== undefined && this.szene.textures.exists(m.schluessel);
    const bild = mitBild
      ? this.szene.add.image(0, 0, m.schluessel, m.rahmen ? m.name : undefined)
      : this.szene.add.image(0, 0, PLATZHALTER);
    bild.setOrigin(0.5, 1);
    // Bögen sind feiner als das Spielraster (feinbild.ts): auf das Katalogmaß bringen.
    if (mitBild) bild.setDisplaySize(m.angabe.breite, m.angabe.hoehe);
    return bild;
  }

  private entferne(f: Fahrzeug): void {
    const d = this.darstellungen.get(f.id);
    if (!d) return;
    this.gruppe.remove(d.sperre, true, true);
    for (const bild of d.bilder) bild.destroy();
    this.darstellungen.delete(f.id);
  }

  private erzeugePlatzhalter(): void {
    const k = this.kachel;
    const g = this.szene.make.graphics({}, false);
    g.fillStyle(PLATZHALTER_FARBE).fillRect(0, 0, FAHRZEUGLAENGE * k, k);
    g.generateTexture(PLATZHALTER, FAHRZEUGLAENGE * k, k);
    g.destroy();
  }
}

/**
 * Belegte Felder für den Verkehr: der Held, alle benannten Figuren (auch Begleiter `gefolge:…`)
 * und was die Belebung meldet (Statisten, Tiere am Boden; tierweg.ts). Eingabe: Szene, Feld des
 * Helden, Belegung der Belebung. Ausgabe: Abfrage je Feld.
 */
export function verkehrsbelegung(
  szene: Phaser.Scene,
  held: Feld,
  kachel: number,
  belebung: Belegt | null,
): Belegt {
  const felder = new Set([`${Math.round(held.x)},${Math.round(held.y)}`]);
  for (const kind of szene.children.list) {
    if (!(kind instanceof Phaser.Physics.Arcade.Sprite) || !kind.name || !kind.visible) continue;
    const f = fusskachel(kind, kachel);
    felder.add(`${f.x},${f.y}`);
  }
  return (x, y) => felder.has(`${x},${y}`) || belebung?.(x, y) === true;
}
