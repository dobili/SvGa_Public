/**
 * Die Belebung in der Phaser-Szene: Statisten und Tiere zeichnen, bewegen und sperren.
 *
 * Rolle im Gesamtbild: Teil von oberwelt/szene.ts, ausgelagert, damit die Szene klein bleibt. Die
 * Logik steht in belebung.ts, tiere.ts und belebungsbewegung.ts. Leistung (Auftrag Runde 7: 30
 * Statisten und 15 Tiere flüssig auf dem Handy): Tiere haben keinen Physikkörper, Statisten nur
 * ein unsichtbares Rechteck, das an- und ausgeschaltet wird; bewegt wird nur, was in der Nähe des
 * Bildausschnitts steht.
 * Abhängigkeiten: Phaser, figurbilder.ts, figurensitz.ts, sitzplatz.ts, stehtiefe.ts.
 */
import { legeHin, sitzlageMitZustand, type Aufstellungslagen } from "./figurenaufstellung";
import { statistenpunkt, statistentiefe } from "./stehtiefe";
import { haltungAus, standbildrahmen } from "./figurzustand";
import { bogenname, geladenerStandbildindex } from "./standbildindex";
import { setzeSitzend } from "./figurensitz";
import { erzeugeTieranimationen, gangname } from "./schwimmbilder";
import { sitzlageAuf, sitzsperre, type Sitzlage } from "./sitzplatz";
import { legeSitzausschnitt } from "./vordergrund";
import { sperreAus, Tierweg } from "./tierweg";
import { inDerEnge } from "./heldkoerper";
import { scharplaetze, type Freiabfrage } from "./scharwahl";
import Phaser from "phaser";
import { passtZurStunde, statistenbild, type Belebung, type Feld } from "./belebung";
import {
  haeltAuf,
  neueBewegung,
  schritt,
  sperreAn,
  steht,
  tempoJetzt,
  type Bewegung,
  type Umgebung,
} from "./belebungsbewegung";
import { erzeugeLaufanimationen, fussUrsprungY, ladeFigurbogen, standbild } from "./figurbilder";
import {
  gangfaktor,
  mitSchwimmbildern,
  scharGroesse,
  schwimmUrsprungY,
  standbasis,
  streueTierbild,
  tierAnsicht,
  tierartVon,
  TIERBILDER,
  type Tierbild,
} from "./tiere";

/**
 * Messhilfe für die Tierfotos (tests/durchlauf/tierfoto.spec.ts): Setzt ein Test
 * `window.__belebungStill = true`, bleiben Statisten und Tiere auf ihrem Startfeld stehen, damit
 * scheue und fliegende Tiere auf dem Foto sind. Im Spiel nie gesetzt.
 */
function belebungStill(): boolean {
  return (globalThis as { __belebungStill?: unknown }).__belebungStill === true;
}

/**
 * Messhilfe für Größenvergleiche (tierfoto.spec.ts, Liste aus pixellab_tierfotos.py): Ein Test
 * setzt `window.__tierMassstab = { hund: 0.37 }`, dann zeichnet die App diese Art so groß (statt
 * tierarten.json). Im Spiel nie gesetzt.
 */
function massstabFuer(art: string, vorgabe: number): number {
  const wert = (globalThis as { __tierMassstab?: Record<string, unknown> }).__tierMassstab?.[art];
  return typeof wert === "number" ? wert : vorgabe;
}

/** Bilder der Belebung im Paket: Pfad („figuren/statist-07.png“, „tiere/taube.png“) → Adresse. */
export type Belebungsbilder = Readonly<Record<string, string>>;

/** Ein gezeichneter Statist oder ein Tier. */
/** Ruhende Tiere blicken zur Seite: Ihr Vordergrund ist der Teil unter der Sitzfläche. */
const TIERBLICK = "links";

interface Darsteller {
  /** Eintrag der Karte; in einer Schar mit verschobenem Laufweg. */
  readonly v: Belebung;
  readonly b: Bewegung;
  readonly sprite: Phaser.GameObjects.Sprite;
  /** Schlüssel des Bogens im Spielformat; null beim Platzhalter (ein Bild, keine Laufbilder). */
  readonly bogen: string | null;
  /** Unsichtbare Sperrfläche eines Statisten (nur im Stehen an). */
  readonly sperre: Phaser.GameObjects.Rectangle | null;
  /** Verschiebung des Bildes einer Sitzenden aufs Möbel (figurensitz.ts), für ihre Sperrfläche. */
  readonly versatz?: { readonly dx: number; readonly dy: number };
  /** Feste Zeichentiefe einer Sitzenden auf ihrem Möbel (sitzplatz.ts); sonst die Fußlinie. */
  readonly tiefe?: number;
  /** Maße und Reihen des Tierbogens (tiere.ts); fehlt bei Statisten. */
  readonly tier?: Tierbild;
}

