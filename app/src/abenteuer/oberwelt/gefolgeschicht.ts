/**
 * Begleiter, die dem Helden auf der Karte folgen (Regeln in regeln/gefolge.ts; Wunsch des Autors,
 * 25.11.2026): Juno geht mit nach Cedar Creek, ein Feld hinter dem Helden, auf seinem Weg.
 *
 * Beim Aufbau der Karte erscheint jeder Begleiter auf einem freien Feld neben dem Helden (wie
 * Ambrose, regeln/begleiter.ts); danach läuft er der Spur des Helden nach. Er hat keinen Körper für
 * die Kollision und sperrt deshalb keinen Weg; im Gespräch steht der Held, also steht er neben ihm.
 * Beim Kartenwechsel baut die neue Karte ihn wieder neben dem Helden auf.
 * Schräg (Joystick, 26.11.2026): Die Spur nimmt Stufen heraus, wo die Schräge frei ist, und legt
 * an Wandecken das freie Eckfeld dazwischen (regeln/gefolge.ts). Der Begleiter zeigt dann seine
 * Schrägbilder (Juno und Mama haben welche, figurbilder.ts); ohne sie die nächste Hauptrichtung.
 * Stege (Befund 3.12.2026): Begleiter rechnen in Standkacheln (standlage.ts), stehen und gehen auf
 * dem Standpunkt zwischen den Geländern wie der Held und nehmen auf einem Steg mit zwei Bahnen die
 * andere (gefolgebahn.ts); ihre Zeichentiefe folgt der Regel des Helden (stehtiefe.ts).
 * Vorlauf (7.12.2026, Spieltest P7): Steht ein Begleiter auf dem geführten Weg des Helden vor ihm,
 * geht er voraus und tritt am Ende zur Seite (vorlauf.ts).
 * Nie auf einem fremden Feld (Spieltest Akt 1, 7.12.2026, Bündel 1): Held, Figuren der Karte,
 * reservierte Zielfelder geführter Wege und andere Begleiter gelten als besetzt (besetzteFelder);
 * ist das Spurfeld besetzt oder das Feld des Helden, tritt der Begleiter neben ihn (gefolgeplatz.ts).
 * Im Gespräch (Held steht) nie auf oder direkt vor dem Feld des Helden, notfalls hinter ihm
 * gezeichnet (Akt-2-Nachprüfung S2, 8.12.2026; gefolgeplatz.ts, verdecktHelden).
 * Für die Oberflächentests steht die Lage am Attribut `data-gefolge` der Spielfläche
 * („juno@6,5“, mehrere mit Semikolon); im Spiel ohne Wirkung.
 * Abhängigkeiten: Phaser, figurbilder.ts, gefolgebahn.ts, standlage.ts, stehtiefe.ts,
 * wegregister.ts, regeln/begleiter.ts, regeln/gefolge.ts, regeln/gefolgeplatz.ts.
 */
import Phaser from "phaser";
import type { Blick, Kachelfeld } from "../regeln/begleiter";
import { Spur, spurplatz } from "../regeln/gefolge";
import { folgeziel, freiesFeldWeit, verdecktHelden } from "../regeln/gefolgeplatz";
import { blickZu, istSchraege, type Achtrichtung } from "./achtrichtung";
import { sektorZu, winkelVon } from "./joystick";
import {
  erzeugeLaufanimationen,
  fussUrsprungY,
  laufname,
  rennname,
  standbild,
} from "./figurbilder";
import { naechstesGangbild, STEHT, type Gangbild } from "./gefolgegang";
import { PLATZHALTER_BILD } from "./zuwendung";
import { ZUM_HELDEN } from "./zuwendungsschicht";
import { blickZu as blickAuf } from "./gefuehrterweg";
import { fusskachel } from "./heldkoerper";
import { folgefeld } from "./gefolgebahn";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { tiefeIn } from "./stehtiefe";
import { punktAuf, type Begehbar } from "./standlage";
import { vorlaufziel } from "./vorlauf";
import { GEHALTEN } from "./begleiterweg";
import { gehtGerade, reservierteFelder, vorlaufVon } from "./wegregister";
import { erzeugeRadanimationen, zeigeBegleiterRad } from "./radbild";
import type { Radbilder } from "./radbogen";

