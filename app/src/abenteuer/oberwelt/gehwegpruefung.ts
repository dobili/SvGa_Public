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
import { ausweichweg, endfelder, wegZu, zweiterRing, type Blick, type Feld } from "./gefuehrterweg";
import { punktFreiFuerKoerper, gangAlt, wegAlt } from "./gehwegalt";
import { sperrzellen, standlagenKarte } from "./mittenkacheln";
import { kachelpunkt, type Begehbar, type Ort, type Standlagen } from "./standlage";
import { wegpunkte } from "./wegpunkte";
import { kreuzen, type Bahn } from "./wegzeit";

export const KACHEL = 16;
const UMWEG_FAKTOR = 3;
const UMWEG_ZUSCHLAG = 12;
const KURZ_PX = 8;
/** Figuren so nah am Start nennt ein Befund „haengt“ (für die Durchsicht). */
const NAH_FELDER = 4;
const TREPPE_STUFEN = 3;
/** Tempo in Pixeln je Sekunde: Held (szene.ts), Figur und rennend (fuehrungsschicht.ts). */
const TEMPO = { held: 56, figur: KACHEL / 0.26, rennt: KACHEL / 0.13 } as const;

export type Verfahren = "alt" | "neu";
export type Art = "haengt" | "umweg" | "flackert" | "durch_moebel" | "ueberlappt";

