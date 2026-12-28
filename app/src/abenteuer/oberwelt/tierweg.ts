/**
 * Tiere am Boden im Weg (Befund des Autors, 25.11.2026: „Tiere laufen manchmal auf menschliche
 * Figuren drauf, als säßen sie auf dem Schoß der Person“): Kollision gegen Menschen, Verscheuchen
 * und Ausweichen, wenn der Held gegen ein Tier drängt.
 *
 * Warum: Tiere haben keinen Physikkörper (Leistung, Auftrag Runde 7) und liefen ihren Weg von
 * `von` nach `bis` blind; nur die Flucht fragte die Sperrkarte. Jetzt meiden sie Felder mit dem
 * Helden, Figuren, Statisten, anderen Tieren am Boden und mit Sitz- oder Liegestellen (Stuhl, Bank,
 * Bett). Weil sie damit selbst im Weg stehen können, gibt es „Verscheuchen“ (Aktionsknopf) und das
 * Ausweichen nach einer Sekunde Drängen: Ein Tier versperrt nie auf Dauer den Weg (Wunsch des Autors,
 * 10.11.2026, für alle Figuren).
 * Rolle im Gesamtbild: Reine Logik; belebungsbewegung.ts fragt `versperrt` im Schritt,
 * belebungsschicht.ts hält eine `Tierweg` mit den festen Feldern der Karte, Oberwelt.tsx zeigt den
 * Knopf (useVerscheuchen.ts).
 * Abhängigkeiten: belebung.ts (Typen), belebungsbewegung.ts (Bewegung, Umgebung).
 * Beispiel: Katze auf (4, 24), Held auf (4, 23) mit Blick nach unten → „Verscheuchen“; die Katze
 * läuft 2 bis 4 Felder nach unten oder zur Seite auf ein freies Feld.
 */
import type { Belebung, Feld } from "./belebung";
import type { Bewegung, Umgebung } from "./belebungsbewegung";
import { ANSTOSS_S, brauchtAbstand, grossesTierVor, istGross, mitAbstand } from "./grosstiere";
import type { Richtung } from "./szene";

/** Tempo eines verscheuchten Tiers in Kacheln je Sekunde (auch Tiere, die sonst nur sitzen). */
export const VERSCHEUCH_TEMPO = 4;
/** So weit läuft ein verscheuchtes Tier höchstens und mindestens (Kacheln); eng: ein Feld. */
const WEITE_HOECHSTENS = 4;
const WEITE_MINDESTENS = 2;
const WEITE_ENG = 1;
/** Findet ein Tier gar kein freies Feld, lässt es den Helden so lange durch (Sekunden). */
export const DURCHLASS_S = 3;
/** So lange drängt der Held gegen ein Tier, bis es von selbst ausweicht (Sekunden). */
export const DRAENGEN_S = 1;
/** Möbelarten, deren Felder Tiere nicht betreten (Sitz- und Liegestellen, sitzplatz.ts). */
const RUHEARTEN = ["stuhl", "bank", "sessel", "sofa", "hocker", "couch", "bett"];

const VOR: Readonly<Record<Richtung, Feld>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};

/** Ein Tier am Boden? (Flieger sitzen auf Dach und Baum, Schwimmer im Wasser.) */
export function amBoden(v: Pick<Belebung, "typ" | "verhalten">): boolean {
  return v.typ === "tier" && v.verhalten !== "fliegen" && v.verhalten !== "schwimmen";
}

/**
 * Steht dieses Tier gerade am Boden? Tiere am Boden immer; Vögel (Verhalten „fliegen“: Tauben,
 * Spatzen), solange sie sitzen oder picken. Nur im Flug dürfen sie über Figuren hinweg (Befund des
 * Autors, 25.11.2026 abends: eine Taube stand genau auf Juno an der Bushaltestelle).
 */
export function amBodenJetzt(
  v: Pick<Belebung, "typ" | "verhalten">,
  b: Pick<Bewegung, "ziel" | "fliegt">,
) {
  if (b.fliegt === true) return false; // aufgeflogen (auffliegen.ts)
  return amBoden(v) || (v.typ === "tier" && v.verhalten === "fliegen" && b.ziel === null);
}