/** Im Sichtbereich plus so viele Kacheln ringsum wird bewegt. */
const RAND = 3;
/** Fliegende Vögel liegen über allem auf dem Boden. */
const FLUGTIEFE = 100000;
/** Ein Schritt höchstens so lang (Sekunden), damit ein Ruckler niemanden durch Wände trägt. */
const LAENGSTER_SCHRITT = 0.1;
const MS_JE_S = 1000;

/** Texturschlüssel und Paketpfade der Bögen („statist:figuren/statist-07.png“, „tier:taube“). */
const statistenbogen = (pfad: string): string => `statist:${pfad}`;
const tierbogen = (art: string): string => `tier:${art}`;
const tierpfad = (art: string): string => `tiere/${art}.png`;

/** Lädt die Bögen der Belebung (in preload der Szene). */
export function ladeBelebungsbilder(
  szene: Phaser.Scene,
  eintraege: readonly Belebung[],
  bilder: Belebungsbilder,
): void {
  for (const v of eintraege) {
    if (v.typ === "statist") {
      const pfad = statistenbild(v);
      const adresse = bilder[pfad];
      // Auch schon geladene Bögen: der Texturspeicher überspringt sie (texturanbindung.ts).
      if (adresse) ladeFigurbogen(szene, statistenbogen(pfad), adresse);
      continue;
    }
    const art = tierartVon(v.name, v.bild);
    const adresse = art ? bilder[tierpfad(art)] : undefined;
    const masse = art ? TIERBILDER[art] : undefined;
    if (!art || !adresse || !masse) continue;
    szene.load.spritesheet(tierbogen(art), adresse, {
      frameWidth: masse.breite,
      frameHeight: masse.hoehe,
    });
  }
}

/** Ereignis des Spiels: die Namen der aufgestellten Statisten (nach der Stunde der Spieluhr). */
export const BELEBUNG_EREIGNIS = "belebung";

export class Belebungsschicht {
  private readonly darsteller: Darsteller[] = [];
  private ruhende: ReadonlySet<string> = new Set(); // Lebendschach: unsichtbar, ohne Sperre
  readonly tierweg = new Tierweg(() => this.darsteller); // Tiere im Weg, Verscheuchen (tierweg.ts)

  /**
   * Stellt alle Statisten (zur Stunde passend) und Tiere auf. `platzhalter` ist der Schlüssel des
   * Bildes für Statisten ohne eigenen Bogen; Tiere ohne Bogen werden nicht gezeichnet. `sitze`
   * (sitzplatz.ts, sitzmoebelAus) sind die Sitzmöbel der Karte: Sitzende rücken auf ihr Möbel.
   * `frei` (sperrkarte.ts) sagt, welche Kacheln Tiere einer Schar betreten dürfen (scharwahl.ts).
   */
  constructor(
    private readonly szene: Phaser.Scene,
    eintraege: readonly Belebung[],
    private readonly kachel: number,
    stunde: number,
    platzhalter: string,
    private readonly lagen: Aufstellungslagen = { sitze: [], tiefen: [] }, // Sitze, Möbeltiefen
    private readonly frei?: Freiabfrage,
  ) {
    const aufgestellt: string[] = [];
    for (const v of eintraege) {
      if (!passtZurStunde(v.wann, stunde)) continue;
      if (v.typ === "statist") this.stelleStatistAuf(v, platzhalter);
      else this.stelleTierAuf(v);
      if (v.typ === "statist") aufgestellt.push(v.name);
    }
    // Wer zur Stunde der Spieluhr da ist (für Prüfungen, useWeltladen.ts schreibt es an die Welt).
    szene.game.events.emit(BELEBUNG_EREIGNIS, aufgestellt);
  }

