/**
 * Geführte Wege in der Szene (gefuehrterweg.ts): Der Held folgt dem Weg Kachel für Kachel mit
 * seiner gewöhnlichen Laufbewegung (Animation, Kamera, Kollision wie beim Spieler), andere Figuren
 * gehen mit einer Bewegung von Kachel zu Kachel und ihrer Laufanimation.
 * Warum: Die Nachtszene beginnt im Bett, und der Held geht von selbst zu Ambrose ans Fenster; am
 * Spielanfang geht er mit Mama zur Haustür, statt ins Haus gebeamt zu werden (Wunsch des Autors,
 * 20.11.2026). Während des Wegs nimmt die Szene keine Eingaben an (Dialog offen, szene.ts).
 * Neuladen mitten im Weg: Die Szene meldet als Position des Helden schon das Ziel (szene.ts,
 * position), so steht er nach dem Laden dort.
 * Rolle im Gesamtbild: Werkzeug der Szene; useBuehne.ts reicht die Aufträge aus dem Dialog hierher.
 * Rennen (21.11.2026): `#gehe:wer>ziel>rennt` lässt andere Figuren schneller und mit der
 * Rennanimation laufen (figurbilder.ts, rennname); der Held geht auch dann in seinem Tempo.
 * Liegen (seit 21.11.2026): Hat der Bogen eine Liegereihe (PixelLab-Zustand, sitzrichtung.ts), zeigt
 * die Figur das Liegebild mit dem Kopf auf der Seite des Betts (Name KopfRechts/KopfWest im
 * Katalog); sonst kippt sie wie bisher das Standbild um eine Vierteldrehung.
 * Auftritte (26.11.2026, auftrittsbild.ts): Eine Figur, die unsichtbar am Übergang wartet, tritt mit
 * ihrem `#gehe` hervor; am Ziel rückt ihr Auslöser mit; ein `#gehe` in einen Übergang (Name oder
 * Feld) lässt sie dort hinausgehen, statt davor stehen zu bleiben.
 * Abhängigkeiten: phaser, gefuehrterweg.ts, figurbilder.ts, figurensitz.ts, sitzrichtung.ts,
 * auftrittsbild.ts, standlage.ts, stehtiefe.ts.
 */
import Phaser from "phaser";
import { laufname, rennname, standbild, stelleAufKachel } from "./figurbilder";
import { pruefeRuecken } from "./figurkoerper";
import type { Ausloeser } from "./ausloeserebene";
import type { Moebel } from "./moebel";
import { LIEGT } from "./sitzrichtung";
import { legeHin, MITTE } from "./liegen";
import { nimmDeckeWeg } from "./vordergrund";
import { GEFUEHRT, GRUNDBILD } from "./zuwendungsschicht";
import { gehtHinaus, istAusgang, rueckeAusloeser, trittHervor } from "./auftrittsbild";
import {
  ausweichweg,
  blickZu,
  endfelder,
  ueberDieTheke,
  zweiterRing,
  wegZu,
  type Blick,
  type Feld,
  type Stellauftrag,
  type Wegauftrag,
} from "./gefuehrterweg";
import { fusskachel } from "./heldkoerper";
import { Heldfuehrung, zielfeldMit } from "./heldfuehrung";
import { seitenwahl } from "./vorlauf";
import { wegpunkte } from "./wegpunkte";
import {
  figurenpunkte,
  gehtGerade,
  reserviere,
  reservierteFelder,
  setzeVorlauf,
  starteBahn,
} from "./wegregister";
import { mitSchritt, punktAuf, stelleAuf, type Begehbar, type Zellfrei } from "./standlage";
import { tiefeIn } from "./stehtiefe";
import { sichtbarZuerst } from "./durchblick";
import { seitlichGestuft, stellfeld } from "./feldfrei";
import { feldVerdeckt } from "./durchblickschicht";
import type { Tiefenmoebel } from "./heldtiefe";
export type { Heldfuehrung } from "./heldfuehrung";

