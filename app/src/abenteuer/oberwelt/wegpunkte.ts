/**
 * Wegpunkte geführter Wege: Aus einem Kachelweg (gefuehrterweg.ts) wird eine Folge von Punkten in
 * Kartenpixeln, zwischen denen der Fußkörper (12 × 4 Pixel, heldkoerper.ts) auf geraden Strecken frei
 * gleitet, ohne eine gesperrte Zelle (4 Pixel, feinsperren.ts) zu berühren.
 *
 * Warum (Befund des Autors, 7.12.2026, Spieltest P7): Figuren, die ein `#gehe` bewegt, gingen
 * Kachel für Kachel gerade von Standpunkt zu Standpunkt. Wo zwei Nachbarkacheln verschiedene
 * Standpunkte haben (Bahnen zwischen Geländern, Kacheln mit Teilsperre an Möbeln), schnitt die
 * gerade Strecke die Ecke eines Möbels: „Figuren gehen häufig durch Möbel hindurch.“ Der Held stieß
 * an derselben Ecke an, die Laufhilfe zog ihn quer zurück, und die Führung wechselte auf jedem Feld
 * die Richtung (flackernder Blick, Hängenbleiben am Steg von Cedar Creek). Seitdem gehen Held und
 * Figuren dieselben Wegpunkte: gerade Stücke, an einer Ecke über einen Knick (erst längs, dann quer
 * oder umgekehrt), sonst über die Lagen der beiden Kacheln (Zellen von 4 Pixeln).
 * Jeder Punkt trägt den Blick des Kachelschritts, zu dem er gehört: Ein Versatz quer zur
 * Laufrichtung (Bahnwechsel um 4 Pixel) dreht die Figur nicht um.
 * Rolle im Gesamtbild: reine Logik ohne Phaser für fuehrungsschicht.ts (Figuren), heldfuehrung.ts
 * (Held) und das Prüfwerkzeug gehweg.karten.test.ts.
 * Abhängigkeiten: gefuehrterweg.ts (Typen, blickZu), heldkoerper.ts, koerpertiefe.ts, standlage.ts.
 * Beispiel: Kachel (54, 8) mit Standpunkt 4 Pixel über der Mitte nach (55, 8) mit Standpunkt in der
 * Mitte, beide frei → Punkte (888, 148) und (888, 152) mit Blick „rechts“: erst rechts, dann 4 Pixel
 * hinunter, ohne Drehung.
 */
