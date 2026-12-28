/**
 * Bewegung von Statisten und Tieren: einfache Schritte in Kacheln, ohne Physik (Leistung auf dem
 * Handy, Auftrag Runde 7: „ohne Physik für Tiere und nur Bewegung im Sichtbereich“).
 *
 * Rolle im Gesamtbild: Reine Logik für belebungsschicht.ts. Jeder Statist und jedes Tier hat einen
 * Zustand `Bewegung`; `schritt` rückt ihn weiter, Laufwege erst waagerecht, dann senkrecht. Regeln:
 * Dokument 16, Abschnitt 5.1 (Tiere), Auftrag Runde 7 (Statisten laufen mit Pausen von und bis).
 * Beispiel: Eine Taube mit „ausweichen“ läuft vor dem Helden zwei Kacheln weg, wenn dort frei ist.
 */
import type { Richtung } from "./szene";
import type { Belebung, Feld, Tierverhalten } from "./belebung";
import { RUHENDE_SCHEU, fliehtInRuhe, type Tierangabe } from "./scheutiere";
import { auffliegen, fliegtAuf, type Flug } from "./auffliegen";
import { versperrt, VERSCHEUCH_TEMPO } from "./tierweg";
import { fortGeht, pauseNachAnkunft, umkehrziel, wegziel, type Wegstand } from "./laufweg";
import { FAHRTEMPO, heldlage, radflaeche, radvorlauf, spurwechsel } from "./statistenradgang";
import { GEGEN } from "./gegenrichtung";
import { FUSSFLAECHE, KOERPER_BREITE, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";

/** Zustand eines bewegten Statisten oder Tiers; Kachelkoordinaten, die Mitte ist ganzzahlig. */
export interface Bewegung extends Flug, Wegstand {
  x: number;
  y: number;
  richtung: Richtung;
  /** Wohin es gerade geht; null steht. */
  ziel: Feld | null;
  /** Sekunden bis zum nächsten Ziel. */
  pause: number;
  /** Nächstes Ziel des Laufwegs ist `bis` (sonst `von`). */
  zumBis: boolean;
  /** Läuft gerade vor dem Helden weg (oder fliegt auf). */
  flieht: boolean;
  /** Kacheln, die ein folgendes Tier dem Helden schon nachgelaufen ist. */
  gefolgt: number;
  /** Sekunden, die ein Statist schon wartet, weil der Held ihm im Weg steht. */
  wartet: number;
  /** Blick zum Helden, solange der Statist zuhört (sonst null; die Laufrichtung bleibt). */
  schaut: Richtung | null;
  /** Sekunden, die ein stehender Statist schon dem Helden zuhört (er spricht ihn an). */
  hoertZu: number;
  /** Vom Helden verscheucht (tierweg.ts): läuft mit VERSCHEUCH_TEMPO, auch wer sonst nur sitzt. */
  verscheucht?: boolean;
  /** Sekunden, die ein eingeklemmtes Tier den Helden noch durchlässt (Sperre aus, tierweg.ts). */
  durchlass?: number;
  /** Ein großes Tier wich zuletzt geradeaus aus und lief vor dem Helden her (tierweg.ts, scheuche). */
  liefVorher?: boolean;
}

/** Was ein Schritt von der Welt wissen muss. */
export interface Umgebung {
  /** Position des Helden in Kacheln. */
  readonly held: Feld;
  /** Ist diese Kachel begehbar (keine Wand, kein Möbel, in der Karte)? */
  readonly frei: (x: number, y: number) => boolean;
  /** Zufallszahl in [0, 1). */
  readonly zufall: () => number;
  /** Blick des Helden und ob er gerade geht (fehlt: niemand wird angesprochen). */
  readonly heldBlick?: Richtung;
  readonly heldGeht?: boolean;
  /** Felder mit Menschen, Tieren am Boden, Sitzen und dem Helden (tierweg.ts); fehlt: keine. */
  readonly belegt?: (x: number, y: number) => boolean;
  /** Felder unter Fahrzeugen (verkehrsbelegung.ts): Statisten und Tiere warten davor. */
  readonly verkehr?: (x: number, y: number) => boolean;
  /** Führt eine Fahrzeugroute über das Feld? Wer außer Sicht anhält, hält nicht dort. */
  readonly spur?: (x: number, y: number) => boolean;
}

/** Werte eines Verhaltens: Tempo in Kacheln je Sekunde, Pausen in Sekunden, Scheu in Kacheln. */
interface Gangart {
  readonly tempo: number;
  readonly pause: readonly [number, number];
  /** Näher als so viele Kacheln: weglaufen (0: nie). */
  readonly scheu: number;
  /** So weit läuft es weg, mit diesem Tempo. */
  readonly flucht: number;
  readonly fluchttempo: number;
}

const STEHT: Gangart = { tempo: 0, pause: [3, 8], scheu: 0, flucht: 0, fluchttempo: 0 };
const GANGARTEN: Readonly<Record<Tierverhalten | "statist" | "radler", Gangart>> = {
  statist: { tempo: 1.5, pause: [2, 6], scheu: 0, flucht: 0, fluchttempo: 0 },
  radler: { tempo: FAHRTEMPO, pause: [2, 5], scheu: 0, flucht: 0, fluchttempo: 0 },
  sitzen: STEHT,
  schlafen: STEHT,
  ausweichen: { tempo: 0.8, pause: [2, 5], scheu: 3, flucht: 2, fluchttempo: 2.5 },
  flitzen: { tempo: 1.5, pause: [1, 4], scheu: 3, flucht: 5, fluchttempo: 6 },
  fliegen: { tempo: 3, pause: [3, 7], scheu: 2, flucht: 0, fluchttempo: 5 },
  folgen: { tempo: 2, pause: [2, 5], scheu: 0, flucht: 0, fluchttempo: 0 },
  rennen: { tempo: 2.5, pause: [4, 8], scheu: 0, flucht: 0, fluchttempo: 0 },
  schwimmen: { tempo: 0.6, pause: [1, 3], scheu: 0, flucht: 0, fluchttempo: 0 },
  stehen: STEHT,
  grasen: STEHT,
  liegen: STEHT,
};

/** Folgen: ab dieser Nähe nachlaufen, höchstens so weit, und erst wieder nach so viel Abstand. */
const FOLGEN_AB = 4;
const FOLGEN_HOECHSTENS = 6;
const FOLGEN_NEU_AB = 8;
/** Näher als so nah kommt ein folgendes Tier nicht heran (Kacheln). */
const FOLGEN_ABSTAND = 1.2;
/** Unter diesem Abstand gilt ein Ziel als erreicht. */
const ANGEKOMMEN = 0.02;

/** Die Gangart eines Statisten oder Tiers; ruhende Tiere scheuer Arten fliehen (scheutiere.ts). */
export function gangartVon(b: Tierangabe): Gangart {
  // Statisten gehen, außer sie rennen (Kinder zwischen den Fahnenmasten, 21.11.2026).
  if (b.rad === "faehrt") return GANGARTEN.radler; // wer schiebt, geht im Gehtempo
  if (b.typ === "statist") return b.verhalten === "rennen" ? GANGARTEN.rennen : GANGARTEN.statist;
  const g = GANGARTEN[b.verhalten];
  return fliehtInRuhe(b) ? { ...g, ...RUHENDE_SCHEU } : g;
}

/** Tempo gerade jetzt in Kacheln je Sekunde (auf der Flucht das Fluchttempo); 0 im Stehen. */
export function tempoJetzt(b: Bewegung, v: Tierangabe): number {
  const g = gangartVon(v);
  return b.flieht ? g.fluchttempo : g.tempo;
}

/** Anfangszustand auf dem Feld (Schar: mit Versatz); `blick` gilt im Stehen (R008), sonst unten. */
export function neueBewegung(feld: Feld, blick: Richtung = "unten"): Bewegung {
  return {
    ...feld,
    richtung: blick,
    ziel: null,
    pause: 0,
    zumBis: true,
    flieht: false,
    gefolgt: 0,
    wartet: 0,
    hoertZu: 0,
    schaut: null,
  };
}

function abstand(a: Feld, b: Feld): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function zufallspause(g: Gangart, zufall: () => number): number {
  return g.pause[0] + zufall() * (g.pause[1] - g.pause[0]);
}

/**
 * Ein Fluchtziel weg vom Helden: zuerst geradeaus weg, dann quer dazu; nur freie Kacheln (auch die
 * halbe Strecke). Kein freies Ziel → null (das Tier bleibt, es läuft nicht durch Wände).
 */
export function fluchtziel(b: Bewegung, weite: number, u: Umgebung): Feld | null {
  const start = { x: Math.round(b.x), y: Math.round(b.y) };
  const dx = start.x - u.held.x;
  const dy = start.y - u.held.y;
  const weg =
    Math.abs(dx) >= Math.abs(dy)
      ? { x: Math.sign(dx) || 1, y: 0 }
      : { x: 0, y: Math.sign(dy) || 1 };
  const richtungen = [weg, { x: weg.y, y: weg.x }, { x: -weg.y, y: -weg.x }];
  for (const r of richtungen) {
    const ziel = { x: start.x + r.x * weite, y: start.y + r.y * weite };
    const mitte = {
      x: start.x + r.x * Math.ceil(weite / 2),
      y: start.y + r.y * Math.ceil(weite / 2),
    };
    if (u.frei(ziel.x, ziel.y) && u.frei(mitte.x, mitte.y)) return ziel;
  }
  return null;
}

/** Versatz der nächsten Kachel je Blickrichtung. */
const VOR: Readonly<Record<Richtung, Feld>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};
/** Käme der Fußstreifen eines Statisten auf so vielen Kacheln Weg an den des Helden, wartet er. */
const IM_WEG = 0.9;
/** So viele Sekunden wartet ein Statist vor dem Helden, dann kehrt er um. */
const WARTEN_HOECHSTENS = 1.5;
/** Winziger Schritt in Kacheln, mit dem sich ein Statist beim Umkehren zum neuen Ziel dreht. */
const UMDREHEN = 0.01;