  private stelleStatistAuf(v: Belebung, platzhalter: string): void {
    const bogen = statistenbogen(statistenbild(v));
    const eigen = this.szene.textures.exists(bogen);
    const sprite = this.szene.add.sprite(0, 0, eigen ? bogen : platzhalter, 0);
    if (eigen) {
      erzeugeLaufanimationen(this.szene, bogen);
      sprite.setOrigin(0.5, fussUrsprungY(sprite, this.kachel));
    }
    const sitz = v.sitzt ? sitzlageAuf(this.lagen.sitze, v.feld, this.kachel, v.sitzt) : null;
    // Zustand an dieser Stelle (Editor 1.9): Stuhl oder Boden statt der Regel aus dem Sitzmöbel.
    const amBoden = haltungAus(v.haltung, v.sitzt, null).amBoden;
    const lage = sitzlageMitZustand(sitz, amBoden);
    const versatz = eigen && v.sitzt ? setzeSitzend(sprite, v.sitzt, lage) : null;
    if (eigen && v.haltung === "liegt") legeHin(sprite, true, this.kachel);
    const sperre = this.neueSperre(versatz?.dx, versatz?.dy);
    this.fuegeHinzu(v, sprite, eigen ? bogen : null, sperre, {
      ...(sitz ? { tiefe: sitz.tiefe } : {}),
      ...(versatz ? { versatz } : {}),
    });
  }

  /**
   * Unsichtbare Fläche, an der der Held anstößt (Statist oder Tier): der Fußstreifen wie beim
   * Helden (heldkoerper.ts, FUSSFLAECHE, seit 30.11.2026 abends statt der ganzen Kachel). Eine
   * Sitzende, deren Bild um dx, dy aufs Sitzmöbel gerückt ist, sperrt bis zu ihren Füßen im Bild
   * (sitzplatz.ts, sitzsperre); der Punkt der Fläche bleibt die Mitte der Fußkachel.
   */
  private neueSperre(dx = 0, dy = 0): Phaser.GameObjects.Rectangle {
    const f = sitzsperre(dx, dy);
    const sperre = this.szene.add.rectangle(0, 0, f.breite, f.hoehe).setVisible(false);
    sperre.setOrigin(-f.x / f.breite, -f.y / f.hoehe);
    this.szene.physics.add.existing(sperre, true);
    return sperre;
  }

  private stelleTierAuf(v: Belebung): void {
    const art = tierartVon(v.name, v.bild);
    if (!art || !this.szene.textures.exists(tierbogen(art))) return;
    const bogen = tierbogen(art);
    const tier = TIERBILDER[art];
    if (!tier) return;
    const eigenesWasser = mitSchwimmbildern(tier, v.verhalten);
    erzeugeTieranimationen(this.szene, bogen, tier, eigenesWasser); // Lauf, Wasser, Flug
    // Große Tiere (Ziege, Kuh) brauchen in der Schar mehr als eine Kachel Abstand; jedes Tier steht
    // auf einem freien Platz diesseits des Zauns (scharwahl.ts, Befund des Autors 29.11.2026).
    const weite = Math.ceil((tier.breite * massstabFuer(art, tier.massstab)) / this.kachel);
    for (const [i, platz] of scharplaetze(v, scharGroesse(v.name), weite, this.frei).entries()) {
      const sprite = this.szene.add.sprite(
        0,
        0,
        bogen,
        standbasis(tier, v.verhalten) + standbild("unten"),
      );
      if (eigenesWasser) sprite.setOrigin(0.5, schwimmUrsprungY(tier));
      else {
        // Schwimmer ohne eigene Schwimmbilder liegen im Wasser: unten abgeschnitten (Regel 10.55).
        const ansicht = tierAnsicht(
          tier.hoehe,
          this.kachel,
          v.verhalten === "schwimmen",
          tier.fuss,
        );
        if (ansicht.sichtbar < sprite.height) sprite.setCrop(0, 0, sprite.width, ansicht.sichtbar);
        sprite.setOrigin(0.5, ansicht.ursprungY);
      }
      sprite.setScale(massstabFuer(art, tier.massstab));
      streueTierbild(sprite, v.name, i, v.verhalten === "schwimmen"); // locker, kein Raster
      // Das erste Tier einer Schar hält den Helden auf (belebungsbewegung.ts, haeltAuf); die
      // übrigen stehen locker darum und bleiben durchlässig, damit eine Schar keinen Weg zustellt.
      const sperre = i === 0 && haeltAuf(v) ? this.neueSperre() : null;
      const ruht = i === 0 ? this.ruheplatz(v) : null;
      // Schwimmer bleiben auf ihrem Weg im Wasser (tiere.ts, scharplatz).
      this.fuegeHinzu(platz, sprite, bogen, sperre, {
        tier,
        ...(ruht ? { tiefe: ruht.tiefe } : {}),
      });
    }
  }

  /**
   * Ein Tier, das auf einem Sitzmöbel sitzt oder schläft (Katze auf dem Sessel): liegt knapp über dem
   * Möbel, und dessen vorderer Teil liegt über ihm (vordergrund.ts, Auftrag des Haupt-Chats,
   * 23.11.2026). Ausgabe: die Lage auf dem Möbel, sonst null.
   */
  private ruheplatz(v: Belebung): Sitzlage | null {
    if (v.verhalten !== "sitzen" && v.verhalten !== "schlafen") return null;
    const lage = sitzlageAuf(this.lagen.sitze, v.feld, this.kachel);
    if (lage) legeSitzausschnitt(this.szene, lage, TIERBLICK);
    return lage;
  }

