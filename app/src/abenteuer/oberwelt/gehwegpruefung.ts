/**
 * Prüfung der geführten Wege (`#gehe`) auf den echten Karten: Rechnet jeden Moment aus
 * gehmomente.json (pipeline/abenteuer/gehweg.py) mit der Wegfindung der App durch und meldet, wo
 * der Held hängt, sein Blick flackert, Wege einander überlappen oder Figuren durch Möbel gehen.
 *
 * Warum (Befund des Autors, 7.12.2026, Spieltest P7): „Bitte bei all solchen Momenten im Spiel mal
 * checken, wie es aussieht, und überarbeiten, falls es hakt.“ Zwei Verfahren werden gerechnet:
 * - „alt“: wie bis 7.12.2026 (erster kürzester Weg der Breitensuche, gerade Strecken von Standpunkt
 *   zu Standpunkt, Held wählt die Achse nach dem Abstand > 1,5 Pixel, Statisten nicht besetzt);
 * - „neu“: wie heute (ruhigerweg.ts, wegpunkte.ts, heldfuehrung.ts, Statisten besetzt).
 * Befunde:
 * - haengt: kein Weg zum Ziel (die Figur bleibt stehen), oder der Held stößt an eine Sperre
 *   (Strecke nicht frei: Er hängt, bis die Führung ihn weiterrückt).
 * - umweg: Weg länger als UMWEG_FAKTOR × Luftlinie in Kacheln plus UMWEG_ZUSCHLAG.
 * - flackert: Der Blick des Helden kehrt nach weniger als KURZ_PX zurück, oder er wechselt auf
 *   TREPPE_STUFEN Feldern hintereinander (Treppe).
 * - durch_moebel: Eine Figur geht über gesperrte Zellen (Möbel, Wand) außer beim Aufstehen.
 * - ueberlappt: Zwei Wege derselben Zeile kommen sich zugleich näher als ein Fußkörper.
 * Gewissheit: Figuren mit Bedingung zählen als anwesend (der schlimmste Fall), Tagesabläufe und
 * Begleiter kennt die Prüfung nicht (die App weicht ihnen beim Gehen aus, heldfuehrung.ts,
 * gefolgeschicht.ts).
 * Rolle im Gesamtbild: Logik für gehweg.karten.test.ts (Dauertest) und den Messlauf dort.
 * Abhängigkeiten: begehbar.ts, mittenkacheln.ts, ausloeserebene.ts, gefuehrterweg.ts,
 * wegpunkte.ts, standlage.ts, heldkoerper.ts.
 */
import { liesAusloeser, type Ausloeser } from "./ausloeserebene";
import { sperrkacheln, type Sperrangabe, type Tiledkarte } from "./begehbar";
import { endfelder, wegZu, type Blick, type Feld } from "./gefuehrterweg";
import { punktFreiFuerKoerper, gangAlt, wegAlt } from "./gehwegalt";
import { sperrzellen, standlagenKarte } from "./mittenkacheln";
import { kachelpunkt, type Begehbar, type Ort, type Standlagen } from "./standlage";
import { wegpunkte } from "./wegpunkte";

export const KACHEL = 16;
const UMWEG_FAKTOR = 3;
const UMWEG_ZUSCHLAG = 12;
const KURZ_PX = 8;
const TREPPE_STUFEN = 3;
/** Tempo in Pixeln je Sekunde: Held (szene.ts), Figur und rennend (fuehrungsschicht.ts). */
const TEMPO = { held: 56, figur: KACHEL / 0.26, rennt: KACHEL / 0.13 } as const;
/** Fußkörper: näher als so viele Pixel (waagerecht, senkrecht) überlappen zwei Figuren. */
const NAEHE = { x: 12, y: 6 } as const;
const TAKT_S = 0.05;

export type Verfahren = "alt" | "neu";
export type Art = "haengt" | "umweg" | "flackert" | "durch_moebel" | "ueberlappt";