/** Gehzeit einer Figur je Kachel (ms), etwa so schnell wie der Held. */
const FIGUR_MS_JE_KACHEL = 260;
/** Tempo des Helden (Pixel je Sekunde, szene.ts TEMPO) für die Bahn in der Zeit. */
const HELD_TEMPO = 56;
const MS_JE_SEKUNDE = 1000;
/** Rennzeit je Kachel (ms), `#gehe:…>rennt`. */
const RENN_MS_JE_KACHEL = 130;

/** Was die Schicht von der Szene braucht. */
export interface Fuehrungszugang {
  readonly szene: Phaser.Scene;
  readonly held: Phaser.Physics.Arcade.Sprite;
  readonly kachel: number;
  /** Begehbar für Figuren (Wände und Möbel, sperrkarte.ts). */
  readonly frei: (x: number, y: number) => boolean;
  /**
   * Standkacheln für Wege (sperrkarte.ts, standlage.ts): mit Schritten und Standpunkt, damit Wege
   * über Stege zwischen Geländern führen; ohne Angabe gilt `frei` mit der Kachelmitte.
   */
  readonly weg?: Begehbar;
  /**
   * Möbel mit Zeichentiefe (heldtiefe.ts, tiefenmoebelAus): Gehende und Begleiter bekommen ihre Tiefe
   * nach der Regel des Helden (stehtiefe.ts), damit das vordere Geländer eines Stegs sie deckt wie
   * ihn; ohne Angabe ihr Punkt.
   */
  readonly tiefen?: readonly Tiefenmoebel[];
  /**
   * Die Auslöser der Szene, dieselbe Liste wie in szene.ts. Veränderlich nur für eine Figur, die
   * auf den Helden zugegangen ist (ansprechschicht.ts): Ihr Auslöser rückt mit ihr.
   */
  readonly ausloeser: Ausloeser[];
  /** Namen der Übergänge der Karte: Ein `#gehe` dorthin lässt die Figur hinausgehen (auftrittsbild.ts). */
  readonly uebergaenge: readonly string[];
  /** Möbel der Karte (das Bett unter einer Liegenden gibt die Kopfseite vor). */
  readonly moebel: readonly Moebel[];
  /**
   * Zellen von 4 Pixeln (sperrkarte.ts, zelle): Wegpunkte um feine Sperren (wegpunkte.ts); ohne
   * Angabe gerade Strecken von Standpunkt zu Standpunkt.
   */
  readonly zelle?: Zellfrei;
  /**
   * Sperrflächen der Statisten und Tiere (belebungsschicht.ts, sperren): Sie gehen weiter; die
   * Wegsuche nimmt die Kacheln der eingeschalteten beim Planen und Neuplanen als besetzt.
   */
  readonly statisten?: () => readonly Phaser.GameObjects.Rectangle[];
  readonly setzeFuehrung: (f: Heldfuehrung | null) => void;
  readonly blicke: (b: Blick) => void;
}

/** Kachel eines Sprites: die unter seinem Fußkörper (heldkoerper.ts, dicht unter einer Bank). */
function kachelVon(sprite: Phaser.GameObjects.Sprite, kachel: number): Feld {
  return fusskachel(sprite, kachel);
}

/** Eine Figur der Karte (Sprite mit Namen) oder, mit dem Namen „held“, der Held. */
function figurNamens(z: Fuehrungszugang, name: string): Phaser.Physics.Arcade.Sprite | null {
  const figur = name === "held" ? z.held : z.szene.children.getByName(name);
  return figur instanceof Phaser.Physics.Arcade.Sprite ? figur : null;
}

