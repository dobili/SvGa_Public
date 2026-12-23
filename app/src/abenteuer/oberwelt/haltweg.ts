/**
 * Der Weg eines Story-Fahrzeugs bis zu seinem Halt und wer dort im Weg steht (fahrzeugregie.ts).
 *
 * Warum (Messung des Verifizierers 22.12.2026, Fernbus Ironwood): Held, Mama und Juno warteten auf der
 * Fahrbahn. Der Bus hielt 8,5 Felder vor seinem Halt vor ihnen, nur seine Nase war im Bild, und die
 * Zeile hing bis zur Frist von 20 Sekunden, weil die Gruppe ihrerseits auf den Bus wartete. Jetzt
 * tritt die Gruppe neben die Fahrbahn, sobald das Fahrzeug kommt, und es erreicht seinen Halt.
 *
 * - `haltewegVon` rechnet, welche Punkte im Weg liegen: die Spur vor der Front (dort bremst
 *   verkehr.ts, hindernis) und die Grundrisse der Wagen bis zum Halt (fahrzeugkoerper.ts, trifft).
 * - `raeumeHalteweg` schickt Held, Begleiter und Mitfahrende auf das nächste freie Feld daneben,
 *   lieber auf den Gehweg als auf die andere Spur. Andere Figuren gehen nur, wenn sie in der Spur
 *   stehen: Wer an der Haltestelle wartet (Edna), bleibt, wo er ist.
 * Rolle im Gesamtbild: Hilfe der Fahrzeugregie, Wege über fuehrungsschicht.ts.
 * Abhängigkeiten: Phaser, fahrbahn.ts, fahrzeuggrundriss.ts, fuehrungsschicht.ts, gefuehrterweg.ts,
 * heldkoerper.ts, verkehr.ts.
 */
import Phaser from "phaser";
import type { Feld } from "./belebung";
import { GEHALTEN } from "./begleiterweg";
import type { Fahrbahn } from "./fahrbahn";
import {
  eindringtiefe,
  FIGURENSPIEL_PX,
  fusskoerper,
  ueberschneiden,
  type Rechteck,
} from "./fahrzeuggrundriss";
import { fuehre, type Fuehrungszugang } from "./fuehrungsschicht";
import { blickZu, wegZu } from "./gefuehrterweg";
import { fusskachel } from "./heldkoerper";
import { ANFAHRFREI, feldVon, VORSCHAU, type Fahrzeug } from "./verkehr";
import { lageBei } from "./verkehrsroute";

/** Abstand der Stichproben entlang der Route (Felder). */
const STICHPROBE = 0.5;
/** Mitte einer Kachel. */
const MITTE = 0.5;
/** So weit (Felder) tritt jemand höchstens zur Seite. */
const SEITE_HOECHSTENS = 5;
/** So oft sieht die Regie nach, ob wieder jemand im Weg steht (ms). */
const NACHSEHEN_MS = 200;

/** Länger (ms) wartet niemand auf einen Schritt zur Seite: Das Gespräch geht weiter. */
const SCHRITT_FRIST_MS = 4000;

/** Wartet auf alle Wege, höchstens SCHRITT_FRIST_MS: Ein abgebrochener Weg meldet sich nie. */
function mitFrist(wege: Iterable<Promise<void> | undefined>): Promise<unknown> {
  const frist = new Promise((fertig) => setTimeout(fertig, SCHRITT_FRIST_MS));
  return Promise.race([Promise.all(wege), frist]);
}

/** Was auf dem Weg eines Fahrzeugs bis zum Halt liegt. */
export interface Halteweg {
  /** Liegt das Feld in der Spur, vor der das Fahrzeug bremst? */
  spur(f: Feld): boolean;
  /** Träfe ein Wagen diesen Körper (Kartenpixel) um mehr als `spiel` Pixel? */
  trifft(koerper: Rechteck, spiel: number): boolean;
  /** Liegt das Feld auf einer Fahrbahn (auch der anderen Spur)? */
  strasse(f: Feld): boolean;
}

/**
 * Der Halteweg eines Fahrzeugs von seiner Lage bis zum Halt; ohne Halt (abgebrochen, es fährt
 * vorbei) das Stück gleich vor ihm.
 * Eingaben: Fahrzeug, seine Grundrisse je Strecke (verkehrsschicht.ts), Fahrbahnen, Kachelgröße.
 * Beispiel: Fernbus Ironwood nach links auf Reihe 29, Halt (13,29) → Spur von der Front bis Spalte 7.
 */