/** Ein Moment aus gehmomente.json. */
export interface Moment {
  readonly datei: string;
  readonly zeile: number;
  readonly karte: string;
  readonly wer: string;
  readonly ziel: string;
  readonly zusatz: readonly string[];
  readonly start: readonly (readonly number[])[];
  readonly held: readonly (readonly number[])[];
  readonly lagen: Readonly<Record<string, readonly (readonly number[])[]>>;
}

/** Was je Kartendatei einmal gerechnet wird. */
export interface Kartendaten {
  readonly datei: string;
  readonly zellfrei: (zx: number, zy: number) => boolean;
  readonly stand: Standlagen;
  readonly figuren: ReadonlyMap<string, Feld>;
  readonly statisten: ReadonlySet<string>;
  readonly ausloeser: readonly Ausloeser[];
}

export interface Befund {
  readonly art: Art;
  readonly schluessel: string;
  readonly text: string;
}

/** Ein gerechneter Gang: Punkte (mit Start), Blick je Stück, Tempo, Befunde. */
export interface Gang {
  readonly punkte: readonly Ort[];
  readonly blicke: readonly Blick[];
  readonly tempo: number;
  readonly befunde: Befund[];
}

/** Bereitet eine Karte vor (Zellen, Standlagen, Figuren, Statisten, Auslöser). */
export function bereiteKarte(
  datei: string,
  karte: Tiledkarte,
  katalog: Readonly<Record<string, Sperrangabe>>,
): Kartendaten {
  const zu = sperrzellen(karte, katalog, KACHEL);
  const [b, h] = [karte.width * 4, karte.height * 4];
  const zellfrei = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < b && y < h && !zu.has(`${x},${y}`);
  const stand = standlagenKarte(
    karte,
    katalog,
    KACHEL,
    sperrkacheln(karte, katalog, KACHEL, false),
  );
  const objekte = karte.layers.flatMap((e) => e.objects ?? []);
  const figuren = new Map<string, Feld>();
  const statisten = new Set<string>();
  for (const o of objekte) {
    if (!o.name || (o.type !== "figur" && o.type !== "statist")) continue;
    figuren.set(o.name, { x: Math.floor((o.x ?? 0) / KACHEL), y: Math.floor((o.y ?? 0) / KACHEL) });
    if (o.type === "statist") statisten.add(o.name);
  }
  const ausloeser = liesAusloeser(objekte, KACHEL).filter((a) => a.typ === "ausloeser");
  return { datei, zellfrei, stand, figuren, statisten, ausloeser };
}

/** Wo die Figuren in diesem Moment stehen (versetzte nach `lagen`, fort: nicht da). */
function figurenJetzt(k: Kartendaten, m: Moment): Map<string, Feld> {
  const jetzt = new Map(k.figuren);
  for (const [name, felder] of Object.entries(m.lagen)) {
    const f = felder[0];
    if (f) jetzt.set(name, { x: f[0] ?? 0, y: f[1] ?? 0 });
    else jetzt.delete(name);
  }
  return jetzt;
}

/** Begehbar für den Gehenden: Standkacheln ohne die anderen Figuren (und den Helden). */
function freiFuer(k: Kartendaten, m: Moment, held: Feld, v: Verfahren): Begehbar {
  const besetzt = new Set<string>();
  for (const [name, f] of figurenJetzt(k, m)) {
    if (name === m.wer || (v === "alt" && k.statisten.has(name))) continue;
    besetzt.add(`${f.x},${f.y}`);
  }
  if (m.wer !== "held") besetzt.add(`${held.x},${held.y}`);
  const frei = (x: number, y: number) => k.stand.kachel(x, y) && !besetzt.has(`${x},${y}`);
  return Object.assign(frei, { schritt: k.stand.schritt, punkt: k.stand.punkt });
}

/** Zielkacheln wie fuehrungsschicht.ts (ziele): Feld, Held, Figur (daneben), Auslöser. */
function zielfelder(k: Kartendaten, m: Moment, held: Feld, frei: Begehbar): Feld[] | null {
  const feld = /^(\d+),(\d+)$/.exec(m.ziel);
  if (feld) return endfelder({ x: Number(feld[1]), y: Number(feld[2]) }, false, frei);
  if (m.ziel === "held") return endfelder(held, true, frei);
  const figur = figurenJetzt(k, m).get(m.ziel);
  if (figur) return endfelder(figur, true, frei);
  const ausloeser = k.ausloeser.filter((a) => a.name === m.ziel);
  if (ausloeser.length === 0) return null;
  return ausloeser.flatMap((a) => endfelder(a, false, frei));
}

