/**
 * Platz eines Begleiters (Juno, Mama) beim Helden: nie auf dem Feld des Helden oder einer anderen
 * Figur, sondern auf dem nächsten freien, erreichbaren Feld daneben.
 *
 * Warum (Spieltest Akt 1 aus Kindersicht, 7.12.2026, Bündel 1 „Figuren auf demselben Feld“): Juno
 * stand auf dem Feld des Helden (Steg, Foto 00312) und auf dem Feld von Mrs. Okafor (Archiv, Fotos
 * 705 bis 740). Zwei Ursachen: Das Gefolge zählte nur andere Begleiter als besetzt, und die Spur
 * (gefolge.ts) liefert nach dem Zurückgehen des Helden sein eigenes Feld als Ziel. Jetzt prüft der
 * Begleiter sein Spurfeld gegen alle Besetzten (Held, Figuren der Karte, reservierte Zielfelder
 * geführter Wege, andere Begleiter) und weicht sonst auf ein Feld neben dem Helden aus.
 * Rolle im Gesamtbild: reine Regeln ohne Phaser für oberwelt/gefolgeschicht.ts.
 * Abhängigkeiten: regeln/begleiter.ts (Felder neben dem Helden in der Reihenfolge der Vorliebe).
 */
import { begleiterfelder, nebenDemHelden, type Blick, type Kachelfeld } from "./begleiter";
import { senkrechtBesetzt, type Besetztfrage } from "./feldbelegung";

/** So viele Schritte weit sucht ein Begleiter um den Helden nach einem freien Feld. */
export const SUCHSCHRITTE = 3;
/** Ein Feld aus `begleiterfelder` gilt als nah, wenn es so viele Schritte entfernt ist (schräg: 2). */
const NAH_SCHRITTE = 2;