/** Ist die Sperre des Tiers gegen den Helden gerade aus (eingeklemmt oder im Flug)? */
export function sperreAus(
  v: Pick<Belebung, "verhalten">,
  b: Pick<Bewegung, "ziel" | "durchlass" | "fliegt">,
) {
  const fliegt = b.fliegt === true || (v.verhalten === "fliegen" && b.ziel !== null);
  return Boolean(b.durchlass) || fliegt;
}

/** Bis so weit sucht ein Tier ein freies Feld, wenn sein Ziel auf einem Menschen oder Sitz liegt. */
const AUSWEICHRADIUS = 2;

/**
 * Das nächste Feld um `feld` ohne Menschen, Sitz oder Helden (Ring für Ring bis AUSWEICHRADIUS);
 * Tiere am Boden nur auf freie Felder, Vögel auch auf Dach oder Mauer. Keins → null.
 * Beispiel: Ziel der Tauben (54, 24) ist Junos Feld → (53, 24) oder ein anderes Nachbarfeld.
 */
export function landeplatz(
  feld: Feld,
  fliegt: boolean,
  mensch: (x: number, y: number) => boolean,
  frei: (x: number, y: number) => boolean,
): Feld | null {
  for (let r = 1; r <= AUSWEICHRADIUS; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = feld.x + dx;
        const y = feld.y + dy;
        if (!mensch(x, y) && (fliegt || frei(x, y))) return { x, y };
      }
    }
  }
  return null;
}

function schluessel(f: Feld): string {
  return `${f.x},${f.y}`;
}

/** Vorausblick in Kacheln: eine halbe Kachel und ein Hauch, damit Runden das nächste Feld trifft. */
const VORAUS = 0.51;

/** Das Feld, das ein gehendes Tier als Nächstes betritt (in Laufrichtung); null im Stehen. */
export function naechstesFeld(b: Bewegung): Feld | null {
  if (!b.ziel) return null;
  const vor = VOR[b.richtung];
  return { x: Math.round(b.x + vor.x * VORAUS), y: Math.round(b.y + vor.y * VORAUS) };
}

/**
 * Muss dieses Tier warten, weil sein nächstes Feld belegt (Mensch, Tier, Sitz, Held) oder gesperrt
 * ist (Zaun, Mauer, Wasser, Möbel mit Kollision)? Gesperrte Felder prüft die App seit dem Befund des
 * Autors vom 29.11.2026 („Kühe außerhalb des Gatters und auf dem Zaun“): Bis dahin lief ein Tier
 * seinen Weg von `von` nach `bis` blind und mitten durch den Weidezaun. Jetzt wartet es davor und
 * kehrt um wie vor einem Menschen (schritt, WARTEN_HOECHSTENS). Schwimmer und Flieger fragt das
 * nicht; ihr Weg liegt im Wasser oder in der Luft (schwimmweg.py prüft die Schwimmer). Felder unter
 * einem Fahrzeug (`verkehr`) gelten seit 19.12.2026 für alle außer Fliegern und Schwimmern (Ente unter der
 * Brücke), auch für Statisten:
 * Sie warten davor und kehren nach WARTEN_HOECHSTENS um; das Fahrzeug wartet seinerseits.
 * Beispiel: Pferd auf (28, 22) mit Ziel (30, 22), Zaun auf (29, 22) → true.
 */
export function versperrt(
  b: Bewegung,
  v: Pick<Belebung, "typ" | "verhalten" | "rad">,
  u: Umgebung,
): boolean {
  const feld = naechstesFeld(b);
  if (!feld) return false;
  const hier = { x: Math.round(b.x), y: Math.round(b.y) };
  if (feld.x === hier.x && feld.y === hier.y) return false;
  // Vor einem Fahrzeug warten alle, die gehen, auch Statisten (Befund des Autors 19.12.2026).
  const amWasserOderInDerLuft = v.verhalten === "fliegen" || v.verhalten === "schwimmen";
  if (!amWasserOderInDerLuft && u.verkehr?.(feld.x, feld.y) === true) return true;
  // Ein Radfahrer fährt nicht durch Leute (28.12.2026); Statisten zu Fuß gehen aneinander vorbei.
  if (v.rad && u.belegt?.(feld.x, feld.y) === true) return true;
  if (!amBoden(v)) return false;
  return !u.frei(feld.x, feld.y) || u.belegt?.(feld.x, feld.y) === true;
}