  private fuegeHinzu(
    v: Belebung,
    sprite: Phaser.GameObjects.Sprite,
    bogen: string | null,
    sperre: Phaser.GameObjects.Rectangle | null,
    extra: {
      readonly tiefe?: number;
      readonly versatz?: { readonly dx: number; readonly dy: number };
      readonly tier?: Tierbild;
    } = {},
  ): void {
    const { tiefe, versatz, tier } = extra;
    const b = neueBewegung(v.feld, v.blick);
    const d: Darsteller = {
      v,
      b,
      sprite,
      bogen,
      sperre,
      ...(tiefe === undefined ? {} : { tiefe }),
      ...(tier ? { tier } : {}),
      ...(versatz ? { versatz } : {}),
    };
    this.darsteller.push(d);
    this.zeige(d);
  }

  /** Die Sperrflächen der Statisten, für den Zusammenstoß mit dem Helden. */
  sperren(): Phaser.GameObjects.Rectangle[] {
    return this.darsteller.flatMap((d) => (d.sperre ? [d.sperre] : []));
  }
  /** Lebendschach (lebendschachschicht.ts): Kinder nach Namensanfang; `ruhe` blendet sie aus. */
  kinder(praefix: string): { readonly name: string; readonly bogen: string }[] {
    return this.darsteller.flatMap((d) =>
      d.v.name.startsWith(praefix) && d.bogen ? [{ name: d.v.name, bogen: d.bogen }] : [],
    );
  }
  ruhe(namen: readonly string[]): void {
    this.ruhende = new Set(namen);
  }

  /** Ansprechbare Statisten (mit `sagt`) und ihre Kachel gerade jetzt. */
  ansprechbare(): { readonly name: string; readonly x: number; readonly y: number }[] {
    return this.darsteller
      .filter((d) => d.v.typ === "statist" && d.v.sagt)
      .map((d) => ({ name: d.v.name, x: Math.round(d.b.x), y: Math.round(d.b.y) }));
  }

  /** Ein Bild weiter: bewegt, was nah am Bildausschnitt ist, und schaltet die Sperren. */
  aktualisiere(
    deltaMs: number,
    held: Feld,
    frei: Umgebung["frei"],
    blick?: Pick<Umgebung, "heldBlick" | "heldGeht" | "verkehr">,
  ): void {
    const dt = Math.min(deltaMs / MS_JE_S, LAENGSTER_SCHRITT);
    const sicht = this.szene.cameras.main.worldView;
    const k = this.kachel;
    const belegt = this.tierweg.belegt(held); // Tiere meiden Menschen, Tiere, Sitze (tierweg.ts)
    const tierfrei = (x: number, y: number) => frei(x, y) && !belegt(x, y);
    const umgebung: Umgebung = { held, frei: tierfrei, belegt, zufall: Math.random, ...blick };
    for (const d of this.darsteller) {
      const px = d.b.x * k;
      const py = d.b.y * k;
      const nah =
        px > sicht.x - RAND * k &&
        px < sicht.right + RAND * k &&
        py > sicht.y - RAND * k &&
        py < sicht.bottom + RAND * k;
      const ruht = this.ruhende.has(d.v.name);
      if (nah && !ruht && !belebungStill()) schritt(d.b, d.v, dt, umgebung);
      const fort = d.b.fort !== undefined; // „durch“: hinausgegangen, bis sie wiederkommt (laufweg.ts)
      d.sprite.setVisible(nah && !ruht && !fort);
      if ((ruht || fort) && d.sperre?.body instanceof Phaser.Physics.Arcade.StaticBody)
        d.sperre.body.enable = false;
      if (!nah || ruht || fort) continue;
      this.zeige(d);
      this.schalteSperre(d, held);
    }
    this.tierweg.nachBild(umgebung, dt);
  }