/** Ein Moment aus gehmomente.json. */
export interface Moment {
  readonly datei: string;
  readonly zeile: number;
  readonly knoten: string;
  /** Nummer des Wegs in seiner Zeile (die App plant sie nacheinander, useBuehne.ts). */
  readonly nr: number;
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
/** Frühere Wege derselben Zeile: wer schon geht und wo sie enden. */
export interface Frueher {
  readonly namen: readonly string[];
  readonly enden: readonly Feld[];
}
const KEINE: Frueher = { namen: [], enden: [] };

export interface Gang {
  /** Das Feld, auf dem der Weg endet (für die Reservierung späterer Wege derselben Zeile). */
  readonly ende: Feld;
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

/**
 * Wo die Figuren in diesem Moment stehen: versetzte nach `lagen` (fort: nicht da); hat eine mehrere
 * mögliche Felder (sie ging zum Helden, der an mehreren Stellen stehen kann), das nächste am Helden.
 */
function figurenJetzt(k: Kartendaten, m: Moment, held: Feld): Map<string, Feld> {
  const jetzt = new Map(k.figuren);
  const abstand = (f: Feld) => Math.abs(f.x - held.x) + Math.abs(f.y - held.y);
  const belegt = new Set([`${held.x},${held.y}`]);
  for (const [name, felder] of Object.entries(m.lagen)) {
    const moegliche = felder.map(feldAus).sort((a, b) => abstand(a) - abstand(b));
    // Zwei Figuren stehen nie auf einem Feld, keine auf dem Helden, und keine in einer Nische, in
    // die man nur am Helden vorbei kommt (dorthin wäre sie nicht gegangen).
    const passt = (f: Feld) => !belegt.has(`${f.x},${f.y}`) && !nurUeber(k, f, held);
    const naechstes = moegliche.find(passt) ?? moegliche[0];
    if (naechstes) belegt.add(`${naechstes.x},${naechstes.y}`);
    if (naechstes) jetzt.set(name, naechstes);
    else jetzt.delete(name);
  }
  return jetzt;
}

/** Erreicht man das Feld nur über das Feld des Helden (Nische)? */
function nurUeber(k: Kartendaten, f: Feld, held: Feld): boolean {
  const nachbarn = [
    { x: f.x + 1, y: f.y },
    { x: f.x - 1, y: f.y },
    { x: f.x, y: f.y + 1 },
    { x: f.x, y: f.y - 1 },
  ].filter((n) => !(n.x === held.x && n.y === held.y));
  return !nachbarn.some((n) => k.stand.kachel(n.x, n.y) && (k.stand.schritt?.(f, n) ?? true));
}

/** Begehbar für den Gehenden: Standkacheln ohne die anderen Figuren (und den Helden). */
function freiFuer(
  k: Kartendaten,
  m: Moment,
  figuren: ReadonlyMap<string, Feld>,
  held: Feld | null,
  v: Verfahren,
  frueher: Frueher = KEINE,
): Begehbar {
  // Neu: Zielfelder früherer Wege derselben Zeile sind reserviert, ihre Startfelder werden frei
  // (fuehrungsschicht.ts, wegregister.ts).
  const neu = v === "neu";
  const besetzt = new Set(neu ? frueher.enden.map((f) => `${f.x},${f.y}`) : []);
  for (const [name, f] of figuren) {
    if (name === m.wer || (!neu && k.statisten.has(name))) continue;
    if (neu && frueher.namen.includes(name)) continue;
    besetzt.add(`${f.x},${f.y}`);
  }
  if (m.wer !== "held" && held) besetzt.add(`${held.x},${held.y}`);
  const frei = (x: number, y: number) => k.stand.kachel(x, y) && !besetzt.has(`${x},${y}`);
  return Object.assign(frei, { schritt: k.stand.schritt, punkt: k.stand.punkt });
}

/** Zielkacheln wie fuehrungsschicht.ts (ziele): Feld, Held, Figur (daneben), Auslöser. */
function zielfelder(
  k: Kartendaten,
  m: Moment,
  figuren: ReadonlyMap<string, Feld>,
  held: Feld,
  frei: Begehbar,
): Feld[] | null {
  const feld = /^(\d+),(\d+)$/.exec(m.ziel);
  if (feld) return endfelder({ x: Number(feld[1]), y: Number(feld[2]) }, false, frei);
  if (m.ziel === "held") return endfelder(held, true, frei);
  const figur = figuren.get(m.ziel);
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
  heldVorher: Feld,
  v: Verfahren,
  frueher: Frueher = KEINE,
): Gang | null {
  let held = heldVorher;
  // Figuren gehen von ihrem Platz in dieser Fassung (oder dem eines früheren `#gehe`); fehlt sie
  // hier, endet ihr Weg in der App sofort.
  const figuren = figurenJetzt(k, m, heldVorher);
  const start = m.wer === "held" ? heldStart : figuren.get(m.wer);
  // Der Held steht nur auf Standkacheln (die Schätzung aus dem Dialog kennt die Karte grob).
  if (!start || !k.stand.kachel(held.x, held.y)) return null;
  if (v === "neu" && m.wer !== "held") held = machtPlatz(k, m, figuren, start, held, frueher);
  const frei = freiFuer(k, m, figuren, held, v, frueher);
  const ziele = zielfelder(k, m, figuren, held, frei);
  if (ziele === null) return null;
  const tempo =
    m.wer === "held" ? TEMPO.held : m.zusatz.includes("rennt") ? TEMPO.rennt : TEMPO.figur;
  const anfang = k.stand.kachel(start.x, start.y)
    ? kachelpunkt(k.stand.punkt, start, KACHEL)
    : { x: (start.x + 0.5) * KACHEL, y: (start.y + 0.5) * KACHEL };
  const ort = `${k.datei} ab ${start.x},${start.y}, Held ${held.x},${held.y}`;
  const naheFeld = m.ziel === "held" ? held : figuren.get(m.ziel);
  const ring = v === "neu" && naheFeld ? zweiterRing(naheFeld, frei) : [];
  const weg =
    v === "alt"
      ? wegAlt(start, ziele, frei)
      : (wegZu(start, ziele, frei) ?? (ring.length ? wegZu(start, ring, frei) : null));
  if (weg === null) {
    const nahe = [...figuren]
      .filter(([, f]) => Math.abs(f.x - start.x) + Math.abs(f.y - start.y) <= NAH_FELDER)
      .map(([n, f]) => `${n}@${f.x},${f.y}`);
    const text = `${ort}: kein Weg zu „${m.ziel}“ (${ziele.length} freie Zielfelder; nahe: ${nahe.join(" ")})`;
    return {
      ende: start,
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
  const ende = weg.at(-1) ?? start;
  const befunde = bewerte(k, m, { ...gang, ende, tempo, befunde: [] }, start, ziele, weg, ort);
  return { ...gang, ende, tempo, befunde };
}

/** Wo der Held steht, nachdem er der Figur Platz gemacht hat (gefuehrterweg.ts, ausweichweg). */
function machtPlatz(
  k: Kartendaten,
  m: Moment,
  figuren: ReadonlyMap<string, Feld>,
  start: Feld,
  held: Feld,
  frueher: Frueher,
): Feld {
  const freiMit = (h: Feld | null) => freiFuer(k, m, figuren, h, "neu", frueher);
  const frei = freiMit(held);
  const ziele = zielfelder(k, m, figuren, held, frei);
  if (ziele && wegZu(start, ziele, frei)) return held;
  const zieleBei = (h: Feld, f: Begehbar) => zielfelder(k, m, figuren, h, f) ?? [];
  return ausweichweg(held, start, freiMit, zieleBei)?.at(-1) ?? held;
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

/** Die Bahn eines Gangs in der Zeit (wegzeit.ts); `ab` in Millisekunden. */
export function bahnVon(g: Gang, ab = 0): Bahn {
  return { punkte: g.punkte, tempo: g.tempo, ab };
}

/** Kommen sich zwei Gänge derselben Zeile zugleich näher als ein Fußkörper? */
export function ueberlappen(a: Gang, b: Gang, abA = 0, abB = 0): boolean {
  return kreuzen(bahnVon(a, abA), bahnVon(b, abB));
}

/** Feld aus [x, y]. */
export function feldAus(f: readonly number[]): Feld {
  return { x: f[0] ?? 0, y: f[1] ?? 0 };
}