/** Ein Punkt in Kartenpixeln. */
type Punkt = { readonly x: number; readonly y: number };

/** Grundtempo in Kartenpixeln je Sekunde (wie der Held zu Fuß, szene.ts TEMPO). */
const GRUNDTEMPO = 56;
/** Ist der Begleiter weiter weg als so viele Felder (Fahrrad, Versetzen), springt er hinterher. */
const SPRUNG_FELDER = 4;
const MS_JE_SEKUNDE = 1000;
/** Näher als so viele Pixel (Breite des Fußkörpers, heldkoerper.ts) geht ein Begleiter nicht an den Helden heran. */
const NAEHE_PX = 12;
/**
 * Gesperrt ist nur ein Weg, der mitten durch den Helden führt (näher als so viele Pixel an seinem
 * Fußpunkt). Spieltest P6 Akt 2 (8.12.2026): Juno stand auf Big Joes Feld neben dem Helden und kam
 * nicht weg, weil schon der schräge Schritt zum freien Feld sie kurz näher an den Helden brachte.
 */
const DURCH_PX = 6;
/** So lange (ms) steht der Held still, bevor Begleiter Felder über und unter anderen meiden. */
const RUHE_MS = 400;
/** So viel tiefer als der Held liegt ein Begleiter, der im Gespräch nirgends sonst Platz hat. */
const HINTER_DEM_HELDEN = 0.001;

/** Läuft der Held gerade (Geschwindigkeit seines Körpers)? */
function heldBewegtSich(held: Phaser.GameObjects.Sprite): boolean {
  const koerper = held.body;
  return koerper instanceof Phaser.Physics.Arcade.Body && koerper.velocity.lengthSq() > 0;
}
/** Abstand unter einem Pixel gilt als angekommen. */
const ANGEKOMMEN_PX = 0.5;
/** Texturschlüssel des Platzhalterbogens (szene.ts lädt ihn als „figur“), Ursprung in der Mitte. */
const PLATZHALTER = "figur";
const MITTE = 0.5;
/** Namensanfang des Geists neben dem Helden (begleiterschicht.ts). */
const GEIST_PRAEFIX = "begleiter:";

interface Glied {
  readonly name: string;
  readonly sprite: Phaser.GameObjects.Sprite;
  /** Eigener Bogen (gekaufte Grafik); ohne ihn die Platzhalterfigur ohne Laufbilder. */
  readonly eigen: boolean;
  blick: Blick;
  /** Laufrichtung in acht Werten (Hysterese an den Sektorgrenzen, joystick.ts); null: steht. */
  richtung: Achtrichtung | null;
  /** Geglättetes Tempo und Wahl Geh- oder Rennbilder (gefolgegang.ts). */
  gang: Gangbild;
}

/**
 * Was die Schicht von der Szene braucht (Teil von fuehrungsschicht.ts, Fuehrungszugang): `frei`
 * (ganze Kacheln), `weg` (Standkacheln mit Standpunkt, standlage.ts) und `tiefen` (heldtiefe.ts).
 */
type Gefolgezugang = Pick<Fuehrungszugang, "kachel" | "frei" | "weg" | "tiefen"> & {
  readonly szene: Phaser.Scene;
  readonly held: Phaser.GameObjects.Sprite;
};

/** Standkacheln der Karte (auf einem Steg das Deck zwischen den Geländern), sonst `frei`. */
function standVon(z: Gefolgezugang): Begehbar {
  return z.weg ?? z.frei;
}

/**
 * Ist das Bild der Geist neben dem Helden (begleiterschicht.ts, Name „begleiter:ambrose“)? Er ist
 * kein Physik-Sprite, steht aber auf einem Feld (Spieltest Akt 3, 8.12.2026: Juno und Ambrose auf
 * einem Feld).
 */
function istGeistbegleiter(ding: Phaser.GameObjects.GameObject): ding is Phaser.GameObjects.Sprite {
  return ding instanceof Phaser.GameObjects.Sprite && ding.name.startsWith(GEIST_PRAEFIX);
}