/**
 * Ziel weg vom Helden, 2 bis 4 Felder: geradeaus weg, sonst zu den Seiten; jedes Feld des Wegs frei.
 * Die erste Weite kommt aus dem Zufall, dann wird kürzer gesucht; zuletzt ein Feld zur Seite oder
 * weg (eng zwischen Laterne, Zaun und Stühlen: der Hund vor der Veranda in Maple Falls). Kein Ziel
 * → null (dann lässt das Tier den Helden durch, `scheuche`).
 * `seitlich`: zuerst ein oder zwei Felder zur Seite (große Tiere). Geradeaus weg liefen die Pferde an
 * der Landstraße immer wieder vor ihm her, er kam erst nach fünf Sekunden an ihnen vorbei.
 */
export function verscheuchziel(
  b: Pick<Bewegung, "x" | "y">,
  held: Feld,
  frei: (x: number, y: number) => boolean,
  zufall: () => number,
  seitlich = false,
): Feld | null {
  const start = { x: Math.round(b.x), y: Math.round(b.y) };
  const dx = start.x - Math.round(held.x);
  const dy = start.y - Math.round(held.y);
  const weg =
    Math.abs(dx) >= Math.abs(dy)
      ? { x: Math.sign(dx) || 1, y: 0 }
      : { x: 0, y: Math.sign(dy) || 1 };
  const richtungen = [weg, { x: weg.y, y: weg.x }, { x: -weg.y, y: -weg.x }];
  const bei = (r: Feld, n: number) => ({ x: start.x + r.x * n, y: start.y + r.y * n });
  const begehbar = (f: Feld) => frei(f.x, f.y);
  // Zuerst zu der Seite, zu der es schon versetzt steht: Der lange Körper ist dort schneller fort.
  const versatz = (r: Feld) => (b.x - held.x) * r.x + (b.y - held.y) * r.y;
  const seiten = richtungen.slice(1).sort((p, q) => versatz(q) - versatz(p));
  for (const r of seitlich ? seiten : []) {
    if (!begehbar(bei(r, WEITE_ENG))) continue;
    return begehbar(bei(r, WEITE_MINDESTENS)) ? bei(r, WEITE_MINDESTENS) : bei(r, WEITE_ENG);
  }
  const spanne = WEITE_HOECHSTENS - WEITE_MINDESTENS + 1;
  const erste = WEITE_MINDESTENS + Math.floor(zufall() * spanne);
  for (let i = 0; i < spanne; i++) {
    const weite = WEITE_MINDESTENS + ((erste - WEITE_MINDESTENS + spanne - i) % spanne);
    for (const r of richtungen) {
      let offen = true;
      for (let s = 1; s <= weite && offen; s++) offen = frei(start.x + r.x * s, start.y + r.y * s);
      if (offen) return { x: start.x + r.x * weite, y: start.y + r.y * weite };
    }
  }
  const eng = richtungen.find((r) => frei(start.x + r.x * WEITE_ENG, start.y + r.y * WEITE_ENG));
  return eng ? { x: start.x + eng.x * WEITE_ENG, y: start.y + eng.y * WEITE_ENG } : null;
}

/** Blickrichtung vom Tier zum Ziel, auf der Achse, die geheZu zuerst läuft (erst x, dann y). */
function richtungZu(b: Pick<Bewegung, "x" | "y">, ziel: Feld): Richtung {
  const dx = ziel.x - Math.round(b.x);
  if (dx !== 0) return dx > 0 ? "rechts" : "links";
  return ziel.y > Math.round(b.y) ? "unten" : "oben";
}

/** Liegt das Ziel in der Richtung, in der der Held vor dem Tier steht (nicht zur Seite)? */
function laeuftVorher(b: Pick<Bewegung, "x" | "y">, held: Feld, ziel: Feld): boolean {
  const waagerecht = Math.abs(b.x - held.x) >= Math.abs(b.y - held.y);
  return waagerecht ? ziel.x !== Math.round(b.x) : ziel.y !== Math.round(b.y);
}