/** Wohin ein Weg führt: Endfelder und das Feld, auf das die Figur am Ende schaut. */
function ziele(
  z: Fuehrungszugang,
  auftrag: Wegauftrag,
  frei: (x: number, y: number) => boolean,
): { felder: Feld[]; blickAuf: Feld | null; weiter?: Feld[] } {
  if ("feld" in auftrag.ziel)
    return { felder: endfelder(auftrag.ziel.feld, false, frei), blickAuf: null };
  const name = auftrag.ziel.name;
  const figur = figurNamens(z, name);
  if (figur) {
    const feld = kachelVon(figur, z.kachel);
    const wer = figurNamens(z, auftrag.wer);
    const nebenan = endfelder(feld, true, frei);
    const felder = wer ? ueberDieTheke(kachelVon(wer, z.kachel), feld, nebenan, frei) : nebenan;
    return { felder, blickAuf: feld, weiter: zweiterRing(feld, frei) };
  }
  const felder = z.ausloeser.filter((a) => a.name === name).map((a) => ({ x: a.x, y: a.y }));
  return { felder: felder.flatMap((f) => endfelder(f, false, frei)), blickAuf: null };
}

/**
 * Begehbar für diesen Weg: frei und nicht unter einer anderen Figur (oder dem Helden). `heldAuf`:
 * wo der Held für diese Rechnung steht (null: nirgends; ohne Angabe, wo er steht).
 */
export function freiFuer(
  z: Fuehrungszugang,
  wer: Phaser.GameObjects.Sprite,
  heldAuf?: Feld | null,
): Begehbar {
  const besetzt = new Set<string>();
  if (heldAuf && wer !== z.held) besetzt.add(`${heldAuf.x},${heldAuf.y}`);
  // Zielfelder laufender Wege (wegregister.ts): Zwei Figuren enden nie auf einem Feld.
  for (const f of reservierteFelder(z.szene, wer)) besetzt.add(`${f.x},${f.y}`);
  // Andere Figuren, Begleiter („gefolge:…“) und, wenn eine Figur geht, auch der Held im Weg.
  for (const kind of z.szene.children.list) {
    const begleiter = kind instanceof Phaser.GameObjects.Sprite && kind.name.startsWith("gefolge:");
    if (kind === wer || !(kind instanceof Phaser.Physics.Arcade.Sprite || begleiter)) continue;
    if (kind !== z.held && (!kind.name || !kind.visible || kind.alpha <= 0)) continue;
    if (kind === z.held && heldAuf !== undefined) continue;
    // Wer schon losgeht, macht sein Feld frei (sein Ziel ist reserviert, wegregister.ts).
    if (kind !== z.held && gehtGerade(z.szene, kind)) continue;
    const f = kachelVon(kind, z.kachel);
    besetzt.add(`${f.x},${f.y}`);
  }
  for (const sperre of z.statisten?.() ?? []) {
    const k = sperre.body;
    if (!(k instanceof Phaser.Physics.Arcade.StaticBody) || !k.enable) continue;
    besetzt.add(`${Math.floor(k.center.x / z.kachel)},${Math.floor(k.center.y / z.kachel)}`);
  }
  const weg: Begehbar = z.weg ?? z.frei;
  const frei = (x: number, y: number) => weg(x, y) && !besetzt.has(`${x},${y}`);
  return weg.schritt ? mitSchritt(frei, weg.schritt, weg.punkt) : frei;
}

/**
 * Führt einen Weg aus. Ausgabe: erfüllt, wenn die Figur angekommen ist (sofort, wenn es keinen Weg
 * gibt oder die Figur fehlt; dann bleibt sie stehen, der Dialog hängt nicht).
 */