/**
 * Felder, die ein Begleiter nicht betritt: das des Helden, die der sichtbaren Figuren der Karte
 * (wer gerade einen geführten Weg geht, zählt mit seinem reservierten Zielfeld, wegregister.ts) und
 * die Zielfelder laufender Wege, auch eines geführten Wegs des Helden, dazu das Feld des Geists.
 * Warum: Juno stand auf dem Feld von Mrs. Okafor und auf dem des Helden (Bündel 1, 7.12.2026).
 */
function besetzteFelder(z: Gefolgezugang): Set<string> {
  const held = fusskachel(z.held, z.kachel);
  const besetzt = new Set([`${held.x},${held.y}`]);
  for (const f of reservierteFelder(z.szene, z.held)) besetzt.add(`${f.x},${f.y}`);
  for (const kind of z.szene.children.list) {
    if (!(kind instanceof Phaser.Physics.Arcade.Sprite || istGeistbegleiter(kind))) continue;
    if (kind === z.held) continue;
    if (!kind.name || !kind.visible || kind.alpha <= 0 || gehtGerade(z.szene, kind)) continue;
    const f = fusskachel(kind, z.kachel);
    besetzt.add(`${f.x},${f.y}`);
  }
  return besetzt;
}

/**
 * Ein Begleiter auf ein freies Feld neben dem Helden (gefolgeplatz.ts); ist ringsum nichts frei,
 * das Feld des Helden.
 */
function stelleNeben(
  z: Gefolgezugang,
  blick: Blick,
  name: string,
  besetzt: Set<string>,
  start?: Kachelfeld,
): Glied | null {
  const schluessel = `figur:${name}`;
  // Ohne eigenen Bogen (Paket ohne gekaufte Grafik): die Platzhalterfigur, wie bei Ambrose.
  const eigen = z.szene.textures.exists(schluessel);
  const held = fusskachel(z.held, z.kachel);
  const stand = standVon(z);
  const frei = (x: number, y: number) => stand(x, y) && !besetzt.has(`${x},${y}`);
  // Stand er bis eben an seinem Platz auf dieser Karte, geht er von dort los (nie zwei zugleich).
  const neben = start && frei(start.x, start.y) ? start : freiesFeldWeit(held, blick, frei, stand);
  // Auf einem Steg gleich auf der anderen Bahn (gefolgebahn.ts), sonst ginge sie erst hinüber und
  // stünde danach mit dem Rücken zum Bild.
  const feld = folgefeld(neben, held, stand, z.frei, (x, y) => besetzt.has(`${x},${y}`));
  besetzt.add(`${feld.x},${feld.y}`);
  const ort = punktAuf(stand, feld, z.kachel); // Steg: zwischen den Geländern
  const sprite = z.szene.add.sprite(
    ort.x,
    ort.y,
    eigen ? schluessel : PLATZHALTER,
    eigen ? standbild(blick) : PLATZHALTER_BILD[blick],
  );
  sprite.setName(`gefolge:${name}`);
  sprite.setOrigin(MITTE, eigen ? fussUrsprungY(sprite, z.kachel) : MITTE);
  if (eigen) erzeugeLaufanimationen(z.szene, schluessel);
  return { name, sprite, eigen, blick, richtung: null, gang: STEHT };
}

/** Namen der sichtbaren Figuren der Karte (Sprites mit Namen, ohne Gefolge und Held). */
function sichtbareFiguren(z: Gefolgezugang): string[] {
  return z.szene.children.list.flatMap((kind) =>
    kind instanceof Phaser.GameObjects.Sprite &&
    kind !== z.held &&
    kind.name &&
    !kind.name.startsWith("gefolge:") &&
    kind.visible &&
    kind.alpha > 0
      ? [kind.name]
      : [],
  );
}

/**
 * Bewegt ein Glied in diesem Bild auf sein Ziel zu (Standpunkt der Kachel oder, im Vorlauf, ein
 * Punkt auf dem Weg des Helden); Ausgabe: Tempo in diesem Bild (px/s), 0, wenn es steht.
 */