/** Gerade Nachbarn eines Felds für die Breitensuche. */
const NACHBARN: readonly Kachelfeld[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/** Prüft ein Feld der Karte. */
type Feldfrage = (x: number, y: number) => boolean;

const schluessel = (f: Kachelfeld): string => `${f.x},${f.y}`;

/**
 * Schritte vom Helden zu jedem begehbaren Feld bis `grenze` (Breitensuche in geraden Schritten),
 * in der Reihenfolge der Suche. Das Feld des Helden hat 0 Schritte, auch wenn es nicht begehbar ist.
 * Beispiel: freie Wiese, grenze 1 → Held mit 0, seine vier Nachbarn mit 1.
 */
export function schritteVom(
  held: Kachelfeld,
  begehbar: Feldfrage,
  grenze: number,
): Map<string, { readonly feld: Kachelfeld; readonly schritte: number }> {
  const gefunden = new Map([[schluessel(held), { feld: held, schritte: 0 }]]);
  let rand: Kachelfeld[] = [held];
  for (let schritte = 1; schritte <= grenze && rand.length > 0; schritte++) {
    const neu: Kachelfeld[] = [];
    for (const f of rand) {
      for (const d of NACHBARN) {
        const n = { x: f.x + d.x, y: f.y + d.y };
        if (gefunden.has(schluessel(n)) || !begehbar(n.x, n.y)) continue;
        gefunden.set(schluessel(n), { feld: n, schritte });
        neu.push(n);
      }
    }
    rand = neu;
  }
  return gefunden;
}

/**
 * Das freie Feld beim Helden, auf das ein Begleiter tritt: zuerst die Felder seitlich und schräg
 * hinter ihm (begleiterfelder, nie vor ihm: dort steht, mit wem er spricht), wenn sie frei und in
 * höchstens zwei Schritten erreichbar sind; sonst das nächste freie Feld der Breitensuche (auch vor
 * ihm). Eingaben: Feld und Blick des Helden, `frei` (begehbar und von niemandem besetzt),
 * `begehbar` (für den Weg dorthin; Figuren sperren ihn nicht, Begleiter haben keinen Körper).
 * Ausgabe: das Feld, oder null, wenn bis SUCHSCHRITTE nichts frei ist.
 * Beispiel: Held (5, 5) schaut nach oben, rechts steht Mrs. Okafor → (4, 5).
 */
export function freiesFeldBeim(
  held: Kachelfeld,
  blick: Blick,
  frei: Feldfrage,
  begehbar: Feldfrage,
): Kachelfeld | null {
  const schritte = schritteVom(held, begehbar, SUCHSCHRITTE);
  const nah = begleiterfelder(held, blick).find(
    (f) => frei(f.x, f.y) && (schritte.get(schluessel(f))?.schritte ?? Infinity) <= NAH_SCHRITTE,
  );
  if (nah) return nah;
  for (const { feld, schritte: s } of schritte.values()) {
    if (s > 0 && frei(feld.x, feld.y)) return feld;
  }
  return null;
}

/** Was ein Begleiter über seinen Platz weiß. */
export interface Folgelage {
  /** Sein Feld auf der Spur des Helden (gefolge.ts, Spur.ziel; auf einem Steg die andere Bahn). */
  readonly ziel: Kachelfeld;
  readonly held: Kachelfeld;
  readonly blick: Blick;
  /** Wo er gerade steht (Fußkachel). */
  readonly aktuell: Kachelfeld;
  /**
   * Nur wenn der Held steht (im Gespräch): wo andere stehen, der Held eingeschlossen. Dann meidet
   * der Begleiter Felder direkt über oder unter ihnen (regeln/feldbelegung.ts): Juno unter dem
   * Helden deckte in der Scheune seine Beine zu, Juno über Slick verschmolz mit ihm (Akt 2, 8.12.2026).
   */
  readonly andere?: Besetztfrage;
}

/**
 * Das Feld, auf das ein Begleiter geht: sein Spurfeld, wenn es frei ist und nicht das Feld des
 * Helden; sonst bleibt er, wo er steht, wenn das neben dem Helden und frei ist (kein Hin und Her);
 * sonst das freie Feld beim Helden (freiesFeldBeim). Ist nirgends etwas frei, das Spurfeld wie
 * bisher.
 * Steht der Held (`andere` gesetzt), gilt dasselbe zuerst nur für Felder, über und unter denen
 * niemand steht; erst wenn keines frei ist, wie oben. Dann nie das Feld des Helden oder das direkt
 * davor (verdecktHelden), solange irgendein anderes Feld beim Helden frei ist.
 * Beispiel: Der Held geht auf Junos Feld zurück; die Spur liefert sein Feld → Juno tritt seitlich
 * neben ihn. Mrs. Okafor steht auf Junos Spurfeld → Juno bleibt neben dem Helden.
 */
export function folgeziel(lage: Folgelage, frei: Feldfrage, begehbar: Feldfrage): Kachelfeld {
  const { held, andere } = lage;
  const feld = folgezielOhneSchutz(lage, frei, begehbar);
  if (!andere || !verdecktHelden(feld, held)) return feld;
  // Im Gespräch nie auf dem Feld des Helden oder direkt davor (Akt-2-Nachprüfung S2, 8.12.2026).
  const daneben: Feldfrage = (x, y) => frei(x, y) && !verdecktHelden({ x, y }, held);
  return freiesFeldBeim(held, lage.blick, daneben, begehbar) ?? feld;
}

/**
 * Deckte ein Begleiter auf diesem Feld den Helden zu? Auf seinem Feld oder direkt davor (eine Zeile
 * darunter, dort wird er über ihm gezeichnet). Warum (strenge Akt-2-Nachprüfung S2, 8.12.2026):
 * Juno stand im Gespräch auf oder vor dem Feld des Helden und verdeckte ihn.
 * Beispiel: Held (5, 5) → (5, 5) und (5, 6) ja, (4, 5) und (5, 4) nein.
 */
export function verdecktHelden(feld: Kachelfeld, held: Kachelfeld): boolean {
  return feld.x === held.x && (feld.y === held.y || feld.y === held.y + 1);
}

/** folgeziel ohne den Schutz des Helden im Gespräch (die bisherige Wahl). */
function folgezielOhneSchutz(lage: Folgelage, frei: Feldfrage, begehbar: Feldfrage): Kachelfeld {
  const { ziel, held, aktuell, andere } = lage;
  if (andere) {
    const passt: Feldfrage = (x, y) => frei(x, y) && !senkrechtBesetzt({ x, y }, andere);
    const ruhig = folgeziel({ ziel, held, blick: lage.blick, aktuell }, passt, begehbar);
    if (passt(ruhig.x, ruhig.y) && !(ruhig.x === held.x && ruhig.y === held.y)) return ruhig;
  }
  const istHeld = (f: Kachelfeld) => f.x === held.x && f.y === held.y;
  if (!istHeld(ziel) && frei(ziel.x, ziel.y)) return ziel;
  if (nebenDemHelden(aktuell, held) && frei(aktuell.x, aktuell.y)) return aktuell;
  return freiesFeldBeim(held, lage.blick, frei, begehbar) ?? ziel;
}