export function haltewegVon(
  f: Fahrzeug,
  grundrisse: (strecke: number) => readonly Rechteck[],
  fahrbahnen: readonly Fahrbahn[],
  k: number,
): Halteweg {
  const spur = new Set<string>();
  const flaechen: Rechteck[] = [];
  const front = f.laenge / 2 + VORSCHAU + ANFAHRFREI + 1;
  const halt = f.haltBei ?? f.strecke + front;
  for (let s = f.strecke; s <= halt + front; s += STICHPROBE) {
    const feld = feldVon(lageBei(f.route, s));
    spur.add(`${feld.x},${feld.y}`);
    if (s <= halt) flaechen.push(...grundrisse(s));
  }
  if (f.haltBei !== null) flaechen.push(...grundrisse(halt));
  return {
    spur: (p) => spur.has(`${p.x},${p.y}`),
    trifft: (koerper, spiel) =>
      flaechen.some((g) => ueberschneiden(g, koerper) && eindringtiefe(g, koerper) > spiel),
    strasse: (p) => fahrbahnen.some((b) => aufFahrbahn(b, p, k)),
  };
}

/** Liegt die Mitte des Felds zwischen den Bordsteinen der Fahrbahn? */
function aufFahrbahn(b: Fahrbahn, p: Feld, k: number): boolean {
  const [entlang, quer] = b.a === "w" ? [p.x, p.y] : [p.y, p.x];
  const [von, bis] = b.a === "w" ? [b.oben, b.unten] : [b.links, b.rechts];
  const mitte = (quer + MITTE) * k;
  return entlang >= b.von && entlang <= b.bis && mitte > (von ?? 0) && mitte < (bis ?? 0);
}

/**
 * Das nächste Feld neben dem Halteweg, das zu Fuß erreichbar ist: zuerst neben der Straße, sonst
 * auf der anderen Spur; null, wenn es keines gibt.
 * Eingaben: Feld der Person, begehbar, was im Weg liegt, Straße.
 * Beispiel: Held auf (20,29), Bus auf Reihe 29, Gehweg Reihe 28 → (20,28) oder, wenn der Wagen über
 * den Bordstein ragt, (20,27).
 */
export function seitenfeld(
  hier: Feld,
  frei: Fuehrungszugang["frei"],
  imWeg: (f: Feld) => boolean,
  strasse: (f: Feld) => boolean,
): Feld | null {
  const daneben: Feld[] = [];
  for (let y = hier.y - SEITE_HOECHSTENS; y <= hier.y + SEITE_HOECHSTENS; y++)
    for (let x = hier.x - SEITE_HOECHSTENS; x <= hier.x + SEITE_HOECHSTENS; x++)
      if (frei(x, y) && !imWeg({ x, y })) daneben.push({ x, y });
  for (const ziele of [daneben.filter((f) => !strasse(f)), daneben]) {
    const weg = ziele.length > 0 ? wegZu(hier, ziele, frei) : null;
    const ende = weg?.at(-1);
    if (ende && weg && weg.length <= SEITE_HOECHSTENS + 1) return ende;
  }
  return null;
}

/** Eine Person auf der Karte, die im Weg stehen kann. */
interface Person {
  /** Name für `#gehe` („held“, „juno“). */
  readonly wer: string;
  readonly sprite: Phaser.GameObjects.Sprite;
  /** Gehört zur Gruppe (Held, Begleiter, Mitfahrende): macht auch neben der Spur Platz. */
  readonly gruppe: boolean;
}

const GEFOLGE = "gefolge:";
const GEIST = "begleiter:";

/** Held, Begleiter und Figuren der Karte, die sichtbar sind (der Geist steht niemandem im Weg). */
function personen(z: Fuehrungszugang, mitfahrende: readonly string[]): Person[] {
  const liste: Person[] = z.held.alpha > 0 ? [{ wer: "held", sprite: z.held, gruppe: true }] : [];
  for (const kind of z.szene.children.list) {
    if (!(kind instanceof Phaser.GameObjects.Sprite) || kind === z.held || !kind.name) continue;
    if (!kind.visible || kind.alpha <= 0 || kind.name.startsWith(GEIST)) continue;
    const begleiter = kind.name.startsWith(GEFOLGE);
    const wer = begleiter ? kind.name.slice(GEFOLGE.length) : kind.name;
    liste.push({ wer, sprite: kind, gruppe: begleiter || mitfahrende.includes(wer) });
  }
  return liste;
}

