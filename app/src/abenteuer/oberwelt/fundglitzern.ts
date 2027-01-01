/**
 * Glitzern auf Fundstellen ohne Bild (Befund des Autors, 1.1.2027): „Ansehen“ fand etwas mitten im
 * Gras, und nichts im Bild verriet die Stelle. Ein kleiner Stern blinkt dort ganz leicht auf, bis
 * der Fund im Spielstand steht.
 *
 * Welche Stelle glitzert, sagt `glitzert` am Auslöser in orte.json (Kennung des Funds). Stellen mit
 * einem Zeichen im Bild (Finkenzeichen, Kreidespringer, Zahnrad, Kiste) glitzern nicht.
 * Rolle im Gesamtbild: reine Regel `glitzerfelder` und das Zeichnen mit Phaser-Grafik, ohne Bild;
 * useFundglitzern.ts verbindet beides mit Karte und Spielstand.
 * Wer weniger Bewegung wünscht (prefers-reduced-motion), sieht den Stern ruhig und blass.
 * Abhängigkeiten: Phaser (nur Typen), ausloeserebene.ts, teilchen.ts (wenigerBewegung), zeichentiefe.ts.
 * Beispiel: Landstraße, Seite 0 noch nicht gefunden → Stern auf (87, 17).
 */
import type Phaser from "phaser";
import type { Ausloeser } from "./ausloeserebene";
import type { Moebel } from "./moebel";
import { wenigerBewegung } from "./teilchen";
import { istHaengeteil, moebeltiefe } from "./zeichentiefe";

/** Ein Feld in Kachelkoordinaten. */
export interface Glitzerfeld {
  readonly x: number;
  readonly y: number;
  /** Zeichentiefe; fehlt sie, wie eine Figur auf diesem Feld (glitzertiefe). */
  readonly tiefe?: number;
}

/** Ein Auslöser aus orte.json, soweit diese Regel ihn liest. */
interface Glitzerangabe {
  readonly name: string;
  readonly karte?: string;
  readonly glitzert?: string;
}

/** Warmes Weiß des Sterns. */
const FARBE = 0xfff3c4;
/** Arme des Sterns in Kartenpixeln (groß, dann klein daneben). */
const ARM_GROSS = 2;
const ARM_KLEIN = 1;
/** Der zweite Stern liegt ein Stück neben dem ersten und blinkt später. */
const ZWEITER = { x: 4, y: 3 };
/** So deutlich wird der Stern höchstens, und so blass steht er ohne Bewegung. */
const DECKUNG = 0.75;
const DECKUNG_RUHIG = 0.45;
/** Aufblinken und Verblassen je so lang, dann Pause (ms). */
const BLINK_MS = 320;
const PAUSE_MS = 2200;
const VERSATZ_MS = 1100;

/**
 * Die Felder der Karte, auf denen noch ein Fund ohne Bild liegt. Hat ein Auslöser mehrere Felder,
 * glitzert nur das erste. `gefunden`: die Kennungen der Funde im Spielstand.
 */
export function glitzerfelder(
  karte: string,
  angaben: readonly Glitzerangabe[],
  ausloeser: readonly Pick<Ausloeser, "name" | "x" | "y">[],
  gefunden: ReadonlySet<string>,
): Glitzerfeld[] {
  return angaben.flatMap((a) => {
    if (!a.glitzert || gefunden.has(a.glitzert) || (a.karte && a.karte !== karte)) return [];
    const feld = ausloeser.find((o) => o.name === a.name);
    return feld ? [{ x: feld.x, y: feld.y }] : [];
  });
}

/** Tiefe einer Figur auf dem Feld: Wer davor steht, verdeckt den Stern. */
const figurtiefe = (f: Glitzerfeld, kachel: number): number => (f.y + 1) * kachel - 1;

/**
 * Die Tiefe des Sterns: über jedem Möbel, dessen Bild ihn bedeckt. Warum (Prüfung V2, 1.1.2027): Die
 * Pfeilspitze liegt hinter dem Wegweiser, Finchs Dame hinter der Tanne; der Stern war dort unsichtbar.
 * Hängeteile (Banner) bleiben darüber. Beispiel: Tanne bis y 992 über dem Feld (30, 58) → 993.
 */
export function glitzertiefe(f: Glitzerfeld, moebel: readonly Moebel[], kachel: number): number {
  const mx = (f.x + 0.5) * kachel;
  const my = (f.y + 0.5) * kachel;
  const davor = moebel
    .filter((m) => !istHaengeteil(m.name))
    .filter((m) => mx >= m.x && mx < m.x + m.angabe.breite)
    .filter((m) => my >= m.y && my < m.y + m.angabe.hoehe)
    .map((m) => moebeltiefe(m, kachel) + 1);
  return Math.max(figurtiefe(f, kachel), ...davor);
}

/** Was in einer Szene glitzert; die Felder überleben einen Neustart der Szene (`create`). */
interface Glitzerlage {
  felder: readonly Glitzerfeld[];
  sterne: Phaser.GameObjects.Graphics[];
}
const jeSzene = new WeakMap<Phaser.Scene, Glitzerlage>();

/** Ein Stern aus fünf Punkten: Kreuz mit Armen dieser Länge um die Mitte. */
function stern(
  szene: Phaser.Scene,
  x: number,
  y: number,
  arm: number,
): Phaser.GameObjects.Graphics {
  const g = szene.add.graphics({ x, y });
  g.fillStyle(FARBE, 1);
  g.fillRect(-arm, 0, arm * 2 + 1, 1);
  g.fillRect(0, -arm, 1, arm * 2 + 1);
  return g;
}

/** Zeichnet die Sterne einer Szene neu. */
function zeichne(szene: Phaser.Scene, lage: Glitzerlage, kachel: number): void {
  for (const s of lage.sterne) s.destroy();
  const ruhig = wenigerBewegung();
  lage.sterne = lage.felder.flatMap((f) => {
    const mx = Math.round((f.x + 0.5) * kachel);
    const my = Math.round((f.y + 0.5) * kachel);
    const paar = [
      stern(szene, mx, my, ARM_GROSS),
      stern(szene, mx + ZWEITER.x, my + ZWEITER.y, ARM_KLEIN),
    ];
    paar.forEach((g, i) => {
      g.setDepth(f.tiefe ?? figurtiefe(f, kachel)).setAlpha(ruhig ? DECKUNG_RUHIG : 0);
      if (ruhig) return;
      szene.tweens.add({
        targets: g,
        alpha: DECKUNG,
        duration: BLINK_MS,
        yoyo: true,
        repeat: -1,
        repeatDelay: PAUSE_MS,
        delay: VERSATZ_MS * i,
      });
    });
    return paar;
  });
}

/** Lässt diese Felder der Szene glitzern (leer: nichts mehr). */
export function zeigeGlitzern(
  szene: Phaser.Scene,
  felder: readonly Glitzerfeld[],
  kachel: number,
): void {
  let lage = jeSzene.get(szene);
  if (!lage) {
    const neu: Glitzerlage = { felder, sterne: [] };
    lage = neu;
    jeSzene.set(szene, neu);
    szene.events.on("create", () => {
      neu.sterne = []; // der Neustart hat sie schon zerstört
      zeichne(szene, neu, kachel);
    });
  }
  lage.felder = felder;
  if (szene.sys.isActive()) zeichne(szene, lage, kachel);
}