/**
 * Schickt das Tier zum Ziel weg vom Helden. Es dreht sich sofort zum Ziel: Mit dem alten Blick
 * prüfte `versperrt` das Feld des Helden oder den Stein dahinter, das Tier wartete und kehrte auf
 * seinen alten Weg zurück (Befund des Autors, 4.12.2026: Hase zwischen Held und Stein blieb stehen).
 * Findet es kein freies Feld, lässt es den Helden DURCHLASS_S Sekunden durch; false.
 */
export function scheuche(
  b: Bewegung,
  held: Feld,
  frei: (x: number, y: number) => boolean,
  zufall: () => number,
  seitlich = false,
) {
  const ziel = verscheuchziel(b, held, frei, zufall, seitlich);
  // Ein großes Tier läuft nur einmal geradeaus vor ihm her, dann lässt es ihn durch: In der engen
  // Weide an der Landstraße dauerte es sonst fünf Sekunden (Herdenprobe 22.12.2026).
  const geradeaus = seitlich && ziel !== null && laeuftVorher(b, held, ziel);
  if (!ziel || (geradeaus && b.liefVorher)) {
    b.durchlass = DURCHLASS_S;
    b.liefVorher = false;
    return false;
  }
  b.liefVorher = geradeaus;
  b.ziel = ziel;
  b.richtung = richtungZu(b, ziel);
  b.flieht = true;
  b.verscheucht = true;
  b.pause = 0;
  b.wartet = 0;
  return true;
}

/** Das Tier am Boden direkt vor dem Helden (auf der Kachel in Blickrichtung oder auf seiner). */
export function tierVor<T extends { readonly v: Belebung; readonly b: Bewegung }>(
  held: Feld,
  blick: Richtung,
  tiere: readonly T[],
): T | null {
  const h = { x: Math.round(held.x), y: Math.round(held.y) };
  const vor = { x: h.x + VOR[blick].x, y: h.y + VOR[blick].y };
  return (
    tiere.find((t) => {
      if (!amBodenJetzt(t.v, t.b)) return false;
      const f = { x: Math.round(t.b.x), y: Math.round(t.b.y) };
      return (f.x === vor.x && f.y === vor.y) || (f.x === h.x && f.y === h.y);
    }) ?? null
  );
}

/** Kacheln der Sitz- und Liegestellen und der Figuren einer Karte (für `belegt`). */
export function festeFelder(
  moebel: readonly {
    readonly x: number;
    readonly y: number;
    readonly angabe: { readonly breite: number; readonly hoehe: number; readonly art?: string };
  }[],
  figuren: readonly { readonly typ: string; readonly x: number; readonly y: number }[],
  kachel: number,
): Set<string> {
  const felder = new Set<string>();
  for (const m of moebel) {
    if (!RUHEARTEN.includes(m.angabe.art ?? "")) continue;
    for (let y = Math.floor(m.y / kachel); y * kachel < m.y + m.angabe.hoehe; y++) {
      for (let x = Math.floor(m.x / kachel); x * kachel < m.x + m.angabe.breite; x++)
        felder.add(`${x},${y}`);
    }
  }
  for (const f of figuren) if (f.typ === "figur") felder.add(schluessel(f));
  return felder;
}

/**
 * Die Tiere einer Szene im Weg: feste Felder der Karte, Drängen des Helden, Verscheuchen.
 * Hält den letzten Stand des Helden, damit der Aktionsknopf ohne eigene Rechnung fragen kann.
 */
export class Tierweg<T extends { readonly v: Belebung; readonly b: Bewegung }> {
  private feste = new Set<string>();
  private draengen = 0;
  private letzte: Umgebung | null = null;
  /** Felder mit Menschen, Sitzen und dem Helden aus dem letzten Bild (ohne Tiere). */
  private menschen = new Set<string>();

  /** `darsteller`: die Statisten und Tiere der Szene (belebungsschicht.ts). */
  constructor(private readonly darsteller: () => readonly T[]) {}