const schluessel = (art: Art, m: Moment) => `${art}:${m.datei}:${m.zeile}:${m.wer}>${m.ziel}`;

/** Rechnet einen Gang (Weg, Punkte, Befunde ohne Überlappung). Null: Ziel gibt es hier nicht. */
export function rechneGang(
  k: Kartendaten,
  m: Moment,
  heldStart: Feld,
  held: Feld,
  v: Verfahren,
): Gang | null {
  // Figuren gehen von ihrem Platz in dieser Fassung (oder dem eines früheren `#gehe`); fehlt sie
  // hier, endet ihr Weg in der App sofort.
  const start = m.wer === "held" ? heldStart : figurenJetzt(k, m).get(m.wer);
  if (!start) return null;
  const frei = freiFuer(k, m, held, v);
  const ziele = zielfelder(k, m, held, frei);
  if (ziele === null) return null;
  const tempo =
    m.wer === "held" ? TEMPO.held : m.zusatz.includes("rennt") ? TEMPO.rennt : TEMPO.figur;
  const anfang = k.stand.kachel(start.x, start.y)
    ? kachelpunkt(k.stand.punkt, start, KACHEL)
    : { x: (start.x + 0.5) * KACHEL, y: (start.y + 0.5) * KACHEL };
  const ort = `${k.datei} ab ${start.x},${start.y}`;
  const weg = v === "alt" ? wegAlt(start, ziele, frei) : wegZu(start, ziele, frei);
  if (weg === null) {
    const text = `${ort}: kein Weg zu „${m.ziel}“ (${ziele.length} freie Zielfelder)`;
    return {
      punkte: [anfang],
      blicke: [],
      tempo,
      befunde: [{ art: "haengt", schluessel: schluessel("haengt", m), text }],
    };
  }
  const gang =
    v === "alt"
      ? gangAlt(anfang, start, weg, k.stand, m.wer === "held")
      : neuerGang(anfang, start, weg, k);
  const befunde = bewerte(k, m, { ...gang, tempo, befunde: [] }, start, ziele, weg, ort);
  return { ...gang, tempo, befunde };
}

/** Punkte und Blicke wie heute (wegpunkte.ts). */
function neuerGang(anfang: Ort, start: Feld, weg: readonly Feld[], k: Kartendaten) {
  const punkte = wegpunkte(
    anfang,
    start,
    weg,
    (f) => kachelpunkt(k.stand.punkt, f, KACHEL),
    k.zellfrei,
  );
  return { punkte: [anfang, ...punkte], blicke: punkte.map((p) => p.blick) };
}

/** Befunde eines Gangs: hängt (stößt an), Umweg, flackert, durch Möbel. */
function bewerte(
  k: Kartendaten,
  m: Moment,
  g: Gang,
  start: Feld,
  ziele: readonly Feld[],
  weg: readonly Feld[],
  ort: string,
): Befund[] {
  const befunde: Befund[] = [];
  const luft = Math.min(...ziele.map((z) => Math.abs(z.x - start.x) + Math.abs(z.y - start.y)));
  if (weg.length > UMWEG_FAKTOR * luft + UMWEG_ZUSCHLAG) {
    const text = `${ort}: ${weg.length} Felder statt ${luft} Luftlinie`;
    befunde.push({ art: "umweg", schluessel: schluessel("umweg", m), text });
  }
  const anstoss = ersterAnstoss(k, g, start);
  if (anstoss !== null) {
    const art: Art = m.wer === "held" ? "haengt" : "durch_moebel";
    const text = `${ort}: Strecke ${anstoss} über gesperrte Zellen`;
    befunde.push({ art, schluessel: schluessel(art, m), text });
  }
  const kehren = m.wer === "held" ? flackern(g) : null;
  if (kehren)
    befunde.push({
      art: "flackert",
      schluessel: schluessel("flackert", m),
      text: `${ort}: ${kehren}`,
    });
  return befunde;
}