import { blickZu, type Blick, type Feld } from "./gefuehrterweg";
import { KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";
import { tiefeReicht } from "./koerpertiefe";
import { lageFrei, lagenDerKachel, type Ort, type Zellfrei } from "./standlage";

/** Ein Wegpunkt: Punkt der Figur in Kartenpixeln und der Blick auf dem Weg dorthin. */
export interface Wegpunkt {
  readonly x: number;
  readonly y: number;
  readonly blick: Blick;
}

/** Kantenlänge einer Zelle in Pixeln (feinsperren.ts). */
const ZELLE_PX = 4;
/** In diesem Abstand (Pixel) prüft die Strecke die Körpertiefe (koerpertiefe.ts). */
const TIEFENTAKT = 2;
/** Kürzer als so viele Pixel ist kein eigenes Stück (Rundung). */
const WINZIG = 0.01;

/**
 * Ist die gerade Strecke von `a` nach `b` für den Fußkörper frei? Geprüft wird das Rechteck, das
 * der Körper überstreicht (für waagerechte und senkrechte Stücke genau), und die Körpertiefe in
 * kleinen Schritten. Beispiel: Strecke über eine freie Wiese → true; quer über eine Bankkante → false.
 */
export function streckeFrei(a: Ort, b: Ort, frei: Zellfrei): boolean {
  const links = Math.floor((Math.min(a.x, b.x) - KOERPER_HALB) / ZELLE_PX);
  const rechts = Math.ceil((Math.max(a.x, b.x) + KOERPER_HALB) / ZELLE_PX) - 1;
  const oben = Math.floor((Math.min(a.y, b.y) + KOERPER_OBEN) / ZELLE_PX);
  const unten = Math.ceil((Math.max(a.y, b.y) + KOERPER_UNTEN) / ZELLE_PX) - 1;
  for (let zy = oben; zy <= unten; zy++) {
    for (let zx = links; zx <= rechts; zx++) if (!frei(zx, zy)) return false;
  }
  const laenge = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
  const takte = Math.max(1, Math.ceil(laenge / TIEFENTAKT));
  for (let i = 0; i <= takte; i++) {
    const t = i / takte;
    if (!tiefeReicht(frei, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
  }
  return true;
}

/** Der Punkt einer Lage (linke obere Zelle): Mitte in x, Oberkante des Körpers unter dem Punkt. */
function punktDerLage(l: Ort): Ort {
  return { x: l.x * ZELLE_PX + KOERPER_HALB, y: l.y * ZELLE_PX - KOERPER_OBEN };
}

/** Die freie Lage einer Kachel, deren Punkt `p` am nächsten liegt, oder null. */
function naechsteLage(feld: Feld, p: Ort, frei: Zellfrei): Ort | null {
  let beste: Ort | null = null;
  let abstand = Number.POSITIVE_INFINITY;
  for (const l of lagenDerKachel(feld.x, feld.y)) {
    if (!lageFrei(frei, l.x, l.y)) continue;
    const q = punktDerLage(l);
    const d = Math.abs(q.x - p.x) + Math.abs(q.y - p.y);
    if (d < abstand) [beste, abstand] = [l, d];
  }
  return beste;
}

/**
 * Lagen von `von` nach `nach` (Breitensuche in Zellen), nur über freie Lagen der beiden Kacheln.
 * Ausgabe: die Lagen ohne die erste, oder null.
 */
function lagenweg(a: Feld, b: Feld, von: Ort, nach: Ort, frei: Zellfrei): Ort[] | null {
  const erlaubt = new Set(
    [...lagenDerKachel(a.x, a.y), ...lagenDerKachel(b.x, b.y)]
      .filter((l) => lageFrei(frei, l.x, l.y))
      .map((l) => `${l.x},${l.y}`),
  );
  const vorher = new Map<string, Ort | null>([[`${von.x},${von.y}`, null]]);
  const schlange: Ort[] = [von];
  while (schlange.length > 0) {
    const jetzt = schlange.shift() as Ort;
    if (jetzt.x === nach.x && jetzt.y === nach.y) break;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const n = { x: jetzt.x + dx, y: jetzt.y + dy };
      const k = `${n.x},${n.y}`;
      if (vorher.has(k) || !erlaubt.has(k)) continue;
      vorher.set(k, jetzt);
      schlange.push(n);
    }
  }
  if (!vorher.has(`${nach.x},${nach.y}`)) return null;
  const weg: Ort[] = [];
  for (let l: Ort | null = nach; l && vorher.get(`${l.x},${l.y}`) !== null;) {
    weg.unshift(l);
    l = vorher.get(`${l.x},${l.y}`) ?? null;
  }
  return weg;
}

/**
 * Die Stücke von `p` nach `q` innerhalb eines Kachelschritts: gerade, sonst über einen Knick (erst
 * die Achse des Schritts, dann quer, oder umgekehrt), sonst über die Lagen beider Kacheln; ohne
 * freien Weg die gerade Strecke (der Held stößt dann an, die Führung plant neu).
 */
function stuecke(a: Feld, b: Feld, p: Ort, q: Ort, frei: Zellfrei): Ort[] {
  if (p.x === q.x || p.y === q.y) {
    if (streckeFrei(p, q, frei)) return [q];
  }
  const waagerecht = a.y === b.y;
  const knicke = waagerecht
    ? [
        { x: q.x, y: p.y },
        { x: p.x, y: q.y },
      ]
    : [
        { x: p.x, y: q.y },
        { x: q.x, y: p.y },
      ];
  for (const k of knicke) {
    if (streckeFrei(p, k, frei) && streckeFrei(k, q, frei)) return [k, q];
  }
  const von = naechsteLage(a, p, frei);
  const nach = naechsteLage(b, q, frei);
  const lagen = von && nach ? lagenweg(a, b, von, nach, frei) : null;
  if (!lagen) return [q];
  return achsentreu(p, [...lagen.map(punktDerLage), q], frei);
}

/**
 * Macht aus schrägen Übergängen (Anschluss an die Lagen, höchstens 2 Pixel daneben) zwei gerade
 * Stücke über die Ecke, die frei ist (sonst die erste).
 */
function achsentreu(start: Ort, punkte: readonly Ort[], frei: Zellfrei): Ort[] {
  const ergebnis: Ort[] = [];
  let a = start;
  for (const b of punkte) {
    if (a.x !== b.x && a.y !== b.y) {
      const ecken = [
        { x: b.x, y: a.y },
        { x: a.x, y: b.y },
      ];
      const ecke = ecken.find((e) => streckeFrei(a, e, frei) && streckeFrei(e, b, frei));
      ergebnis.push(ecke ?? (ecken[0] as Ort));
    }
    ergebnis.push(b);
    a = b;
  }
  return ergebnis;
}

/** Lässt Punkte weg, die auf einer Geraden mit ihren Nachbarn liegen (gleicher Blick). */
function ohneZwischenpunkte(punkte: readonly Wegpunkt[], start: Ort): Wegpunkt[] {
  const ergebnis: Wegpunkt[] = [];
  let vorher: Ort = start;
  for (let i = 0; i < punkte.length; i++) {
    const p = punkte[i] as Wegpunkt;
    const naechster = punkte[i + 1];
    if (Math.abs(p.x - vorher.x) + Math.abs(p.y - vorher.y) < WINZIG) continue;
    const gerade =
      naechster !== undefined &&
      naechster.blick === p.blick &&
      ((vorher.x === p.x && p.x === naechster.x) || (vorher.y === p.y && p.y === naechster.y));
    if (!gerade) {
      ergebnis.push(p);
      vorher = p;
    }
  }
  return ergebnis;
}

/**
 * Die Wegpunkte eines Kachelwegs. Eingaben: Punkt der Figur jetzt (Pixel), Startkachel, die Kacheln
 * des Wegs (ohne Start), die Abfrage des Standpunkts je Kachel (standlage.ts, punktAuf) und „Zelle
 * frei?“ (ohne sie gerade von Standpunkt zu Standpunkt). Ausgabe: Punkte mit Blick; der letzte ist
 * der Standpunkt der Zielkachel.
 * Sonderfall: leerer Weg → keine Punkte (die Figur bleibt, wo sie ist).
 * Beispiel: siehe Dateikopf.
 */
export function wegpunkte(
  jetzt: Ort,
  start: Feld,
  weg: readonly Feld[],
  standpunkt: (feld: Feld) => Ort,
  frei?: Zellfrei,
): Wegpunkt[] {
  const punkte: Wegpunkt[] = [];
  let feld = start;
  let p = jetzt;
  for (const naechstes of weg) {
    const blick = blickZu(feld, naechstes) ?? "unten";
    const q = standpunkt(naechstes);
    const teile = frei ? stuecke(feld, naechstes, p, q, frei) : [q];
    for (const s of teile) punkte.push({ ...s, blick });
    feld = naechstes;
    p = q;
  }
  return ohneZwischenpunkte(punkte, jetzt);
}