export function fuehre(z: Fuehrungszugang, auftrag: Wegauftrag, platz = true): Promise<void> {
  const wer = figurNamens(z, auftrag.wer);
  if (!wer) return Promise.resolve();
  // Wartet sie am Übergang (auftrittsbild.ts), tritt sie jetzt hervor und geht herein.
  if (wer !== z.held) trittHervor(z, wer);
  const frei = freiFuer(z, wer);
  const { felder, blickAuf, weiter } = ziele(z, auftrag, frei);
  const start = kachelVon(wer, z.kachel);
  // Lieber in den zweiten Ring als in eine Bank oder unter eine Krone (durchblickschicht.ts).
  const suche = (ziele: readonly Feld[]) => wegZu(start, ziele, frei);
  // Neben einer Figur lieber seitlich als direkt darüber oder darunter (feldfrei.ts).
  const stufen = blickAuf ? seitlichGestuft(z.szene, z.held, z.kachel, wer, felder) : [felder];
  const gefunden = sichtbarZuerst([...stufen, weiter], suche, feldVerdeckt(z));
  // Steht der Held im einzigen Durchgang, tritt er zur Seite, dann geht die Figur (ausweichweg).
  const seite = gefunden || wer === z.held || !platz ? null : seitenschritt(z, wer, auftrag, start);
  if (seite) return seite.then(() => fuehre(z, auftrag, false));
  const weg = gefunden ?? [];
  const ende = weg.at(-1) ?? start;
  const blick = blickAuf ? blickZu(ende, blickAuf) : null;
  const gibFrei = reserviere(z.szene, wer, ende);
  if (wer === z.held) return fuehreHeld(z, auftrag, weg, blick).finally(gibFrei);
  const gang = { name: auftrag.wer, rennt: auftrag.rennt === true };
  return fuehreFigur(z, wer, gang, weg, blick)
    .finally(gibFrei)
    .then(() => {
      // Der Auslöser rückt mit (man spricht sie dort an, wo sie steht); in einem Übergang geht sie
      // hinaus und versperrt ihn nicht (Befund des Autors, 26.11.2026: Hale und {rivale} vor der Tür).
      rueckeAusloeser(z, auftrag.wer, ende);
      return istAusgang(z, auftrag.ziel) ? gehtHinaus(z, wer) : undefined;
    });
}

/** Ein freies Nachbarfeld des Wegendes, das nicht auf dem Weg liegt (Standpunkt), oder null. */
function seitenpunkt(z: Fuehrungszugang, weg: readonly Feld[]): { x: number; y: number } | null {
  const ende = weg.at(-1);
  if (!ende) return null;
  const auf = new Set(weg.map((f) => `${f.x},${f.y}`));
  const p = (f: Feld) => punktAuf(z.weg ?? z.frei, f, z.kachel);
  const seiten = endfelder(ende, true, freiFuer(z, z.held)).filter(
    (f) => !auf.has(`${f.x},${f.y}`),
  );
  return seitenwahl(p(ende), seiten.map(p)); // möglichst ohne Berührung (vorlauf.ts)
}

/** Der Held tritt zur Seite, wenn die Figur dann ihr Ziel erreicht (gefuehrterweg.ts); sonst null. */
function seitenschritt(
  z: Fuehrungszugang,
  wer: Phaser.GameObjects.Sprite,
  auftrag: Wegauftrag,
  start: Feld,
): Promise<void> | null {
  const held = kachelVon(z.held, z.kachel);
  const zieleBei = (h: Feld, frei: Begehbar) =>
    "name" in auftrag.ziel && auftrag.ziel.name === "held"
      ? endfelder(h, true, frei)
      : ziele(z, auftrag, frei).felder;
  const weg = ausweichweg(held, start, (h) => freiFuer(z, wer, h), zieleBei);
  const feld = weg?.at(-1);
  return weg && feld ? fuehreHeld(z, { wer: "held", ziel: { feld } }, weg, null) : null;
}

/** Die Wegpunkte eines Kachelwegs ab dem jetzigen Punkt der Figur (wegpunkte.ts). */
function punkteFuer(z: Fuehrungszugang, wer: Phaser.GameObjects.Sprite, weg: readonly Feld[]) {
  const standpunkt = (f: Feld) => punktAuf(z.weg ?? z.frei, f, z.kachel);
  return wegpunkte({ x: wer.x, y: wer.y }, kachelVon(wer, z.kachel), weg, standpunkt, z.zelle);
}