/**
 * Felder, auf denen schon jemand steht, auch der Geist: Die Wegsuche (fuehrungsschicht.ts, freiFuer)
 * lässt niemanden auf sein Feld, und der Held blieb deshalb auf der Fahrbahn (Ambrose auf (17,28)).
 * `ohne`: diese Figuren zählen nicht.
 */
export function besetzteFelder(
  z: Fuehrungszugang,
  ohne: readonly Phaser.GameObjects.Sprite[] = [],
): Set<string> {
  const felder = new Set<string>();
  if (!ohne.includes(z.held)) felder.add(schluessel(fusskachel(z.held, z.kachel)));
  for (const kind of z.szene.children.list) {
    if (!(kind instanceof Phaser.GameObjects.Sprite) || !kind.name || !kind.visible) continue;
    if (kind.alpha > 0 && !ohne.includes(kind)) felder.add(schluessel(fusskachel(kind, z.kachel)));
  }
  return felder;
}

/** Körper der Person, als stünde ihr Punkt auf (x, y): der Held mit seinem Körper (auch auf dem Rad). */
function koerperAuf(p: Person, x: number, y: number): Rechteck {
  const b = p.wer === "held" ? p.sprite.body : null;
  if (!(b instanceof Phaser.Physics.Arcade.Body)) return fusskoerper({ x, y });
  return { x: b.x + x - p.sprite.x, y: b.y + y - p.sprite.y, breite: b.width, hoehe: b.height };
}

/** Was die Regie vom Fahrzeug und der Szene braucht. */
export interface Raeumung {
  readonly events: Phaser.Events.EventEmitter;
  readonly fahrzeug: Fahrzeug;
  /** Der Halteweg jetzt (verkehrsschicht.ts); er wird kürzer, während das Fahrzeug kommt. */
  readonly halteweg: () => Halteweg | null;
  readonly mitfahrende: readonly string[];
  /** Das Fahrzeug hält nicht mehr (abgebrochen): nur Begleiter räumen, den Helden steuert der Spieler. */
  readonly vorbei?: boolean;
}

/**
 * Hält den Weg bis zum Halt frei, bis `beende` gerufen wird: Wer darin steht (nicht, wer gerade
 * geht), tritt zur Seite und schaut zum Fahrzeug. Sieht alle NACHSEHEN_MS nach, weil eine Figur mit
 * `#gehe` in derselben Zeile erst später neben dem Helden steht (Mama in Ironwood).
 * Ausgabe: `beende`, erfüllt, wenn alle angefangenen Schritte zur Seite fertig sind.
 */
export function raeumeHalteweg(z: Fuehrungszugang, r: Raeumung): () => Promise<void> {
  const unterwegs = new Map<string, Promise<void>>();
  const zuletzt = new Map<string, string>();
  const unerreichbar = new Set<string>(); // dorthin ging der Weg nicht (Statist, Tier auf dem Feld)
  let naechstes = 0;
  const pruefe = () => {
    const f = r.fahrzeug;
    const kommt = r.vorbei === true || (f.haltBei !== null && f.strecke < f.haltBei);
    if (Date.now() < naechstes || !kommt) return;
    naechstes = Date.now() + NACHSEHEN_MS;
    const weg = r.halteweg();
    if (!weg) return;
    const vergeben = new Set([...besetzteFelder(z), ...unerreichbar]);
    for (const p of personen(z, r.mitfahrende)) {
      if (r.vorbei === true && !p.sprite.name.startsWith(GEFOLGE)) continue;
      const ort = `${p.sprite.x},${p.sprite.y}`;
      const steht = zuletzt.get(p.wer) === ort;
      zuletzt.set(p.wer, ort);
      if (!steht || unterwegs.has(p.wer)) continue;
      const ziel = platzNeben(z, p, weg, vergeben);
      if (!ziel) continue;
      vergeben.add(schluessel(ziel));
      const blick = blickZu(ziel, fusskachel(p.sprite, z.kachel));
      const auftrag = { wer: p.wer, ziel: { feld: ziel, ...(blick ? { blick } : {}) } };
      unterwegs.set(
        p.wer,
        fuehre(z, auftrag).finally(() => {
          unterwegs.delete(p.wer);
          if (`${p.sprite.x},${p.sprite.y}` === ort) unerreichbar.add(schluessel(ziel));
        }),
      );
    }
  };
  r.events.on("update", pruefe);
  return async () => {
    r.events.off("update", pruefe);
    if (unterwegs.size > 0) await mitFrist(unterwegs.values());
  };
}