/**
 * Steht der Held dem Statisten in Laufrichtung im Weg? Dann wartet der Statist. Gerechnet mit den
 * Fußstreifen (heldkoerper.ts): Der Streifen des Statisten, IM_WEG Kacheln in Laufrichtung
 * gestreckt, überlappt den des Helden (oder tut es schon).
 * Warum (30.11.2026 abends): Bis dahin wartete er, sobald der Held näher als 0,9 Kacheln an seiner
 * nächsten Kachel stand, auch schräg dahinter. Seit Figuren nur ihren Fußstreifen sperren, geht der
 * Held dicht hinter einem Statisten vorbei; der soll dann weitergehen und nur vor den Füßen warten.
 * Beispiel: Statist auf (5, 6) nach oben, Held auf (5, 5) → wartet; Held auf (6, 5) → geht weiter.
 */
export function heldImWeg(b: Bewegung, u: Pick<Umgebung, "held">, vorlauf = 0): boolean {
  const [vor, weite] = [VOR[b.richtung], IM_WEG + vorlauf]; // vorlauf: Vorderrad (statistenrad.ts)
  const gestreckt: Sperrflaeche = {
    x: FUSSSTREIFEN.x + Math.min(0, vor.x * weite),
    y: FUSSSTREIFEN.y + Math.min(0, vor.y * weite),
    breite: FUSSSTREIFEN.breite + Math.abs(vor.x * weite),
    hoehe: FUSSSTREIFEN.hoehe + Math.abs(vor.y * weite),
  };
  return !sperreAn(u.held, b.x, b.y, gestreckt);
}