function gehe(
  g: Glied,
  ziel: Kachelfeld | { readonly punkt: Punkt },
  z: Gefolgezugang,
  delta: number,
): number {
  const kachel = z.kachel;
  const { x: zx, y: zy } = "punkt" in ziel ? ziel.punkt : punktAuf(standVon(z), ziel, kachel);
  const dx = zx - g.sprite.x;
  const dy = zy - g.sprite.y;
  const weite = Math.hypot(dx, dy);
  if (weite < ANGEKOMMEN_PX) return 0;
  if (weite > SPRUNG_FELDER * kachel) {
    g.sprite.setPosition(zx, zy);
    return 0;
  }
  // Je weiter hinten, desto schneller: So holt er den Helden auch auf dem Fahrrad wieder ein.
  const tempo = GRUNDTEMPO * (1 + weite / kachel);
  const schritt = Math.min(weite, (tempo * delta) / MS_JE_SEKUNDE);
  const neu = { x: g.sprite.x + (dx / weite) * schritt, y: g.sprite.y + (dy / weite) * schritt };
  if (draengt(g.sprite, neu, z.held, { x: zx, y: zy })) return 0;
  g.sprite.setPosition(neu.x, neu.y);
  g.richtung = sektorZu(winkelVon(dx, dy), g.richtung);
  g.blick = blickZu(g.richtung, g.blick);
  return (schritt * MS_JE_SEKUNDE) / delta;
}

/**
 * Ginge der Begleiter in den Helden hinein? Näher als NAEHE_PX an seinen Punkt und dabei näher als
 * vorher. Warum (Befund des Autors, 7.12.2026, Bus in Cedar Creek): Begleiter haben keinen Körper
 * und laufen der Spur nach; kehrt der Held um (ein geführter Weg zurück), lief Juno in ihn hinein.
 * Jetzt wartet sie, bis er vorbei ist; wegzugehen ist immer erlaubt. Mit `ziel` gilt das nur, wenn
 * die Strecke zum Ziel mitten durch den Helden führt (DURCH_PX); seitlich an ihm vorbei darf sie.
 */
export function draengt(sprite: Punkt, neu: Punkt, held: Punkt, ziel?: Punkt): boolean {
  const nachher = Math.hypot(neu.x - held.x, neu.y - held.y);
  const naeher = nachher < NAEHE_PX && nachher < Math.hypot(sprite.x - held.x, sprite.y - held.y);
  return naeher && (ziel === undefined || abstandZurStrecke(held, sprite, ziel) < DURCH_PX);
}

/**
 * Kürzester Abstand eines Punkts zur Strecke von `a` nach `b` (Pixel).
 * Beispiel: Punkt (100, 100), Strecke (84, 100) → (100, 116) → etwa 11,3.
 */
export function abstandZurStrecke(p: Punkt, a: Punkt, b: Punkt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const laenge2 = dx * dx + dy * dy;
  const t =
    laenge2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / laenge2));
  return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
}

/** Richtung der Laufbilder: die Schräge, wenn es ihre Animation gibt, sonst der Blick. */
function bildrichtung(g: Glied): Achtrichtung {
  const r = g.richtung;
  if (r && istSchraege(r) && g.sprite.scene.anims.exists(laufname(`figur:${g.name}`, r))) return r;
  return g.blick;
}

/** Zeigt der Held gerade Rennbilder (szene.ts, zeigeHeld: Schlüssel mit „:renn:“)? */
function heldRennt(held: Phaser.GameObjects.Sprite): boolean {
  return held.anims.isPlaying && (held.anims.currentAnim?.key.includes(":renn:") ?? false);
}

/**
 * Bild eines Glieds: Laufanimation in Bewegung, sonst Standbild seines Blicks. Hat es im Gespräch
 * gesprochen (ZUM_HELDEN, zuwendungsschicht.ts), schaut es stehend den Helden an (Bündel 8).
 */