/** So weit (Felder) am Helden vorbei muss das Fahrzeug sein, bis die Begleiter ihm wieder folgen. */
const VORBEI_FELDER = 6;
/** Länger (ms) halten die Begleiter den Weg nicht frei. */
const VORBEI_FRIST_MS = 15_000;

/**
 * Nach „Abbrechen“: Das Fahrzeug hält nicht mehr, es fährt vorbei, und die Begleiter bleiben so lange
 * neben der Fahrbahn. Warum (Kameraprobe 23.12.2026, Fernbus Crossroads): Mit dem Dialog endete das
 * Räumen, Mama ging an ihren Platz beim Helden zurück, mitten auf die Spur, und der Bus stand über 20
 * Sekunden vor ihr. `faehrt` sagt, ob es das Fahrzeug noch gibt; läuft der Held fort, folgen sie ihm.
 */
export function lassVorbei(z: Fuehrungszugang, r: Raeumung, faehrt: () => boolean): void {
  const beende = raeumeHalteweg(z, { ...r, vorbei: true });
  const beginn = Date.now();
  const hier = { x: z.held.x, y: z.held.y };
  const pruefe = () => {
    const l = lageBei(r.fahrzeug.route, r.fahrzeug.strecke - r.fahrzeug.laenge / 2);
    const vor = { x: Math.cos(l.winkel), y: Math.sin(l.winkel) };
    const [dx, dy] = [l.x - z.held.x / z.kachel, l.y - z.held.y / z.kachel];
    const vorbei = dx * vor.x + dy * vor.y > VORBEI_FELDER;
    const gelaufen = Math.hypot(z.held.x - hier.x, z.held.y - hier.y) > VORBEI_FELDER * z.kachel;
    if (!vorbei && !gelaufen && faehrt() && Date.now() - beginn < VORBEI_FRIST_MS) return;
    r.events.off("update", pruefe);
    void beende().then(() => {
      for (const kind of z.szene.children.list)
        if (kind.name.startsWith(GEFOLGE)) kind.setData(GEHALTEN, false);
    });
  };
  r.events.on("update", pruefe);
}

/**
 * Nach dem Aussteigen (Ankunft im Fahrzeug, fahrzeugregie.ts): Wer von der Gruppe noch im Weg des
 * Fahrzeugs oder auf der Fahrbahn steht, geht auf den Gehweg. Warum (Verifizierer 22.12.2026,
 * Raststätte vor der Glasbrücke): Der Held stand auf der Fahrbahn vor dem Bus, Juno im Bus.
 * Ohne Gehweg in der Nähe bleiben alle, wo sie sind. Ausgabe: erfüllt, wenn alle angekommen sind.
 */
export async function tretenZurSeite(
  z: Fuehrungszugang,
  weg: Halteweg,
  gruppe: readonly string[],
): Promise<void> {
  const vergeben = besetzteFelder(z);
  await mitFrist(
    personen(z, gruppe).map((p) => {
      const hier = fusskachel(p.sprite, z.kachel);
      if (!p.gruppe || (!weg.strasse(hier) && !weg.spur(hier))) return undefined;
      const ziel = platzNeben(z, p, weg, vergeben, true);
      if (!ziel || weg.strasse(ziel)) return undefined;
      vergeben.add(schluessel(ziel));
      return fuehre(z, { wer: p.wer, ziel: { feld: ziel } });
    }),
  );
}

const schluessel = (f: Feld): string => `${f.x},${f.y}`;

/** Steht die Person im Halteweg (oder `immer`), das Feld, auf das sie zur Seite tritt; sonst null. */
function platzNeben(
  z: Fuehrungszugang,
  p: Person,
  weg: Halteweg,
  vergeben: ReadonlySet<string>,
  immer = false,
): Feld | null {
  // Der Held zählt für das Fahrzeug bei jeder Berührung, die übrigen erst ab FIGURENSPIEL_PX.
  const spiel = p.wer === "held" ? 0 : FIGURENSPIEL_PX;
  const hier = fusskachel(p.sprite, z.kachel);
  const steckt = p.gruppe && weg.trifft(koerperAuf(p, p.sprite.x, p.sprite.y), spiel);
  if (!immer && !weg.spur(hier) && !steckt) return null;
  const mitte = (n: number) => (n + MITTE) * z.kachel;
  const imWeg = (f: Feld) =>
    vergeben.has(schluessel(f)) ||
    weg.spur(f) ||
    weg.trifft(koerperAuf(p, mitte(f.x), mitte(f.y)), spiel);
  return seitenfeld(hier, z.weg ?? z.frei, imWeg, (f) => weg.strasse(f));
}