/** Das erste Stück, auf dem der Fußkörper eine gesperrte Zelle berührt (außer beim Aufstehen). */
function ersterAnstoss(k: Kartendaten, g: Gang, start: Feld): string | null {
  const aufstehen = !k.stand.kachel(start.x, start.y);
  for (let i = 1; i < g.punkte.length; i++) {
    const [a, b] = [g.punkte[i - 1] as Ort, g.punkte[i] as Ort];
    if (i === 1 && aufstehen) continue;
    const laenge = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y), 1);
    for (let s = 0; s <= laenge; s++) {
      const p = { x: a.x + ((b.x - a.x) * s) / laenge, y: a.y + ((b.y - a.y) * s) / laenge };
      if (!punktFreiFuerKoerper(k.zellfrei, p)) return `${fmt(a)}→${fmt(b)}`;
    }
  }
  return null;
}

const fmt = (p: Ort) => `(${Math.round(p.x)},${Math.round(p.y)})`;

/** Kehren des Blicks: kurze Stücke zwischen zwei Wechseln, Treppen aus Feldern. */
function flackern(g: Gang): string | null {
  const stuecke: { blick: Blick; laenge: number }[] = [];
  g.blicke.forEach((blick, i) => {
    const [a, b] = [g.punkte[i] as Ort, g.punkte[i + 1] as Ort];
    const laenge = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    const letztes = stuecke.at(-1);
    if (letztes?.blick === blick) letztes.laenge += laenge;
    else stuecke.push({ blick, laenge });
  });
  const mitte = stuecke.slice(1, -1);
  const kurz = mitte.filter((s) => s.laenge < KURZ_PX).length;
  let treppe = 0;
  let laengste = 0;
  for (const s of mitte) {
    treppe = s.laenge <= KACHEL ? treppe + 1 : 0;
    laengste = Math.max(laengste, treppe);
  }
  if (kurz === 0 && laengste < TREPPE_STUFEN) return null;
  return `${kurz} kurze Kehren, Treppe ${laengste} Stufen (${stuecke.map((s) => `${s.blick[0]}${Math.round(s.laenge)}`).join(" ")})`;
}

/** Ort eines Gangs zur Zeit t (Sekunden) entlang seiner Punkte. */
function ortZur(g: Gang, t: number): Ort {
  let rest = t * g.tempo;
  for (let i = 1; i < g.punkte.length; i++) {
    const [a, b] = [g.punkte[i - 1] as Ort, g.punkte[i] as Ort];
    const laenge = Math.hypot(b.x - a.x, b.y - a.y);
    if (rest <= laenge && laenge > 0)
      return { x: a.x + ((b.x - a.x) * rest) / laenge, y: a.y + ((b.y - a.y) * rest) / laenge };
    rest -= laenge;
  }
  return g.punkte.at(-1) as Ort;
}

/** Dauer eines Gangs in Sekunden. */
function dauer(g: Gang): number {
  let s = 0;
  for (let i = 1; i < g.punkte.length; i++) {
    const [a, b] = [g.punkte[i - 1] as Ort, g.punkte[i] as Ort];
    s += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return s / g.tempo;
}

/** Kommen sich zwei Gänge derselben Zeile zugleich näher als ein Fußkörper? (nicht am Anfang) */
export function ueberlappen(a: Gang, b: Gang): boolean {
  const ende = Math.max(dauer(a), dauer(b));
  const nah = (t: number) => {
    const [p, q] = [ortZur(a, t), ortZur(b, t)];
    return Math.abs(p.x - q.x) < NAEHE.x && Math.abs(p.y - q.y) < NAEHE.y;
  };
  if (nah(0)) return false;
  for (let t = TAKT_S; t <= ende + TAKT_S; t += TAKT_S) if (nah(t)) return true;
  return false;
}

/** Feld aus [x, y]. */
export const feldAus = (f: readonly number[]): Feld => ({ x: f[0] ?? 0, y: f[1] ?? 0 });
