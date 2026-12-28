/**
 * Geführte Wege für Begleiter (Spieltest S5, strenge Prüfung Akt 4, 9.12.2026): Juno legt die Blume
 * auf den Stein, Juno und Mama gehen in den Saloon, Ambrose tritt zum Abschied einen Schritt zurück.
 * Begleiter sind keine Figuren der Karte: Juno und Mama heißen auf der Karte „gefolge:juno“
 * (gefolgeschicht.ts) und folgen dem Helden in jedem Bild; Ambrose steht als Geist ohne Körper neben
 * ihm (begleiterschicht.ts). `#gehe:juno>…` und `#stelle:juno>…` fanden sie deshalb nicht.
 *
 * Jetzt geht ein Begleiter den Weg wie eine Figur (Kachelweg, Laufbild, Blick am Ziel) und bleibt
 * danach dort stehen („gehalten“): Die Folgeschicht lässt ihn in Ruhe, bis das Gespräch endet
 * (gibBegleiterFrei, aus stehAuf in fuehrungsschicht.ts). Geht er in einen Übergang, blendet er aus
 * und am Gesprächsende wieder ein, wenn er dann noch Begleiter ist. Holt ihn ein späteres `#gehe`
 * desselben Gesprächs zurück, tritt er sichtbar aus der Tür (Ghost Town, Befund des Autors 28.12.2026).
 * Abhängigkeiten: Phaser, fuehrungsschicht.ts (Zugang, freiFuer, ziele), gefuehrterweg.ts,
 * figurbilder.ts, geistfigur.ts, heldkoerper.ts, standlage.ts, stehtiefe.ts, wegregister.ts.
 */
import Phaser from "phaser";
import { laufname, standbild } from "./figurbilder";
import { freiFuer, ziele, type Fuehrungszugang } from "./fuehrungsschicht";
import { blickZu, wegZu, type Feld, type Stellauftrag, type Wegauftrag } from "./gefuehrterweg";
import { zeigeAlsGeist } from "./geistfigur";
import { fusskachel } from "./heldkoerper";
import { punktAuf } from "./standlage";
import { setzeSitzend, stehtVomSitzAuf } from "./figurensitz";
import { BODENSITZ, sitzlageAuf } from "./sitzplatz";
import { tiefeIn } from "./stehtiefe";
import { istAusgang } from "./auftrittsziele";
import { reserviere } from "./wegregister";

/** Datenschlüssel am Sprite: Der Begleiter steht, wo ein Weg des Dialogs ihn hingestellt hat. */
export const GEHALTEN = "gehalten";
/**
 * Datenschlüssel: Der Begleiter wartet an einem Platz, auch über Gespräche hinweg (Lebendschach,
 * lebendschachbegleiter.ts); gibBegleiterFrei lässt ihn dort.
 */
export const WARTET = "wartet";
/** Vorsilbe der Begleiter, die dem Helden folgen (gefolgeschicht.ts). */
const GEFOLGE = "gefolge:";
/** Vorsilbe des Geists neben dem Helden (begleiterschicht.ts). */
const GEIST = "begleiter:";
/** Gehzeit je Kachel (ms), wie Figuren (fuehrungsschicht.ts). */
const MS_JE_KACHEL = 260;
/** Ausblenden in einem Übergang (ms). */
const AUSBLENDEN_MS = 400;

/** War der Begleiter hinausgegangen (unsichtbar im Übergang), tritt er zum neuen Weg wieder hervor. */
function trittHervor(z: Fuehrungszugang, sprite: Phaser.GameObjects.Sprite): void {
  if (!sprite.name.startsWith(GEFOLGE) || sprite.alpha > 0) return;
  z.szene.tweens.add({ targets: sprite, alpha: 1, duration: AUSBLENDEN_MS });
}

/**
 * Der Sprite eines Begleiters: „gefolge:NAME“ oder ein Geist ohne Körper mit diesem Namen (Ambrose
 * neben dem Helden). Figuren der Karte (mit Körper) gehören nicht hierher, die führt fuehre selbst.
 */
