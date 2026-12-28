/**
 * Begleiter warten beim Lebendschach neben dem Brett (Wunsch des Autors, 28.12.2026): Zu Beginn
 * gehen Juno und Mama sichtbar an den Rand und schauen zum Brett, nach dem letzten Zug gehen sie
 * zum Helden zurück und folgen ihm wieder.
 *
 * Wie sie stehen bleiben: Der Merker GEHALTEN (begleiterweg.ts) nimmt sie aus der Folgeschicht; WARTET
 * hält sie auch über die kurzen Gespräche zwischen den Zügen hinweg, an deren Ende gehaltene
 * Begleiter sonst wieder folgen (gibBegleiterFrei).
 * Rolle im Gesamtbild: lebendschachlauf.ts ruft schickeAnDenRand beim Aufbau, holeZurueck am Ende
 * und loese beim Abräumen. Nach dem Neuladen beginnt der Ablauf neu, sie gehen wieder an den Rand.
 * Abhängigkeiten: Phaser, begleiterweg.ts, fuehrungsschicht.ts, regeln/lebendschachwarten.ts.
 * Beispiel: Lichtung mit Juno und Mama → Juno auf (17, 91), Mama auf (18, 92), Blick nach links.
 */
import Phaser from "phaser";
import type { Ablauf, Auffuehrung, Kartenfeld } from "../regeln/lebendschach";
import { blickZumBrett, warteplaetze, type Warteumgebung } from "../regeln/lebendschachwarten";
import { fuehreBegleiter, GEHALTEN, WARTET } from "./begleiterweg";
import { feldVerdeckt } from "./durchblickschicht";
import { freiFuer, type Fuehrungszugang } from "./fuehrungsschicht";
import { fusskachel } from "./heldkoerper";

/** Vorsilbe der Begleiter, die dem Helden folgen (gefolgeschicht.ts). */
const GEFOLGE = "gefolge:";
/** So hoch ist das Bild einer Figur (Kacheln): Fußkachel und die darüber. */
const FIGURHOEHE = 2;

/** Die Begleiter des Helden auf der Karte. */
function gefolge(z: Fuehrungszugang): Phaser.GameObjects.Sprite[] {
  return z.szene.children.list.filter(
    (k): k is Phaser.GameObjects.Sprite =>
      k instanceof Phaser.GameObjects.Sprite && k.name.startsWith(GEFOLGE),
  );
}

/** Überschnitte eine Figur auf dem Feld ein Möbel, das nicht am Boden liegt (Fahne, Tanne)? */
function amMoebel(z: Fuehrungszugang, f: Kartenfeld): boolean {
  const k = z.kachel;
  const oben = (f.y + 1 - FIGURHOEHE) * k;
  return z.moebel.some(
    (m) =>
      m.angabe.ebene !== "boden" &&
      m.x < (f.x + 1) * k &&
      m.x + m.angabe.breite > f.x * k &&
      m.y < (f.y + 1) * k &&
      m.y + m.angabe.hoehe > oben,
  );
}

/** Die Karte, wie die Wahl der Warteplätze sie sieht (die Begleiter selbst zählen nicht). */
function karteVon(
  z: Fuehrungszugang,
  begleiter: readonly Phaser.GameObjects.Sprite[],
): Warteumgebung {
  const wer = begleiter[0];
  const frei = wer ? freiFuer(z, wer) : z.frei;
  const eigene = new Set(begleiter.map((s) => feldname(fusskachel(s, z.kachel))));
  const verdeckt = feldVerdeckt(z);
  // Begehbar, aber nicht frei: Dort steht jemand.
  const besetzt = (f: Kartenfeld) =>
    z.frei(f.x, f.y) && !frei(f.x, f.y) && !eigene.has(feldname(f));
  return {
    frei: (f) => z.frei(f.x, f.y) && !besetzt(f),
    besetzt,
    amMoebel: (f) => amMoebel(z, f) || verdeckt?.(f) === true,
  };
}

const feldname = (f: Kartenfeld) => `${f.x},${f.y}`;

/**
 * Schickt alle Begleiter an den Brettrand; sie warten dort bis holeZurueck oder loese. Findet einer
 * keinen Platz, folgt er weiter wie bisher.
 */
export function schickeAnDenRand(z: Fuehrungszugang, a: Auffuehrung, ablauf: Ablauf): void {
  const begleiter = gefolge(z);
  const stehen = begleiter.map((s) => fusskachel(s, z.kachel));
  const plaetze = warteplaetze(a, ablauf, stehen, karteVon(z, begleiter));
  begleiter.forEach((s, i) => {
    const feld = plaetze[i];
    if (!feld) return;
    s.setData(WARTET, true);
    const ziel = { feld, blick: blickZumBrett(a, feld) };
    void fuehreBegleiter(z, { wer: s.name.slice(GEFOLGE.length), ziel });
  });
}

/** Die Begleiter gehen zum Helden; am Ende des Schlussdialogs folgen sie ihm wieder. */
export function holeZurueck(z: Fuehrungszugang): void {
  for (const s of gefolge(z)) {
    if (s.getData(WARTET) !== true) continue;
    s.setData(WARTET, false);
    void fuehreBegleiter(z, { wer: s.name.slice(GEFOLGE.length), ziel: { name: "held" } });
  }
}

/** Abräumen mitten in der Aufführung: Wer noch wartet, folgt sofort wieder. */
export function loese(z: Fuehrungszugang): void {
  for (const s of gefolge(z)) {
    if (s.getData(WARTET) !== true) continue;
    s.setData(WARTET, false).setData(GEHALTEN, false);
  }
}