/** So lange bleibt ein angesprochener Statist höchstens stehen (s); danach geht er doch weiter. */
const ZUHOEREN_HOECHSTENS = 60;

/**
 * Spricht der Held diesen stehenden Statisten gerade an? Er steht still auf derselben Kachel oder
 * blickt auf die Kachel des Statisten (wie die Auslöser: eigene Kachel und die davor).
 */
function angesprochen(b: Bewegung, u: Umgebung): boolean {
  if (!u.heldBlick || u.heldGeht !== false) return false;
  const held = { x: Math.round(u.held.x), y: Math.round(u.held.y) };
  const vor = VOR[u.heldBlick];
  const statist = { x: Math.round(b.x), y: Math.round(b.y) };
  const davor = held.x + vor.x === statist.x && held.y + vor.y === statist.y;
  return davor || (held.x === statist.x && held.y === statist.y);
}

/**
 * Ein stehender Statist geht nicht los, solange der Held ihn anspricht (Wunsch nach dem Befund vom
 * 20.11.2026: Die Ladenhilfe im Bergladen lief alle paar Sekunden weg; ein Tipp auf „Sprechen“ ging
 * dann ins Leere, und ihre Sprechblase schloss sich mitten im Satz). Geht der Held oder hört der
 * Statist schon ZUHOEREN_HOECHSTENS zu, läuft er weiter: Er versperrt nie auf Dauer den Weg.
 */
