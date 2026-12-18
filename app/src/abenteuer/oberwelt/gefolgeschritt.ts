/**
 * Ein Schritt eines Begleiters am Helden vorbei (ausgelagert aus gefolgeschicht.ts, ohne Phaser):
 * Begleiter haben keinen Körper und laufen der Spur des Helden nach; sie gehen nicht in ihn hinein
 * (draengt) und weichen seitlich aus, wenn ihr Ziel hinter ihm liegt (seitwaerts).
 * Rolle im Gesamtbild: von gefolgeschicht.ts (gehe) je Bild gerufen. Abhängigkeiten: keine.
 */

/** Ein Punkt in Kartenpixeln. */
interface Punkt {
  readonly x: number;
  readonly y: number;
}

/** Näher als so viele Pixel (Breite des Fußkörpers, heldkoerper.ts) geht ein Begleiter nicht an den Helden heran. */
const NAEHE_PX = 12;
/**
 * Gesperrt ist nur ein Weg, der mitten durch den Helden führt (näher als so viele Pixel an seinem
 * Fußpunkt). Spieltest P6 Akt 2 (8.12.2026): Juno stand auf Big Joes Feld neben dem Helden und kam
 * nicht weg, weil schon der schräge Schritt zum freien Feld sie kurz näher an den Helden brachte.
 */
const DURCH_PX = 6;

/**
 * Ginge der Begleiter in den Helden hinein? Näher als NAEHE_PX an seinen Punkt und dabei näher als
 * vorher. Warum (Befund des Autors, 7.12.2026, Bus in Cedar Creek): Begleiter haben keinen Körper
 * und laufen der Spur nach; kehrt der Held um (ein geführter Weg zurück), lief Juno in ihn hinein.
 * Jetzt weicht sie aus oder wartet, bis er vorbei ist; wegzugehen ist immer erlaubt. Mit `ziel` gilt
 * das nur, wenn die Strecke zum Ziel mitten durch den Helden führt (DURCH_PX).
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

/**
 * Abstand, unter den ein Begleiter nicht an den gehenden Helden heranrückt (Pixel): knapp eine
 * Kachel, damit das Nachbarfeld im Stehen erreichbar bleibt.
 */
export const GEHABSTAND_PX = 15;

/**
 * Rückt der Begleiter dem gehenden Helden zu nah auf? Näher als GEHABSTAND_PX und dabei näher als
 * vorher. Warum (Befund 16 des Autors, 18.12.2026, Desert Springs): Juno zielt auf das Feld hinter
 * der Fußkachel des Helden; mitten im Schritt liegt es nur eine halbe Kachel hinter ihm, und sie lief
 * halb in ihn hinein. Im Stehen gilt das nicht (dann steht sie eine Kachel neben ihm).
 * Beispiel: Held (100, 100), Juno (80, 100) → (90, 100): ja; → (84, 100): nein (16 Pixel).
 */
export function rueckZuNah(sprite: Punkt, neu: Punkt, held: Punkt): boolean {
  const nachher = Math.hypot(neu.x - held.x, neu.y - held.y);
  return nachher < GEHABSTAND_PX && nachher < Math.hypot(sprite.x - held.x, sprite.y - held.y);
}

/** Richtung und Länge des Schritts, der in den Helden ginge (gefolgeschicht.ts, gehe). */
export interface Schritt {
  readonly dx: number;
  readonly dy: number;
  readonly weite: number;
  readonly schritt: number;
}

/**
 * Ein Schritt quer zur Richtung, auf der Seite weg vom Helden, auf begehbaren Boden; sonst null
 * (er wartet). Warum (Spieler-Durchläufe 9.12.2026, S5 Punkt 6): Bei der Ankunft am Kartenrand lag
 * das Ziel eines Begleiters hinter dem stehenden Helden; er wartete und stand auf dem Feld des
 * anderen, Mama unsichtbar unter Juno (ghostTown.aussen 0,21). Jetzt geht er seitlich herum.
 * Beispiel: Begleiter bei (0, 0), Ziel (32, 0), Held (16, 0), Schritt 1 → (0, 1) oder (0, -1).
 */
export function seitwaerts(
  sprite: Punkt,
  w: Schritt,
  held: Punkt,
  begehbar: (p: Punkt) => boolean,
): Punkt | null {
  const abstand = (p: Punkt) => Math.hypot(p.x - held.x, p.y - held.y);
  const quer = [
    { x: -w.dy / w.weite, y: w.dx / w.weite },
    { x: w.dy / w.weite, y: -w.dx / w.weite },
  ]
    .map((q) => ({ x: sprite.x + q.x * w.schritt, y: sprite.y + q.y * w.schritt }))
    .sort((a, b) => abstand(b) - abstand(a));
  return quer.find((p) => begehbar(p) && !draengt(sprite, p, held)) ?? null;
}
