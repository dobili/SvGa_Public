/**
 * Der Held tritt von einem besetzten Feld: Steht er beim Ansprechen auf dem Feld einer Figur oder
 * eines Statisten, geht er auf das nächste freie Feld daneben, bevor das Gespräch beginnt.
 *
 * Warum (Spieltest Akt 2 aus Kindersicht, 8.12.2026, Bündel D): Im Pavillon in Riverton stand der
 * Held auf Tamsins Feld, in der Kantine in Ironwood auf Big Joes; man sah abwechselnd nur ihn oder
 * nur sie, während sie sprachen. Wie er dorthin kam, zeigte der Lauf nicht (Proben am Stand 0.3.153
 * fanden es nicht wieder). Diese Regel fängt jeden Weg dorthin ab: Zwei Figuren stehen nie auf
 * einem Feld (regeln/feldbelegung.ts).
 * Dazu (Spieltest Akt 1, 8.12.2026 abends, Szene 128): Auch eine Sitzfläche ist kein Platz zum
 * Ansprechen; der Held stand auf der Stammbank vor Okafor und Dunmore (sitzflaeche.ts).
 * Dazu (9.12.2026): Vor dem Ansprechen stellt sich der Held, wenn es nah ist, vor das Gesicht der
 * Figur, damit man sie von vorn sieht (gesichtsfeld.ts; Fall Herr Wolff).
 * Rolle im Gesamtbild: gerufen von useAusloeser.ts (Aktionsknopf an einer Figur).
 * Abhängigkeiten: feldfrei.ts, fuehrungsschicht.ts, gefuehrterweg.ts, gesichtsfeld.ts,
 * heldkoerper.ts, regeln/feldbelegung.ts, sitzflaeche.ts, sitzplatz.ts, zuwendungsschicht.ts.
 */
import Phaser from "phaser";
import { freiesFeldBei } from "../regeln/feldbelegung";
import { besetzteKacheln } from "./feldfrei";
import { fuehre, type Fuehrungszugang } from "./fuehrungsschicht";
import { blickZu, wegZu } from "./gefuehrterweg";
import { gesichtsfeld, gesichtsrichtung, type Gesichtsrichtung } from "./gesichtsfeld";
import { fusskachel } from "./heldkoerper";
import { sitzflaechenKacheln } from "./sitzflaeche";
import { sitzmoebelAus } from "./sitzplatz";
import { BLICK, SITZT } from "./zuwendungsschicht";

/**
 * Steht der Held auf einem besetzten Feld oder einer Sitzfläche, geht er zum nächsten freien daneben
 * (seitlich zuerst).
 * Ausgabe: true, wenn er losgeht. Beispiel: Held und Tamsin auf (9, 19), (10, 19) frei → er geht
 * nach (10, 19). Sonderfall: ringsum nichts frei → er bleibt (false).
 */
export function trittVonBesetztemFeld(z: Fuehrungszugang): boolean {
  const hier = fusskachel(z.held, z.kachel);
  const frage = belegt(z);
  if (!frage(hier.x, hier.y)) return false;
  const stand = z.weg ?? z.frei;
  const frei = (x: number, y: number) => stand(x, y) && !frage(x, y);
  const feld = freiesFeldBei(hier, frei, frage);
  if (!feld) return false;
  void fuehre(z, { wer: "held", ziel: { feld } });
  return true;
}

/** Felder, auf denen der Held nicht zum Ansprechen stehen soll: Figuren, Statisten, Sitzflächen. */
function belegt(z: Fuehrungszugang): (x: number, y: number) => boolean {
  const besetzt = besetzteKacheln(z.szene, z.held, z.kachel, z.held);
  const sitz = sitzflaechenKacheln(sitzmoebelAus(z.moebel, z.kachel), z.kachel);
  return (x, y) => besetzt.has(`${x},${y}`) || sitz.has(`${x},${y}`);
}

/**
 * Geht der Held vor das Gesicht der Figur `name` (gesichtsfeld.ts) und schaut sie an.
 * Ausgabe: true, wenn er gegangen ist; false, wenn er bleibt (schon davor, Feld nicht frei, zu weit).
 * Beispiel: Held über Herrn Wolff (38, 37) → er geht nach (38, 38) und schaut nach oben.
 */
export async function stelleVorsGesicht(z: Fuehrungszugang, name: string): Promise<boolean> {
  const figur = z.szene.children.getByName(name);
  if (!(figur instanceof Phaser.GameObjects.Sprite)) return false;
  const fk = fusskachel(figur, z.kachel);
  const hk = fusskachel(z.held, z.kachel);
  const stand = z.weg ?? z.frei;
  const frage = belegt(z);
  const frei = (x: number, y: number) => stand(x, y) && !frage(x, y);
  const blick: unknown = figur.getData(BLICK);
  const lage = {
    sitzt: figur.getData(SITZT) === true,
    blick: typeof blick === "string" ? (blick as Gesichtsrichtung) : null,
  };
  const richtung = gesichtsrichtung(lage, stand(fk.x, fk.y + 1));
  const schritte = (ziel: { x: number; y: number }) => wegZu(hk, [ziel], frei)?.length ?? null;
  const ziel = gesichtsfeld(fk, richtung, hk, frei, schritte);
  if (!ziel) return false;
  // Der Blick zur Figur gehört zum Ziel: Baut sich die Welt mitten im Weg neu auf, sichert die
  // Szene ihn mit (szene.ts, position; Oberflächentest abenteuer-portraet, 9.12.2026).
  const zurFigur = blickZu(ziel, fk) ?? undefined;
  await fuehre(z, { wer: "held", ziel: { feld: ziel, blick: zurFigur } });
  if (zurFigur) z.blicke(zurFigur);
  return true;
}