function hoertZu(b: Bewegung, v: Belebung, dt: number, u: Umgebung): boolean {
  if (v.typ !== "statist" || (v.rad === "faehrt" && !v.sagt) || !angesprochen(b, u)) {
    b.hoertZu = 0;
    b.schaut = null;
    return false;
  }
  b.hoertZu += dt;
  // Er schaut den Helden an (Wunsch des Autors, 22.11.2026): gegen dessen Blickrichtung.
  b.schaut = u.heldBlick ? GEGEN[u.heldBlick] : null;
  return b.hoertZu < ZUHOEREN_HOECHSTENS;
}

// Ein so kleiner Rest dreht niemanden um: Ein Pferd auf 23,98 glich erst nach rechts aus, blickte so
// zum Helden, hielt das Feld für besetzt und stand 2,5 Sekunden im Weg (Herdenprobe 22.12.2026).
const KORREKTUR = 0.1;

/** Rückt auf das Ziel zu, erst waagerecht, dann senkrecht (`ruhig`: ohne Drehung); true: da. */
function geheZu(b: Bewegung, ziel: Feld, weite: number, ruhig = false): boolean {
  const achse = Math.abs(ziel.x - b.x) > ANGEKOMMEN ? "x" : "y";
  const rest = ziel[achse] - b[achse];
  const schritt = Math.sign(rest) * Math.min(Math.abs(rest), weite);
  b[achse] += schritt;
  if (Math.abs(rest) > KORREKTUR && !(ruhig && achse === "y")) {
    if (achse === "x") b.richtung = schritt > 0 ? "rechts" : "links";
    else b.richtung = schritt > 0 ? "unten" : "oben";
  }
  return abstand(b, ziel) <= ANGEKOMMEN;
}

/** Folgen (Hund, Katze): nachlaufen, wenn der Held nah ist, aber nur ein paar Kacheln (`revier`: darin). */
function folge(b: Bewegung, v: Belebung, u: Umgebung): void {
  const weit = abstand(b, u.held);
  if (weit > FOLGEN_NEU_AB) b.gefolgt = 0;
  const soll = weit < FOLGEN_AB && weit > FOLGEN_ABSTAND && b.gefolgt < FOLGEN_HOECHSTENS;
  const innen = (z: number, a: number, e: number) =>
    v.revier ? Math.min(Math.max(z, Math.min(a, e)), Math.max(a, e)) : z;
  const zu = { x: innen(u.held.x, v.von.x, v.bis.x), y: innen(u.held.y, v.von.y, v.bis.y) };
  b.ziel = soll ? { x: Math.round(zu.x), y: Math.round(zu.y) } : null;
}

/** Scheu: Kommt der Held zu nah, wegfliegen (fliegen) oder weglaufen (ausweichen, flitzen). */
function scheue(b: Bewegung, v: Belebung, g: Gangart, u: Umgebung): void {
  if (g.scheu === 0 || b.flieht || abstand(b, u.held) >= g.scheu) return;
  const ziel = v.verhalten === "fliegen" ? wegziel(b, v) : fluchtziel(b, g.flucht, u);
  if (!ziel) return;
  b.ziel = ziel;
  b.flieht = true;
  b.pause = 0;
}

