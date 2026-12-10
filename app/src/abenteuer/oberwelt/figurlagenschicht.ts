/**
 * Stellt gemerkte Figurenlagen (figurlagen.ts) nach dem Aufbau einer Karte wieder hin und merkt
 * am Ende eines Gesprächs, wo die Figuren stehen, die es bewegt hat.
 *
 * Warum: siehe figurlagen.ts (Durchläufe 9.12.2026: nach einer Partie standen Mama und Victor
 * wieder auf dem Platz der Szene oder warteten unsichtbar in der Tür).
 * Rolle im Gesamtbild: useWeltladen.ts ruft stelleGemerkte nach dem Aufbau der Szene, useBuehne.ts
 * ruft merkeBewegte am Ende eines Gesprächs.
 * Abhängigkeiten: figurlagen.ts, fuehrungsschicht.ts, stellschicht.ts, auftrittsbild.ts,
 * heldkoerper.ts.
 */
import { GEGANGEN, trittHervor } from "./auftrittsbild";
import { behalteNurKarte, lagenAuf, merkeLage, vergissLage } from "./figurlagen";
import { figurNamens, type Fuehrungszugang } from "./fuehrungsschicht";
import type { Stellauftrag } from "./gefuehrterweg";
import { fusskachel } from "./heldkoerper";
import { stelle } from "./stellschicht";

/** Der Held hat seine eigene Lage im Spielstand; er wird hier nie gemerkt. */
const HELD = "held";

/**
 * Nach dem Aufbau einer Karte: vergisst die Lagen anderer Karten und stellt die gemerkten Figuren
 * dieser Karte hin (eine wartende tritt dabei aus der Tür, auftrittsbild.ts).
 * Beispiel: Rückkehr aus der Partie in summitCity.huette → Mama sitzt wieder im Sessel.
 */
export function stelleGemerkte(z: Fuehrungszugang, karte: string): void {
  behalteNurKarte(karte);
  for (const lage of lagenAuf(karte)) {
    const figur = figurNamens(z, lage.wer);
    if (!figur) continue;
    trittHervor(z, figur);
    stelle(z, lage);
  }
}

/**
 * Am Ende eines Gesprächs: merkt für jede bewegte Figur ihre Lage. `bewegt` nennt je Figur den
 * letzten `#stelle`-Auftrag (Haltung bleibt) oder null, wenn sie zuletzt mit `#gehe` ging (dann
 * stehend auf ihrem jetzigen Feld). Gegangene Figuren werden vergessen.
 * Beispiel: { mutterHuette: sitzt auf 6,6 } → gemerkt; { victorHuette: null } → sein Feld 9,4.
 */
export function merkeBewegte(
  z: Fuehrungszugang,
  karte: string,
  bewegt: ReadonlyMap<string, Stellauftrag | null>,
): void {
  for (const [wer, haltung] of bewegt) {
    if (wer === HELD) continue;
    const figur = figurNamens(z, wer);
    if (!figur?.visible || figur.getData(GEGANGEN) === true) {
      vergissLage(karte, wer);
      continue;
    }
    merkeLage(karte, haltung ?? { wer, feld: fusskachel(figur, z.kachel), liegt: false });
  }
}
