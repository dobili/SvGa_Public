/**
 * Ambrose als Begleiter auf der Karte (Regeln in regeln/begleiter.ts): Spricht der Geist in einem
 * Gespräch der Oberwelt und steht er nicht schon auf der Karte, erscheint er durchsichtig auf einem
 * freien Feld neben dem Helden; nach dem Gespräch blendet er aus. Er sperrt keinen Weg und läuft
 * nicht mit.
 *
 * Rolle im Gesamtbild: gerufen von oberwelt/useBuehne.ts (je Zeile und am Dialogende). Zeichnen
 * macht geistfigur.ts wie bei `#erscheint`; hier nur Feld, Blick und das Ein- und Ausblenden. Der
 * Sprite heißt „begleiter:<name>“, damit Zuwendung und Figurblende (suchen nach dem Namen der
 * Figur) ihn nicht anfassen.
 * Für die Oberflächentests steht der Zustand am Attribut `data-begleiter` der Spielfläche
 * („ambrose@6,5“, nach dem Gespräch „weg“); im Spiel ohne Wirkung.
 * Auf einem Steg steht er auf dem Standpunkt zwischen den Geländern (standlage.ts) und bekommt die
 * Zeichentiefe nach der Regel des Helden (stehtiefe.ts, Befund 3.12.2026).
 * Abhängigkeiten: Phaser, geistfigur.ts, figurbilder.ts, standlage.ts, stehtiefe.ts,
 * regeln/begleiter.ts.
 */
import Phaser from "phaser";
import {
  BEGLEITER_BLENDE_MS,
  begleiterblick,
  begleiterfeld,
  bleibtAmPlatz,
  type Blick,
  type Kachelfeld,
} from "../regeln/begleiter";
import { fussUrsprungY, standbild } from "./figurbilder";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { tiefeIn } from "./stehtiefe";
import { lasseGeistErscheinen } from "./geistfigur";
import { PLATZHALTER_BILD } from "./zuwendung";
import { SITZT } from "./zuwendungsschicht";
import { fusskachel } from "./heldkoerper";
import { punktAuf } from "./standlage";

/** Texturschlüssel des Platzhalterbogens (szene.ts lädt ihn als „figur“), Ursprung in der Mitte. */
const PLATZHALTER = "figur";
const MITTE = 0.5;

/** Der sichtbare Begleiter je Szene und das Feld, auf dem er steht. */
const begleiter = new WeakMap<
  Phaser.Scene,
  { sprite: Phaser.GameObjects.Sprite; feld: Kachelfeld }
>();

/** Felder, auf denen eine Figur, ein Statist oder ein Tier steht (alle Sprites außer dem Helden). */
function besetzteFelder(z: Fuehrungszugang): ReadonlySet<string> {
  const felder = new Set<string>();
  for (const ding of z.szene.children.list) {
    if (!(ding instanceof Phaser.GameObjects.Sprite) || ding === z.held || !ding.visible) continue;
    const feld = fusskachel(ding, z.kachel); // auch auf dem Standpunkt eines Stegs (standlage.ts)
    felder.add(`${feld.x},${feld.y}`);
  }
  return felder;
}

/** Meldet den Zustand für die Oberflächentests (siehe Dateikopf). */
function meldeFuerTests(szene: Phaser.Scene, wert: string): void {
  szene.game.canvas?.setAttribute("data-begleiter", wert);
}

/** Nimmt den Begleiter sofort von der Karte (vor dem Umstellen). */
function entferne(szene: Phaser.Scene): void {
  const alt = begleiter.get(szene);
  if (!alt) return;
  szene.tweens.killTweensOf(alt.sprite);
  alt.sprite.destroy();
  begleiter.delete(szene);
}

/**
 * Zeigt den Begleiter `name` neben dem Helden. Eingaben: Zugang der Szene, Kurzname der Figur
 * („ambrose“), Blick des Helden. Ausgabe: true, wenn er jetzt zu sehen ist.
 * Beispiel: Im Diner sagt Ambrose etwas → er blendet rechts neben dem Helden ein.
 * Sonderfälle: Steht er schon neben dem Helden oder sitzt er, bleibt er, wo er ist. Ist der Held inzwischen
 * weitergegangen (`#gehe`), erscheint er neu neben ihm. Ohne freies Feld: nichts (das Porträt im
 * Gespräch bleibt). Ohne eigenen Bogen zeigt er die Platzhalterfigur.
 */