/**
 * Rückt einen Statisten oder ein Tier um `dt` Sekunden weiter (ändert `b`). `v` liefert Laufweg
 * und Verhalten; der Laufweg einer Schar ist schon um den Versatz verschoben.
 * Sonderfälle: sitzen und schlafen bleiben stehen; fliegen kümmert sich nicht um Wände.
 */
export function schritt(b: Bewegung, v: Belebung, dt: number, u: Umgebung): void {
  const g = gangartVon(v);
  if (b.durchlass) b.durchlass = Math.max(0, b.durchlass - dt);
  if (fliegtAuf(v) && auffliegen(b, dt, u, v.verhalten === "fliegen")) return; // auffliegen.ts, B22
  if (v.typ === "tier" && v.verhalten === "folgen") folge(b, v, u);
  else scheue(b, v, g, u);
  // Auch mitten im Gehen: Sonst ging er weiter, und seine Sprechblase schloss sich mitten im Satz
  // (Statist im Bergladen, 20.11.2026). Auf der Flucht hört niemand zu.
  if (!b.flieht && hoertZu(b, v, dt, u)) return;
  if (fortGeht(b, v.weg, dt)) return; // „durch“: fort, bis die Figur am Anfang wiederkommt
  if (!b.ziel) {
    b.pause -= dt;
    if (b.pause > 0 || g.tempo === 0) return;
    b.ziel = v.typ === "tier" && v.verhalten === "folgen" ? null : wegziel(b, v);
    if (!b.ziel) b.pause = zufallspause(g, u.zufall);
    return;
  }
  // Statisten warten kurz auf den Helden und kehren dann um, sonst stünden beide im engen Gang für
  // immer (10.11.2026); Radler: heldlage. Tiere meiden Menschen, Tiere, Sitze (tierweg.ts).
  const imWeg = v.typ === "statist" && heldImWeg(b, u, radvorlauf(v, b));
  const lage = heldlage(v, !sperreAn(u.held, b.x, b.y, radflaeche(v, b, FUSSSTREIFEN, 1)), imWeg);
  if (lage !== "vorbei" && (imWeg || versperrt(b, v, u))) {
    b.wartet += dt;
    if (b.wartet >= WARTEN_HOECHSTENS && lage !== "halten") {
      b.wartet = 0;
      [b.flieht, b.verscheucht] = [false, false];
      b.ziel = umkehrziel(b, v);
      // Gleich umdrehen: Mit dem alten Blick stünde der Held weiter „im Weg“.
      if (b.ziel) geheZu(b, b.ziel, UMDREHEN);
    }
    return;
  }
  b.wartet = 0;
  const vorher = { x: b.x, y: b.y };
  const eile = b.verscheucht ? VERSCHEUCH_TEMPO : b.flieht ? g.fluchttempo : g.tempo;
  const angekommen = geheZu(b, b.ziel, eile * dt, spurwechsel(v, b));
  if (v.verhalten === "folgen") b.gefolgt += abstand(vorher, b);
  if (!angekommen) return;
  const weg = b.flieht || b.verscheucht ? undefined : v.weg; // nach der Flucht: Zufallspause
  b.ziel = null;
  b.flieht = false;
  b.verscheucht = false;
  b.pause = pauseNachAnkunft(b, weg, zufallspause(g, u.zufall), u.zufall);
}

/** Steht er gerade (Standbild)? Auch wer wartet oder zuhört, sonst tritt er auf der Stelle (Pony). */
export function steht(b: Bewegung): boolean {
  const lauscht = b.hoertZu > 0 && b.hoertZu < ZUHOEREN_HOECHSTENS;
  return b.ziel === null || b.wartet > 0 || lauscht;
}

/**
 * Hält dieser Statist oder dieses Tier den Helden auf (Wunsch des Autors, 10.11.2026: Der Held
 * soll nicht durch Figuren und Tiere laufen)? Statisten immer, Tiere am Boden auch. Ausnahmen:
 * schwimmende Tiere (im Wasser, dort läuft niemand); Vögel nur im Flug (über Kopfhöhe).
 */