  setzeFeste(felder: ReadonlySet<string>): void {
    this.feste = new Set(felder);
  }

  /** Belegte Felder für Tiere: Held, feste Felder, alle anderen Menschen und Tiere am Boden. */
  belegt(held: Feld): (x: number, y: number) => boolean {
    const menschen = new Set(this.feste);
    menschen.add(schluessel({ x: Math.round(held.x), y: Math.round(held.y) }));
    const besetzt = new Set<string>();
    for (const d of this.darsteller()) {
      const feld = schluessel({ x: Math.round(d.b.x), y: Math.round(d.b.y) });
      if (d.v.typ === "statist") menschen.add(feld);
      else if (amBodenJetzt(d.v, d.b)) besetzt.add(feld);
    }
    this.menschen = menschen;
    return (x, y) => menschen.has(`${x},${y}`) || besetzt.has(`${x},${y}`);
  }

  /**
   * Tiere, die auf einem Feld mit Mensch, Sitz oder Held stehen oder dorthin wollen, suchen sich das
   * nächste freie Feld (landeplatz). So landet keine Taube auf Juno und keine Schar auf der Bank.
   * Schwimmer bleiben, wo sie sind (im Wasser steht kein Mensch).
   */
  private raeume(u: Umgebung): void {
    const mensch = (x: number, y: number) => this.menschen.has(`${x},${y}`);
    for (const d of this.darsteller()) {
      if (d.v.typ !== "tier" || d.v.verhalten === "schwimmen") continue;
      const ziel = d.b.ziel ?? { x: Math.round(d.b.x), y: Math.round(d.b.y) };
      if (!mensch(ziel.x, ziel.y)) continue;
      const platz = landeplatz(ziel, d.v.verhalten === "fliegen", mensch, u.frei);
      if (platz) d.b.ziel = platz;
    }
  }

  /**
   * Nach jedem Bild: merkt den Helden; drängt er länger als DRAENGEN_S gegen ein Tier (er geht und
   * blickt auf dessen Feld), weicht es aus; ein großes schon nach der Berührung (ANSTOSS_S).
   */
  nachBild(u: Umgebung, dt: number): void {
    this.letzte = u;
    this.raeume(u);
    const tier = this.tierVorHeld();
    if (!tier || u.heldGeht !== true || tier.b.verscheucht) {
      this.draengen = 0;
      return;
    }
    this.draengen += dt;
    if (this.draengen < (istGross(tier.v) ? ANSTOSS_S : DRAENGEN_S)) return;
    this.draengen = 0;
    scheuche(tier.b, u.held, this.umgebungFuer(tier, u).frei, u.zufall, brauchtAbstand(tier.v));
  }

  /** Die Umgebung dieses Tiers: große halten Abstand voneinander (grosstiere.ts), sonst `u`. */
  umgebungFuer(d: T, u: Umgebung): Umgebung {
    if (!brauchtAbstand(d.v)) return u;
    const andere = this.darsteller().filter((a) => a !== d && brauchtAbstand(a.v));
    return mitAbstand(
      u,
      d.b,
      andere.map((a) => a.b),
    );
  }

  /** Das Tier am Boden direkt vor dem Helden, nach dem letzten Bild; sonst null. */
  tierVorHeld(): T | null {
    const u = this.letzte;
    if (!u?.heldBlick) return null;
    const tiere = this.darsteller();
    // Zuerst das große Tier, an dem er wirklich hängt: Hinter einer Kuh, die ihn durchließ, stand
    // sonst die zweite, und ausweichen sollte immer wieder die erste (grosstiere.test.ts, Zaun).
    return grossesTierVor(u.held, u.heldBlick, tiere) ?? tierVor(u.held, u.heldBlick, tiere);
  }

  /** Verscheucht das Tier vor dem Helden (Aktionsknopf); false, wenn keins da ist oder kein Platz. */
  verscheuche(): boolean {
    const tier = this.tierVorHeld();
    const u = this.letzte;
    if (tier === null || u === null) return false;
    const { frei } = this.umgebungFuer(tier, u);
    return scheuche(tier.b, u.held, frei, u.zufall, brauchtAbstand(tier.v));
  }
}