function zeige(g: Glied, geht: boolean, z: Gefolgezugang, ruhig = false, rad?: Radlage): void {
  const schluessel = `figur:${g.name}`;
  if (!geht && g.sprite.getData(ZUM_HELDEN) === true)
    g.blick = blickAuf(g.sprite, z.held) ?? g.blick;
  // Fährt der Held, fährt der Begleiter mit (radbild.ts); geht er, geht er.
  const lage = { faehrt: rad?.faehrt ?? false, blick: g.blick, tempo: g.gang.mittel };
  const fahrend = { ...lage, richtung: geht ? (g.richtung ?? g.blick) : null };
  if (!g.eigen) g.sprite.setFrame(PLATZHALTER_BILD[g.blick]);
  else if (zeigeBegleiterRad(g.sprite, g.name, rad?.index, fahrend, z.kachel)) {
    if (!geht) g.richtung = null;
  } else if (geht) {
    // Rennbilder, wenn er schnell ist oder der Held rennt (gefolgegang.ts; Absteigen, 9.12.2026).
    const bild = g.gang.rennt || heldRennt(z.held) ? rennname : laufname;
    g.sprite.anims.play(bild(schluessel, bildrichtung(g)), true);
  } else {
    g.richtung = null;
    g.sprite.anims.stop();
    g.sprite.setFrame(standbild(g.blick));
  }
  g.sprite.setDepth(tiefeIn(z, g.sprite)); // wie der Held (stehtiefe.ts): Geländer deckt richtig
  // Steht der Held (Gespräch), deckt ihn kein Begleiter zu, auch wenn ringsum nichts frei ist.
  const feld = fusskachel(g.sprite, z.kachel);
  if (ruhig && verdecktHelden(feld, fusskachel(z.held, z.kachel)))
    g.sprite.setDepth(Math.min(g.sprite.depth, z.held.depth - HINTER_DEM_HELDEN));
}

/** Lage für einen Begleiter, der zu Fuß stehen soll (radbild.ts). */
const STILL = { faehrt: false, richtung: null, tempo: 0 } as const;

/** Rad eines Glieds in diesem Bild: fährt der Held, und der Radbogen des Glieds (oder keiner). */
type Radlage = { readonly faehrt: boolean; readonly index?: Radbilder["begleiter"][string] };

/**
 * Die Felder der Glieder in diesem Bild: ihr Platz auf der Spur, auf einem Steg mit zwei Bahnen
 * die andere Bahn (gefolgebahn.ts). Jedes Glied schaut auf das Feld davor auf der Spur. Ist das
 * Feld besetzt (Held, Figur, anderes Glied, reserviertes Ziel) oder das des Helden, bleibt das Glied
 * neben dem Helden oder tritt dorthin (folgeziel, gefolgeplatz.ts).
 */
function folgefelder(
  z: Gefolgezugang,
  spur: Spur,
  glieder: readonly Glied[],
  blick: Blick,
  ruhig: boolean,
  faehrt: boolean,
): Kachelfeld[] {
  const belegt = besetzteFelder(z);
  const stand = standVon(z);
  const held = fusskachel(z.held, z.kachel);
  const besetzt = (x: number, y: number) => belegt.has(`${x},${y}`);
  const frei = (x: number, y: number) => stand(x, y) && !besetzt(x, y);
  return glieder.map((g, i) => {
    const vorne = spur.ziel(spurplatz(i, faehrt) - 1);
    const ziel = folgefeld(spur.ziel(spurplatz(i, faehrt)), vorne, stand, z.frei, besetzt);
    const aktuell = fusskachel(g.sprite, z.kachel);
    // Steht der Held, nicht direkt über oder unter jemandem (gefolgeplatz.ts, andere).
    const andere = ruhig ? besetzt : undefined;
    const gewaehlt = folgeziel({ ziel, held, blick, aktuell, andere }, frei, stand);
    // Nie zwei Begleiter auf einem Feld (Spieltest S5, Akt 4: Juno und Mama auf 42,14): Ist das
    // Feld schon vergeben, das nächste freie beim Helden.
    const vergeben = besetzt(gewaehlt.x, gewaehlt.y);
    const feld = vergeben ? freiesFeldWeit(held, blick, frei, stand, gewaehlt) : gewaehlt;
    belegt.add(`${feld.x},${feld.y}`);
    return feld;
  });
}

