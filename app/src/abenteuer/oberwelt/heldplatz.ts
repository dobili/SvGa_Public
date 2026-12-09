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
 * Rolle im Gesamtbild: gerufen von useAusloeser.ts (Aktionsknopf an einer Figur).
 * Abhängigkeiten: feldfrei.ts, fuehrungsschicht.ts, heldkoerper.ts, regeln/feldbelegung.ts,
 * sitzflaeche.ts, sitzplatz.ts.
 */
import { freiesFeldBei } from "../regeln/feldbelegung";
import { besetzteKacheln } from "./feldfrei";
import { fuehre, type Fuehrungszugang } from "./fuehrungsschicht";
import { fusskachel } from "./heldkoerper";
import { sitzflaechenKacheln } from "./sitzflaeche";
import { sitzmoebelAus } from "./sitzplatz";

/**
 * Steht der Held auf einem besetzten Feld oder einer Sitzfläche, geht er zum nächsten freien daneben
 * (seitlich zuerst).
 * Ausgabe: true, wenn er losgeht. Beispiel: Held und Tamsin auf (9, 19), (10, 19) frei → er geht
 * nach (10, 19). Sonderfall: ringsum nichts frei → er bleibt (false).
 */
export function trittVonBesetztemFeld(z: Fuehrungszugang): boolean {
  const hier = fusskachel(z.held, z.kachel);
  const besetzt = besetzteKacheln(z.szene, z.held, z.kachel, z.held);
  const sitz = sitzflaechenKacheln(sitzmoebelAus(z.moebel, z.kachel), z.kachel);
  const frage = (x: number, y: number) => besetzt.has(`${x},${y}`) || sitz.has(`${x},${y}`);
  if (!frage(hier.x, hier.y)) return false;
  const stand = z.weg ?? z.frei;
  const frei = (x: number, y: number) => stand(x, y) && !frage(x, y);
  const feld = freiesFeldBei(hier, frei, frage);
  if (!feld) return false;
  void fuehre(z, { wer: "held", ziel: { feld } });
  return true;
}