/**
 * Der Held geht den Weg mit seiner Laufbewegung (szene.ts fragt die Führung in jedem Bild).
 * Steckt er fest, plant die Führung mit den Figuren, wie sie dann stehen, neu (heldfuehrung.ts).
 */
function fuehreHeld(
  z: Fuehrungszugang,
  auftrag: Wegauftrag,
  weg: readonly Feld[],
  blick: Blick | null,
): Promise<void> {
  // Wer im Bett lag (`#stelle … >liegt`), steht auf und bekommt seinen Körper zurück.
  if (z.held.getData(LIEGT)) aufstehen(z);
  const neuPlanen = () => {
    const frei = freiFuer(z, z.held);
    const neu = wegZu(kachelVon(z.held, z.kachel), ziele(z, auftrag, frei).felder, frei);
    return neu ? punkteFuer(z, z.held, neu) : null;
  };
  return new Promise((fertig) => {
    const ende = () => {
      z.setzeFuehrung(null);
      setzeVorlauf(z.szene, null);
      if (blick) z.blicke(blick);
      fertig();
    };
    const [punkte, ziel] = [punkteFuer(z, z.held, weg), zielfeldMit(weg, blick, auftrag)];
    const andere = () => figurenpunkte(z.szene, z.held);
    const los = () => {
      // Begleiter auf dem Weg gehen voraus und treten am Ende zur Seite (vorlauf.ts).
      const vorlauf = {
        punkte: [{ x: z.held.x, y: z.held.y }, ...punkte],
        seite: seitenpunkt(z, weg),
      };
      setzeVorlauf(z.szene, vorlauf);
      z.setzeFuehrung(new Heldfuehrung(punkte, ziel, ende, neuPlanen, andere));
    };
    const verzug = starteBahn(z.szene, z.held, punkte, HELD_TEMPO);
    if (verzug > 0) z.szene.time.delayedCall(verzug, los);
    else los();
  });
}

/** Eine Figur geht Kachel für Kachel, mit Laufanimation, falls ihr Bogen sie hat. */
function fuehreFigur(
  z: Fuehrungszugang,
  figur: Phaser.Physics.Arcade.Sprite,
  gang: { readonly name: string; readonly rennt: boolean },
  weg: readonly Feld[],
  blick: Blick | null,
): Promise<void> {
  const name = gang.name;
  // Wer saß (Juno auf der Tribüne), steht zum Gehen auf: Ursprung und Körper wieder auf den Füßen.
  if (weg.length > 0 && z.szene.textures.exists(`figur:${name}`)) stelleAufKachel(figur, z.kachel);
  // Während des Wegs bestimmt der Weg die Richtung (zuwendungsschicht.ts); danach gilt die neue.
  if (weg.length > 0) figur.setData(GEFUEHRT, true).setData(GRUNDBILD, undefined);
  return new Promise((fertig) => {
    // Wegpunkte um feine Sperren (wegpunkte.ts): nicht mehr gerade durch die Ecke eines Möbels.
    const msJePixel = (gang.rennt ? RENN_MS_JE_KACHEL : FIGUR_MS_JE_KACHEL) / z.kachel;
    const punkte = punkteFuer(z, figur, weg);
    const verzug = starteBahn(z.szene, figur, punkte, MS_JE_SEKUNDE / msJePixel);
    let vorher = { x: figur.x, y: figur.y };
    const schritte = punkte.map((p, i) => {
      const laenge = Math.abs(p.x - vorher.x) + Math.abs(p.y - vorher.y);
      vorher = p;
      return {
        x: p.x,
        y: p.y,
        duration: Math.max(1, laenge * msJePixel),
        delay: i === 0 ? verzug : 0,
        onStart: () => laufe(z, figur, gang, p.blick),
        onUpdate: () => figur.setDepth(tiefeIn(z, figur)),
      };
    });
    const ende = () => {
      steheStill(z, figur, name, blick);
      fertig();
    };
    if (schritte.length === 0) ende();
    else z.szene.tweens.chain({ targets: figur, tweens: schritte, onComplete: ende });
  });
}