export function begleiterNamens(
  z: Fuehrungszugang,
  name: string,
): Phaser.GameObjects.Sprite | null {
  const gefolge = z.szene.children.getByName(`${GEFOLGE}${name}`);
  if (gefolge instanceof Phaser.GameObjects.Sprite) return gefolge;
  // Der Geist neben dem Helden heißt „begleiter:NAME“ (begleiterschicht.ts; Spieltest 0.3.181:
  // `#gehe:ambrose>…` fand ihn unter dem bloßen Namen nicht), ein erschienener Geist nur „NAME“.
  const geist = z.szene.children.getByName(`${GEIST}${name}`) ?? z.szene.children.getByName(name);
  const ohneKoerper =
    geist instanceof Phaser.GameObjects.Sprite && !(geist instanceof Phaser.Physics.Arcade.Sprite);
  return ohneKoerper ? geist : null;
}

/** Ziel „zurueck“: ein Schritt vom Helden weg (`#gehe:ambrose>zurueck`, Abschied). */
const ZURUECK = "zurueck";

function zurueck(auftrag: Wegauftrag): boolean {
  return "name" in auftrag.ziel && auftrag.ziel.name === ZURUECK;
}

/**
 * Ein Schritt vom Helden weg, Blick auf ihn. Ist das Feld dahinter nicht frei, bleibt er stehen.
 * Beispiel: Ambrose auf 10,5, Held auf 9,5 → Ziel 11,5, Blick nach links.
 */
export function schrittZurueck(
  start: Feld,
  held: Feld,
  frei: (x: number, y: number) => boolean,
): { felder: Feld[]; blickAuf: Feld } {
  const ziel = {
    x: start.x + Math.sign(start.x - held.x),
    y: start.y + Math.sign(start.y - held.y),
  };
  const bewegt = ziel.x !== start.x || ziel.y !== start.y;
  return { felder: bewegt && frei(ziel.x, ziel.y) ? [ziel] : [start], blickAuf: held };
}

/** Bogenschlüssel des Begleiters (figur:juno), ohne Bogen null. */
function bogenVon(z: Fuehrungszugang, sprite: Phaser.GameObjects.Sprite, name: string) {
  const schluessel = sprite.name.startsWith(GEFOLGE) ? `figur:${name}` : sprite.texture.key;
  return z.szene.textures.exists(schluessel) ? schluessel : null;
}

/** Am Ziel: Standbild mit Blick, Tiefe wie der Held, ein Geist schwebt wieder. */
function steheStill(
  z: Fuehrungszugang,
  sprite: Phaser.GameObjects.Sprite,
  bogen: string | null,
  blick: ReturnType<typeof blickZu>,
): void {
  sprite.anims.stop();
  if (bogen && blick) sprite.setFrame(standbild(blick));
  sprite.setDepth(tiefeIn(z, sprite));
  if (!sprite.name.startsWith(GEFOLGE)) zeigeAlsGeist(z.szene, sprite);
}

/**
 * Führt einen Begleiter den Weg eines `#gehe`. Ausgabe: erfüllt, wenn er angekommen ist (sofort,
 * wenn es ihn nicht gibt oder kein Weg frei ist; dann bleibt er gehalten stehen).
 * Beispiel: `#gehe:juno>grabstein` → Juno geht neben den Stein und schaut ihn an.
 */
export function fuehreBegleiter(z: Fuehrungszugang, auftrag: Wegauftrag): Promise<void> {
  const sprite = begleiterNamens(z, auftrag.wer);
  if (!sprite) return Promise.resolve();
  z.szene.tweens.killTweensOf(sprite); // auch das Schweben des Geists
  sprite.setData(GEHALTEN, true);
  const frei = freiFuer(z, sprite);
  const start = fusskachel(sprite, z.kachel);
  const { felder, blickAuf } = zurueck(auftrag)
    ? schrittZurueck(start, fusskachel(z.held, z.kachel), frei)
    : ziele(z, auftrag, frei);
  const weg = wegZu(start, felder, frei) ?? [];
  // Wer saß (Juno auf der Bahnhofsbank), steht zum Gehen auf; sonst behielt sie den Ursprung des
  // Sitzbilds und stand ein Feld zu tief, hinter der Lehne (Verifizierer 2, 25.12.2026).
  if (weg.length > 0) stehtAuf(sprite);
  const ende = weg.at(-1) ?? start;
  const bogen = bogenVon(z, sprite, auftrag.wer);
  const amZiel = "feld" in auftrag.ziel ? (auftrag.ziel.blick ?? null) : null;
  const blick = blickAuf ? blickZu(ende, blickAuf) : amZiel;
  const gibFrei = reserviere(z.szene, sprite, ende);
  const hinaus = istAusgang(z, auftrag.ziel);
  if (!hinaus) trittHervor(z, sprite);
  return new Promise<void>((fertig) => {
    let vorher: Feld = start;
    const schritte = weg.map((f) => {
      const p = punktAuf(z.weg ?? z.frei, f, z.kachel);
      const richtung = blickZu(vorher, f);
      vorher = f;
      return {
        x: p.x,
        y: p.y,
        duration: MS_JE_KACHEL,
        onStart: () => {
          const animation = bogen && richtung ? laufname(bogen, richtung) : null;
          if (animation && z.szene.anims.exists(animation)) sprite.anims.play(animation, true);
        },
        onUpdate: () => sprite.setDepth(tiefeIn(z, sprite)),
      };
    });
    const angekommen = () => {
      steheStill(z, sprite, bogen, blick);
      gibFrei();
      if (!hinaus) return fertig();
      z.szene.tweens.add({
        targets: sprite,
        alpha: 0,
        duration: AUSBLENDEN_MS,
        onComplete: () => fertig(),
      });
    };
    if (schritte.length === 0) angekommen();
    else z.szene.tweens.chain({ targets: sprite, tweens: schritte, onComplete: angekommen });
  });
}