/**
 * Stellt die Begleiter neben den Helden und lässt sie ihm in jedem Bild der Szene folgen.
 * Eingaben: Zugang der Szene (null vor create: nichts), Blick des Helden, aus den Szenendaten die
 * Kurznamen der Begleiter (ihr Bogen ist als „figur:<name>“ geladen) und ihre Startfelder.
 * Sonderfälle: Ohne Begleiter oder ohne geladenen Bogen geschieht nichts; der erste Begleiter geht
 * FOLGEABSTAND Felder hinter dem Helden, jeder weitere ein Feld mehr (auf dem Rad zwei, spurplatz).
 * Beispiel: begleiter „juno“ auf der Landstraße → Juno erscheint neben dem Helden und folgt ihm.
 * `start` (gefolgedaten.ts, begleiterStart): Wer bis eben an seinem Platz stand, beginnt dort.
 */
export function richteGefolgeEin(
  z: Gefolgezugang | null,
  blick: () => Blick,
  daten: {
    readonly begleiter?: readonly string[];
    readonly begleiterStart?: Readonly<Record<string, Kachelfeld>>;
    /** Radbögen der Begleiter und ob der Held gerade fährt (heldbild.ts, radbild.ts). */
    readonly rad?: Radbilder;
    readonly faehrt?: () => boolean;
  },
): void {
  const namen = daten.begleiter ?? [];
  const start = daten.begleiterStart ?? {};
  if (!z) return;
  const besetzt = besetzteFelder(z);
  const glieder = namen.flatMap((n) => stelleNeben(z, blick(), n, besetzt, start[n]) ?? []);
  if (!glieder.length) return;
  const raeder = daten.rad?.begleiter ?? {};
  for (const g of glieder) {
    const index = raeder[g.name];
    if (g.eigen && index) erzeugeRadanimationen(z.szene, `figur:${g.name}`, index);
  }
  const spur = new Spur(
    fusskachel(z.held, z.kachel),
    glieder.map((g) => fusskachel(g.sprite, z.kachel)),
  );
  const laenge = spurplatz(glieder.length, true); // genug Spur für den Abstand auf dem Rad
  let stillSeit = 0;
  z.szene.events.on(Phaser.Scenes.Events.UPDATE, (zeit: number, delta: number) => {
    spur.merke(fusskachel(z.held, z.kachel), laenge, z.frei); // schräg, wo frei (regeln/gefolge.ts)
    if (heldBewegtSich(z.held)) stillSeit = zeit;
    const ruhig = zeit - stillSeit > RUHE_MS;
    const faehrt = daten.faehrt?.() ?? false; // auf dem Rad mehr Abstand (gefolge.ts, spurplatz)
    const felder = folgefelder(z, spur, glieder, blick(), ruhig, faehrt);
    const vorlauf = vorlaufVon(z.szene); // geführter Weg des Helden (vorlauf.ts)
    glieder.forEach((g, i) => {
      if (g.sprite.getData(GEHALTEN) === true) {
        // Vom Dialog hingestellt (begleiterweg.ts): zu Fuß, dessen Gehbilder brauchen den Gehbogen.
        if (g.eigen)
          zeigeBegleiterRad(g.sprite, g.name, undefined, { ...STILL, blick: g.blick }, z.kachel);
        return;
      }
      const voraus = vorlauf ? vorlaufziel(g.sprite, z.held, vorlauf) : null;
      const ziel = voraus ? { punkt: voraus } : (felder[i] ?? spur.ziel(spurplatz(i, faehrt)));
      const tempo = gehe(g, ziel, z, delta);
      g.gang = naechstesGangbild(g.gang, tempo, delta);
      zeige(g, tempo > 0, z, ruhig, { faehrt, index: raeder[g.name] });
    });
    const lage = glieder.map((g) => {
      const f = fusskachel(g.sprite, z.kachel);
      return `${g.name}@${f.x},${f.y}`;
    });
    z.szene.game.canvas?.setAttribute("data-gefolge", lage.join(";"));
    // Für die Oberflächentests (Juno doppelt, 28.11.2026): wer sonst sichtbar auf der Karte steht.
    z.szene.game.canvas?.setAttribute("data-figuren-sichtbar", sichtbareFiguren(z).join(","));
  });
}