export function haeltAuf(v: Belebung): boolean {
  if (v.typ === "statist") return true;
  // Folgende Tiere (Hund) seit 25.11.2026 auch: Sie weichen nach einer Sekunde Drängen aus oder
  // lassen sich verscheuchen (tierweg.ts) und sperren den Helden so nie in einer Sackgasse ein.
  // Vögel seit dem 25.11.2026 abends auch: im Sitzen wie Tiere am Boden, im Flug ist ihre Sperre
  // aus (tierweg.ts, sperreAus).
  return v.verhalten !== "schwimmen";
}

/** Kartenpixel je Kachel (szene.ts, KACHEL); die Rechnung hier läuft in Kacheln. */
const KACHELPIXEL = 16;
/** Breite des Heldenkörpers in Kacheln: 12 von 16 Pixeln (heldkoerper.ts). */
export const HELDKOERPER = KOERPER_BREITE / KACHELPIXEL;
/** Ober- und Unterkante des Fußkörpers unter dem Punkt des Helden, in Kacheln (heldkoerper.ts). */
const FUSS_OBEN = KOERPER_OBEN / KACHELPIXEL;
const FUSS_UNTEN = KOERPER_UNTEN / KACHELPIXEL;
/** So viel Überlappung in Kacheln (ein halbes Pixel) gilt noch als bloßes Anstoßen. */
const ANSTOSS = 1 / 32;

/** Eine Sperrfläche in Kacheln, relativ zur Mitte der Kachel des Statisten (wie `sitzsperre`). */
export interface Sperrflaeche {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/**
 * Die Fläche eines Stehenden: sein Fußstreifen (heldkoerper.ts, FUSSFLAECHE), in Kacheln; bis zum
 * 30.11.2026 abends seine ganze Kachel.
 */
export const FUSSSTREIFEN: Sperrflaeche = {
  x: FUSSFLAECHE.x / KACHELPIXEL,
  y: FUSSFLAECHE.y / KACHELPIXEL,
  breite: FUSSFLAECHE.breite / KACHELPIXEL,
  hoehe: FUSSFLAECHE.hoehe / KACHELPIXEL,
};

/**
 * Ist die Sperre des Statisten auf (x, y) gerade an (Kacheln, auch zwischen zwei Kacheln im
 * Gehen)? Nur, wenn der Held nicht in ihr steckt: Eine Sperre,
 * die auf dem Helden einschaltet, schöbe ihn weg oder hielte ihn fest. Held in Kacheln (Mitte
 * ganzzahlig). „In ihr stecken“ heißt: Der Körper des Helden (HELDKOERPER breit, seit 30.11.2026
 * ein Fußstreifen unten auf der Kachel, heldkoerper.ts) und die Fläche überlappen um mehr als
 * ANSTOSS; bloßes Anstoßen zählt nicht.
 * Warum so genau: Bis zum 18.11.2026 galt „beide Abstände unter einer Kachel“. Der Körper des
 * Helden ist aber schmaler als eine Kachel; die Sperre ging zwei Pixel vor dem Anstoßen aus, und
 * der Held lief geradeaus durch jeden Statisten (Befund im Browser: durch den Rentner am
 * Wasserspiel in Silicon Bay, in die wartende Mutter im Clubraum, durch Anderssen im Londoner
 * Kaffeehaus). `flaeche`: Sperrfläche einer Sitzenden (sitzplatz.ts, sitzsperre), in Kacheln.
 * Beispiel: Held auf (5, 5), Statist auf (6, 5) → an; Held zur Hälfte in der Kachel → aus.
 */
export function sperreAn(
  held: Feld,
  x: number,
  y: number,
  flaeche: Sperrflaeche = FUSSSTREIFEN,
): boolean {
  const halb = HELDKOERPER / 2;
  const links = x + flaeche.x;
  const oben = y + flaeche.y;
  const quer = Math.min(held.x + halb, links + flaeche.breite) - Math.max(held.x - halb, links);
  const unten = oben + flaeche.hoehe;
  const laengs = Math.min(held.y + FUSS_UNTEN, unten) - Math.max(held.y + FUSS_OBEN, oben);
  return !(quer > ANSTOSS && laengs > ANSTOSS);
}