export function zeigeBegleiter(z: Fuehrungszugang, name: string, blick: Blick): boolean {
  const held = fusskachel(z.held, z.kachel);
  const alt = begleiter.get(z.szene);
  // Wer sich gesetzt hat (`#stelle … >sitzt`), bleibt sitzen, auch wenn der Held den Platz wechselte
  // (Dachboden, 25.12.2026: Ambrose sprang in der nächsten Zeile vom Stuhl neben den Helden).
  const sitzt = alt?.sprite.getData(SITZT) === true;
  if (alt?.sprite.active && bleibtAmPlatz(alt.feld, held, sitzt)) return true;
  entferne(z.szene);
  const besetzt = besetzteFelder(z);
  // Standkacheln (standlage.ts): Auf einem Steg zählt das Deck zwischen den Geländern als frei, und
  // der Begleiter steht dort auf dem Standpunkt wie der Held, nicht in der Kachelmitte (Geländer).
  const stand = z.weg ?? z.frei;
  const andere = (x: number, y: number) => besetzt.has(`${x},${y}`);
  // Zuerst ganz freie Kacheln (ohne Möbel darin: Ambrose stand in der Topfpflanze, im Schuppen,
  // in einer Brettfigur, Spieltest 0.3.181); nur wenn keine frei ist, der Standpunkt eines Stegs.
  const ganz = (x: number, y: number) => z.frei(x, y) && !andere(x, y);
  const feld =
    begleiterfeld(held, blick, ganz, andere) ??
    begleiterfeld(held, blick, (x, y) => stand(x, y) && !andere(x, y), andere);
  if (!feld) return false;
  const mitte = punktAuf(stand, feld, z.kachel);
  const richtung = begleiterblick(feld, held, blick);
  // Ohne eigenen Bogen (Paket ohne gekaufte Grafik): die Platzhalterfigur, damit er zu sehen ist.
  const eigen = z.szene.textures.exists(`figur:${name}`);
  const bild = eigen
    ? { schluessel: `figur:${name}`, nummer: standbild(richtung) }
    : { schluessel: PLATZHALTER, nummer: PLATZHALTER_BILD[richtung] };
  const ursprung = (s: Phaser.GameObjects.Sprite) => (eigen ? fussUrsprungY(s, z.kachel) : MITTE);
  const sprite = lasseGeistErscheinen(
    z.szene,
    `begleiter:${name}`,
    bild,
    mitte,
    ursprung,
    BEGLEITER_BLENDE_MS,
  );
  sprite.setDepth(tiefeIn(z, sprite)); // wie der Held: vorderes Geländer deckt ihn (stehtiefe.ts)
  begleiter.set(z.szene, { sprite, feld });
  meldeFuerTests(z.szene, `${name}@${feld.x},${feld.y}`);
  return true;
}

/**
 * Blendet den Begleiter aus und nimmt ihn danach von der Karte (Dialogende). Ohne Begleiter:
 * nichts. Beispiel: Das Gespräch im Diner ist zu Ende → Ambrose verblasst in einer halben Sekunde.
 * Mit `name` nur, wenn dieser Begleiter neben dem Helden steht (`#figur:ambrose:aus` mitten im
 * Gespräch, useBuehne.ts: „Du stehst allein auf der Treppe“, Spieltest Akt 4, 8.12.2026).
 */
export function verabschiedeBegleiter(szene: Phaser.Scene, name?: string): void {
  const alt = begleiter.get(szene);
  if (!alt) return;
  if (name !== undefined && alt.sprite.name !== `begleiter:${name}`) return;
  begleiter.delete(szene);
  szene.tweens.killTweensOf(alt.sprite);
  szene.tweens.add({
    targets: alt.sprite,
    alpha: 0,
    duration: BEGLEITER_BLENDE_MS,
    onComplete: () => alt.sprite.destroy(),
  });
  meldeFuerTests(szene, "weg");
}