  /** Lage, Tiefe und Bild eines Darstellers nach seinem Zustand. */
  private zeige(d: Darsteller): void {
    const k = this.kachel;
    const p = statistenpunkt(d, this.lagen.punkt, k); // Steg: zwischen den Geländern (standlage.ts)
    d.sprite.setPosition(p.x, p.y);
    // Fliegende Tiere liegen auch im Sitzen über allem: Sie sitzen auf Turm, Dach oder Baum. Mit der
    // Tiefe ihrer Fußlinie verdeckten Wasserturm und Baum Eule und Eichelhäher ganz (Fotos 23.11.2026).
    const fliegt = d.v.verhalten === "fliegen" || d.b.fliegt === true; // auch aufgeflogen
    d.sprite.setDepth(fliegt ? FLUGTIEFE : (d.tiefe ?? statistentiefe(d, this.lagen.tiefen, k)));
    if (!d.bogen) return;
    // „rennen“ (Kinder an den Fahnen) rennt auch im Bild, Schwimmbilder schwimmen (tiere.ts).
    const schwimmt = d.tier !== undefined && mitSchwimmbildern(d.tier, d.v.verhalten);
    const flug = fliegt && d.tier?.flugreihe != null; // eigene Flugreihe (Gans, S3)
    const gang = gangname(schwimmt, flug, d.v.verhalten === "rennen");
    if (!steht(d.b)) {
      d.sprite.anims.play(gang(d.bogen, d.b.richtung), true);
      // Gehbilder im Takt der Füße (tiere.ts, gangfaktor); Flieger und Schwimmer wie bisher.
      const amBoden = d.tier && !schwimmt && !fliegt;
      d.sprite.anims.timeScale = amBoden ? gangfaktor(d.tier, tempoJetzt(d.b, d.v), k) : 1;
    } else {
      if (d.sprite.anims.isPlaying) d.sprite.anims.stop();
      // Wer sitzt, behält sein Sitzbild (Stuhl oder Boden, figurensitz.ts), sonst das Standbild;
      // ein Tier zeigt das Bild seines Verhaltens (Katze schläft, Kuh grast, Ente schwimmt).
      if (!d.v.sitzt && d.v.haltung !== "liegt") d.sprite.setFrame(this.stillbild(d));
    }
  }

  /**
   * Bild im Stillstand: Tier nach Verhalten oder Zustand (Katze schläft, Kuh grast, Ente schwimmt),
   * Statist mit weiterem Standbild aus PixelLab (Editor 1.9, figurzustand.ts), sonst Standbild.
   */
  private stillbild(d: Darsteller): number {
    const richtung = d.b.schaut ?? d.b.richtung;
    if (d.tier) return standbasis(d.tier, d.v.verhalten) + standbild(richtung);
    const index = d.bogen ? geladenerStandbildindex()[bogenname(d.bogen)] : undefined;
    return standbildrahmen(index, d.v.standbild, richtung) ?? standbild(richtung);
  }

  /**
   * Statisten und Tiere am Boden sperren ihren Fußstreifen, auch im Gehen (Wunsch des Autors,
   * 10.11.2026), aber nie, solange der Held in ihrer Fläche steckt (er läuft nie fest); bloßes
   * Anstoßen schaltet sie nicht aus (belebungsbewegung.ts, sperreAn). Die Fläche folgt dem Bild
   * pixelgenau (seit 30.11.2026 abends; vorher sprang sie von Kachel zu Kachel und lag im Gehen bis
   * zu einer halben Kachel neben den Füßen), damit der Held dicht hinter einem Gehenden vorbeikommt.
   */
  private schalteSperre(d: Darsteller, held: Feld): void {
    const sperre = d.sperre;
    const koerper = sperre?.body;
    if (!sperre || !(koerper instanceof Phaser.Physics.Arcade.StaticBody)) return;
    const k = this.kachel;
    // In einer Enge (heldkoerper.ts, inDerEnge) sperrt sie ihre ganze Kachel, sonst den Fußstreifen.
    const eng = this.frei ? inDerEnge(this.frei, Math.round(d.b.x), Math.round(d.b.y)) : false;
    const f = sitzsperre(d.versatz?.dx ?? 0, d.versatz?.dy ?? 0, !eng);
    const inKacheln = { x: f.x / k, y: f.y / k, breite: f.breite / k, hoehe: f.hoehe / k };
    const an = sperreAn(held, d.b.x, d.b.y, inKacheln) && !sperreAus(d.v, d.b); // eingeklemmt, im Flug
    const { x: mx, y: my } = statistenpunkt(d, this.lagen.punkt, k); // wie das Bild (zeige)
    const groesse = sperre.width !== f.breite || sperre.height !== f.hoehe;
    if (an && (sperre.x !== mx || sperre.y !== my || groesse || !koerper.enable)) {
      sperre.setSize(f.breite, f.hoehe).setOrigin(-f.x / f.breite, -f.y / f.hoehe);
      sperre.setPosition(mx, my);
      koerper.updateFromGameObject(); // ein Rechteck von der Größe der Fläche: bleibt so groß
    }
    koerper.enable = an;
  }
}