/**
 * Versetzt einen Begleiter sofort (`#stelle:juno>12,7`), stehend; er bleibt gehalten. Ausgabe: true,
 * wenn es den Begleiter gab.
 */
export function stelleBegleiter(z: Fuehrungszugang, auftrag: Stellauftrag): boolean {
  const sprite = begleiterNamens(z, auftrag.wer);
  if (!sprite) return false;
  z.szene.tweens.killTweensOf(sprite);
  const p = punktAuf(z.weg ?? z.frei, auftrag.feld, z.kachel);
  sprite.setPosition(p.x, p.y).setData(GEHALTEN, true);
  steheStill(z, sprite, bogenVon(z, sprite, auftrag.wer), null);
  if (auftrag.sitzt) setzeBegleiterHin(z, sprite, auftrag.feld, auftrag.sitzt);
  return true;
}

/** Datenschlüssel: Ursprung des Begleiters vor dem Sitzen (setzeSitzend verschiebt ihn). */
const URSPRUNG = "ursprungVorDemSitzen";

/**
 * Ein Begleiter setzt sich (`#stelle:ambrose>46,20>sitzt`): auf das Sitzmöbel des Felds, sonst am
 * Boden (Ambrose auf der Gehsteigkante, Ghost Town). Am Gesprächsende steht er wieder auf.
 */
function setzeBegleiterHin(
  z: Fuehrungszugang,
  sprite: Phaser.GameObjects.Sprite,
  feld: Feld,
  richtung: NonNullable<Stellauftrag["sitzt"]>,
): void {
  sprite.setData(URSPRUNG, { x: sprite.originX, y: sprite.originY });
  const lage = sitzlageAuf(z.sitze ?? [], feld, z.kachel, richtung) ?? BODENSITZ;
  setzeSitzend(sprite, richtung, lage);
  sprite.setDepth(lage.amBoden ? tiefeIn(z, sprite) : lage.tiefe);
}

/** Steht ein sitzender Begleiter auf: Sitzmerker weg, Ursprung wie vorher. */
function stehtAuf(sprite: Phaser.GameObjects.Sprite): void {
  const ursprung = sprite.getData(URSPRUNG) as { x: number; y: number } | undefined;
  stehtVomSitzAuf(sprite);
  if (ursprung) sprite.setOrigin(ursprung.x, ursprung.y).setData(URSPRUNG, undefined);
}

/**
 * Am Gesprächsende: Gehaltene Begleiter folgen wieder dem Helden; wer hinausgegangen war, ist
 * wieder sichtbar (die Folgeschicht holt ihn heran). Geister blendet begleiterschicht.ts aus.
 */
export function gibBegleiterFrei(z: Fuehrungszugang): void {
  for (const kind of z.szene.children.list) {
    if (!(kind instanceof Phaser.GameObjects.Sprite) || kind.getData(GEHALTEN) !== true) continue;
    if (kind.getData(WARTET) === true) continue;
    kind.setData(GEHALTEN, false);
    stehtAuf(kind);
    if (kind.name.startsWith(GEFOLGE)) kind.setAlpha(1);
  }
}
