/**
 * Register der laufenden geführten Wege je Szene: Zielfeld und Bahn in der Zeit.
 *
 * Warum (Befund 7.12.2026, Spieltest P7): Bei `#gehe:coachCedar>held;samCedar>held` wählten beide
 * dasselbe Feld neben dem Helden und standen übereinander; bei zwei Wegen zur selben Tür liefen sie
 * ineinander. Jetzt nimmt ein späterer Weg die Zielfelder der laufenden als besetzt (reserviere,
 * reservierteFelder), und er startet so viel später, dass er keine laufende Bahn kreuzt
 * (starteBahn, wegzeit.ts). Am Ziel wird das Feld wieder frei.
 * Rolle im Gesamtbild: Werkzeug von fuehrungsschicht.ts (aus ihr gelöst, Größengrenze).
 * Dazu der Weg des Helden für den Vorlauf der Begleiter (vorlauf.ts).
 * Dazu die Punkte der anderen Figuren für die Heldführung (figurenpunkte).
 * Abhängigkeiten: phaser, gefuehrterweg.ts (Typ), vorlauf.ts (Typ), wegzeit.ts.
 */
import Phaser from "phaser";
import type { Feld } from "./gefuehrterweg";
import type { Vorlauf } from "./vorlauf";
import { endeVon, verzug, type Bahn } from "./wegzeit";

/** Ein laufender Weg: Zielfeld und, sobald er losgeht, seine Bahn in der Zeit. */
interface Unterwegs {
  readonly ende: Feld;
  bahn?: Bahn;
}

const unterwegs = new WeakMap<Phaser.Scene, Map<Phaser.GameObjects.Sprite, Unterwegs>>();
/** Der geführte Weg des Helden, solange er läuft (vorlauf.ts: Begleiter gehen voraus). */
const vorlaeufe = new WeakMap<Phaser.Scene, Vorlauf>();

/** Setzt oder löscht (null) den Weg des Helden für die Begleiter. */
export function setzeVorlauf(szene: Phaser.Scene, v: Vorlauf | null): void {
  if (v) vorlaeufe.set(szene, v);
  else vorlaeufe.delete(szene);
}

/** Der laufende Weg des Helden, oder undefined. */
export function vorlaufVon(szene: Phaser.Scene): Vorlauf | undefined {
  return vorlaeufe.get(szene);
}

/** Trägt einen Weg mit seinem Zielfeld ein. Ausgabe: gibt das Feld wieder frei (am Ziel). */
export function reserviere(
  szene: Phaser.Scene,
  wer: Phaser.GameObjects.Sprite,
  ende: Feld,
): () => void {
  const alle = unterwegs.get(szene) ?? new Map<Phaser.GameObjects.Sprite, Unterwegs>();
  const eintrag: Unterwegs = { ende };
  unterwegs.set(szene, alle.set(wer, eintrag));
  return () => void (alle.get(wer) === eintrag && alle.delete(wer));
}

/** Die Zielfelder der laufenden Wege außer dem von `ausser`. */
export function reservierteFelder(szene: Phaser.Scene, ausser: Phaser.GameObjects.Sprite): Feld[] {
  return [...(unterwegs.get(szene) ?? [])].flatMap(([s, u]) => (s === ausser ? [] : [u.ende]));
}

/** Wer gerade einen Weg geht: Ihr jetziges Feld wird frei, ihr Zielfeld ist reserviert. */
export function gehtGerade(szene: Phaser.Scene, wer: Phaser.GameObjects.Sprite): boolean {
  return unterwegs.get(szene)?.has(wer) === true;
}

/**
 * Trägt die Bahn eines Wegs ein (Punkte ohne den Start, Tempo in Pixeln je Sekunde) und gibt zurück,
 * wie viele Millisekunden er später starten muss, damit er keinen laufenden Weg kreuzt.
 */
export function starteBahn(
  szene: Phaser.Scene,
  wer: Phaser.GameObjects.Sprite,
  punkte: readonly { x: number; y: number }[],
  tempo: number,
): number {
  const jetzt = szene.time.now;
  const alle = unterwegs.get(szene);
  const andere = [...(alle ?? [])].flatMap(([s, u]) =>
    s !== wer && u.bahn && endeVon(u.bahn) > jetzt ? [u.bahn] : [],
  );
  const bahn = { punkte: [{ x: wer.x, y: wer.y }, ...punkte], tempo, ab: jetzt };
  const d = verzug(bahn, andere);
  const eintrag = alle?.get(wer);
  if (eintrag) eintrag.bahn = { ...bahn, ab: jetzt + d };
  return d;
}

/**
 * Punkte der sichtbaren Figuren mit Namen, ohne Held, Begleiter (gehen voraus, vorlauf.ts) und den
 * Geist Ambrose („begleiter:“, sperrt keinen Weg); vor beiden wartete der Held sonst (Steg, Bus).
 */
export function figurenpunkte(
  szene: Phaser.Scene,
  held: Phaser.GameObjects.Sprite,
): { x: number; y: number }[] {
  return szene.children.list.flatMap((k) =>
    k instanceof Phaser.GameObjects.Sprite &&
    k !== held &&
    k.name &&
    !/^(gefolge|begleiter):/.test(k.name) &&
    k.visible &&
    k.alpha > 0
      ? [{ x: k.x, y: k.y }]
      : [],
  );
}