/**
 * Laufanimation in Richtung des Kachelschritts (ohne eigenen Bogen: nichts). Der Blick kommt vom
 * Wegpunkt: Ein Versatz quer (Bahnwechsel) dreht die Figur nicht (wegpunkte.ts).
 */
function laufe(
  z: Fuehrungszugang,
  figur: Phaser.GameObjects.Sprite,
  gang: { readonly name: string; readonly rennt: boolean },
  richtung: Blick,
): void {
  const bogen = `figur:${gang.name}`;
  const animation = (gang.rennt ? rennname : laufname)(bogen, richtung);
  if (animation && z.szene.anims.exists(animation)) figur.anims.play(animation, true);
}

/** Am Ziel: Standbild mit Blick, fester Körper an der neuen Stelle. */
function steheStill(
  z: Fuehrungszugang,
  figur: Phaser.Physics.Arcade.Sprite,
  name: string,
  blick: Blick | null,
): void {
  figur.anims.stop();
  figur.setData(GEFUEHRT, false);
  if (blick && z.szene.textures.exists(`figur:${name}`)) figur.setFrame(standbild(blick));
  figur.setDepth(tiefeIn(z, figur));
  pruefeRuecken(figur, z.frei, z.kachel); // Fußstreifen oder Kachel (figurkoerper.ts)
}

/** Der Held steht auf: Standbild, Ursprung auf den Füßen, Körper wieder an. */
function aufstehen(z: Fuehrungszugang): void {
  nimmDeckeWeg(z.held);
  z.held.setData(LIEGT, false).setRotation(0);
  stelleAufKachel(z.held, z.kachel);
  z.blicke("unten");
  if (z.held.body instanceof Phaser.Physics.Arcade.Body) z.held.body.enable = true;
}

/**
 * Versetzt eine Figur sofort (`#stelle`), liegend im Bett (legeHin: Liegebild oder gekippt). Ein
 * liegender Held hat keinen Körper, damit ihn das Bett nicht hinausschiebt; der nächste Weg stellt
 * ihn wieder auf.
 */
export function stelle(z: Fuehrungszugang, auftrag: Stellauftrag): void {
  const figur = figurNamens(z, auftrag.wer);
  if (!figur) return;
  // Stehend auf den Standpunkt eines freien Felds (Steg, feldfrei.ts), liegend auf die Mitte (Bett).
  const stand = { feld: auftrag.feld, frei: z.weg ?? z.frei };
  const ort = auftrag.liegt
    ? { x: (auftrag.feld.x + MITTE) * z.kachel, y: (auftrag.feld.y + MITTE) * z.kachel }
    : punktAuf(stand.frei, stellfeld(z.szene, z.held, z.kachel, figur, stand), z.kachel);
  figur.setPosition(ort.x, ort.y);
  if (auftrag.liegt) legeHin(z, figur, auftrag.feld);
  else nimmDeckeWeg(figur.setDepth(tiefeIn(z, figur)));
  if (figur.body instanceof Phaser.Physics.Arcade.Body) figur.body.enable = !auftrag.liegt;
  pruefeRuecken(figur, z.frei, z.kachel); // Fußstreifen oder Kachel (figurkoerper.ts)
}

/**
 * Am Ende des Dialogs: Liegt der Held noch (`#stelle … >liegt`), steht er neben dem Bett auf, auf
 * einem freien Nachbarfeld, mit Körper. Sonst kehrte er liegend und ohne Kollision in die Welt
 * zurück.
 */
export function stehAuf(z: Fuehrungszugang): void {
  if (!z.held.getData(LIEGT)) return;
  const hier = kachelVon(z.held, z.kachel);
  const neben = endfelder(hier, true, z.weg ?? z.frei)[0] ?? hier;
  stelleAuf(z.held, z.weg ?? z.frei, neben, z.kachel);
  aufstehen(z);
}
