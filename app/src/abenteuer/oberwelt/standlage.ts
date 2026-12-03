/**
 * Standlagen: Auf welcher Kachel kann der Held stehen, wo genau, und kommt er zur Nachbarkachel?
 * Gerechnet in Zellen von 4 Pixeln (feinsperren.ts) mit dem Fußkörper (12 × 4 Pixel,
 * heldkoerper.ts), nicht in ganzen Kacheln.
 *
 * Warum (Auftrag „Geländer auf schmalen Stegen“, 2.12.2026, KARTENREGELN 6.14): Ankunft, Tippschritt,
 * geführte Wege und Lauftests rechneten in ganzen Kacheln; eine Kachel mit einer gesperrten
 * Geländerzelle galt als ganz gesperrt. Auf einem Steg von 2 bis 4 Kacheln Breite blieb dann keine
 * freie Bahn, obwohl der Held (Fußstreifen 12 × 4) zwischen den Geländern Platz hat. Seitdem zählt
 * eine Kachel als Standkachel, wenn der Fußkörper in einer Lage frei steht, deren Mitte auf der
 * Kachel liegt (dieselbe Regel wie mittenkacheln.ts und pipeline/abenteuer/engstelle.py,
 * mittenkachel), und ein Schritt zur Nachbarkachel gilt, wenn zwei Lagen an der Grenze frei sind.
 * Wo ganze Kacheln frei sind, ändert sich nichts: Jede ganz freie Kachel ist eine Standkachel.
 * Rolle: reine Logik ohne Phaser für sperrkarte.ts (Szene), ankunft.ts und die Lauftests
 * (mittenkacheln.ts, uebergangslauf.ts); gleiche Regel in pipeline/abenteuer/durchgang.py
 * (betretbare_kacheln) und engstelle.py.
 * Abhängigkeiten: heldkoerper.ts, koerpertiefe.ts.
 * Beispiel: Steg quer, Geländer in den Zellreihen 1 und 7 der Kacheln (51..57, 8..9): Kachel (54, 8)
 * ist Standkachel (Lagen in den Zellreihen 34 und 35), (54, 9) auch (Reihen 36 bis 38); der Held
 * steht auf (54, 9) 4 Pixel über der Kachelmitte, sonst läge sein Fuß im unteren Geländer.
 */
import { KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN, KOERPER_ZELLEN } from "./heldkoerper";
import { tiefeReicht, tiefeReichtLage } from "./koerpertiefe";

/** Zellen je Kachelkante und Kantenlänge einer Zelle in Pixeln (feinsperren.ts). */
const ZELLEN = 4;
const ZELLE_PX = 4;
/** Der Fußkörper in Zellen (3 × 1). */
const { breite: KB, hoehe: KH } = KOERPER_ZELLEN;

/** Ein Feld in Kachelkoordinaten oder ein Punkt in Kartenpixeln. */
export interface Ort {
  readonly x: number;
  readonly y: number;
}

/** Abfrage „kommt der Held von `von` zur Nachbarkachel `nach`?“. */
export type Schritt = (von: Ort, nach: Ort) => boolean;

/**
 * Abfrage „ist diese Kachel frei?“, an der optional die Schrittabfrage hängt (Wegsuchen in
 * uebergangslauf.ts und gefuehrterweg.ts nehmen sie mit, ohne dass jeder Aufrufer sie weiterreicht).
 */
export type Begehbar = ((x: number, y: number) => boolean) & {
  readonly schritt?: Schritt;
  /** Wo eine Figur auf der Kachel steht (standpunkt); ohne Angabe die Kachelmitte. */
  readonly punkt?: (feld: Ort) => Ort;
};

/** Hängt die Schrittabfrage (und den Standpunkt) an die Kachelabfrage. */
export function mitSchritt(
  frei: (x: number, y: number) => boolean,
  schritt: Schritt,
  punkt?: (feld: Ort) => Ort,
): Begehbar {
  return Object.assign((x: number, y: number) => frei(x, y), {
    schritt,
    ...(punkt ? { punkt } : {}),
  });
}

/**
 * Der Punkt einer Figur auf der Kachel `feld`: der Standpunkt, den `frei` kennt, sonst die
 * Kachelmitte. Beispiel: ohne Standpunkt, Kachel (3, 13) → (56, 216).
 */
export function punktAuf(frei: Begehbar, feld: Ort, kachel: number): Ort {
  return kachelpunkt(frei.punkt, feld, kachel);
}

/** Die Abfrage „wo steht eine Figur auf dieser Kachel?“ (Standlagen.punkt). */
export type Punktabfrage = (feld: Ort) => Ort;

/**
 * Der Punkt einer Figur auf der Kachel `feld` nach der Abfrage `punkt` (Standlagen.punkt), ohne
 * Abfrage die Kachelmitte. Die eine Regel für alle Figurenarten (Held, Figuren der Karte, Statisten,
 * Begleiter, geführte Wege), damit auf einem Steg alle zwischen den Geländern stehen.
 * Beispiel: Steg der Eisenbrücke, Kachel (21, 51) → (344, 816) statt der Mitte (344, 824).
 */
export function kachelpunkt(punkt: Punktabfrage | undefined, feld: Ort, kachel: number): Ort {
  return punkt?.(feld) ?? { x: (feld.x + 0.5) * kachel, y: (feld.y + 0.5) * kachel };
}

/**
 * Der Punkt einer Figur zwischen Kacheln (x, y in Kacheln, die Kachelmitte ganzzahlig, wie die
 * Bewegung der Statisten, belebungsbewegung.ts): die Mitte plus der Versatz des Standpunkts,
 * zwischen den Nachbarkacheln gleitend gemischt (bilinear), damit eine Gehende auf dem Steg nicht
 * an jeder Kachelgrenze um 4 Pixel springt.
 * Warum (Befund 3.12.2026): Statisten auf Stegen gingen in der Kachelmitte und damit im Geländer.
 * Beispiel: Eisenbrücke, x 21,5 auf Reihe 51 → y 816 (beide Kacheln 8 Pixel über der Mitte).
 * Sonderfall: ohne Abfrage oder auf ganz freien Kacheln die Mitte wie bisher.
 */
export function punktZwischen(
  punkt: Punktabfrage | undefined,
  x: number,
  y: number,
  kachel: number,
): Ort {
  const mitte = { x: (x + 0.5) * kachel, y: (y + 0.5) * kachel };
  if (!punkt) return mitte;
  const [x0, y0] = [Math.floor(x), Math.floor(y)];
  const [ax, ay] = [x - x0, y - y0];
  let [vx, vy] = [0, 0];
  for (const [dx, dy, gewicht] of [
    [0, 0, (1 - ax) * (1 - ay)],
    [1, 0, ax * (1 - ay)],
    [0, 1, (1 - ax) * ay],
    [1, 1, ax * ay],
  ] as const) {
    if (gewicht === 0) continue;
    const feld = { x: x0 + dx, y: y0 + dy };
    const p = punkt(feld);
    vx += gewicht * (p.x - (feld.x + 0.5) * kachel);
    vy += gewicht * (p.y - (feld.y + 0.5) * kachel);
  }
  return { x: mitte.x + vx, y: mitte.y + vy };
}

/** Setzt eine Figur (etwa den Helden) auf ihren Punkt der Kachel `feld` (punktAuf). */
export function stelleAuf(
  figur: { setPosition: (x: number, y: number) => unknown },
  frei: Begehbar,
  feld: Ort,
  kachel: number,
): void {
  const p = punktAuf(frei, feld, kachel);
  figur.setPosition(p.x, p.y);
}

/** Abfrage „ist diese Zelle (4 Pixel) frei?“; außerhalb der Karte nicht frei. */
export type Zellfrei = (zx: number, zy: number) => boolean;

/** Die Abfragen einer Karte für Standkacheln, Schritte und Standpunkte (mit Zwischenspeicher). */
export interface Standlagen {
  /** Kann der Held auf der Kachel (x, y) stehen? */
  readonly kachel: (x: number, y: number) => boolean;
  /** Kommt er von der Kachel `von` zur Nachbarkachel `nach` (vier Richtungen)? */
  readonly schritt: Schritt;
  /** Der Punkt der Figur (Pixel) auf der Kachel, möglichst die Kachelmitte (standpunkt). */
  readonly punkt: (feld: Ort) => Ort;
}

/**
 * Steht der Fußkörper mit der linken oberen Zelle (zx, zy) frei, mit Körpertiefe (koerpertiefe.ts)?
 * Beispiel: drei freie Zellen nebeneinander in einer Bahn von 5 Zellen Höhe → true.
 */
export function lageFrei(frei: Zellfrei, zx: number, zy: number): boolean {
  for (let i = 0; i < KB * KH; i++) if (!frei(zx + (i % KB), zy + Math.floor(i / KB))) return false;
  return tiefeReichtLage(frei, zx, zy);
}

/**
 * Die Lagen (linke obere Zelle) mit der Körpermitte auf der Kachel (x, y), wie kachelDerLage in
 * heldkoerper.ts: Spalten 4x − 1 bis 4x + 2, Reihen 4y bis 4y + 3, die nächsten zur Ruhelage zuerst.
 */
export function lagenDerKachel(x: number, y: number): Ort[] {
  const lagen: Ort[] = [];
  for (const dy of [3, 2, 1, 0]) {
    for (const dx of [0, 1, -1, 2]) lagen.push({ x: ZELLEN * x + dx, y: ZELLEN * y + dy });
  }
  return lagen;
}

/** Der Punkt der Figur (Pixel) zu einer Lage: Mitte in x, Oberkante KOERPER_OBEN unter dem Punkt. */
function punktDerLage(zx: number, zy: number): Ort {
  return { x: zx * ZELLE_PX + KOERPER_HALB, y: zy * ZELLE_PX - KOERPER_OBEN };
}

/** Ist der Fußkörper am Punkt (Pixel, nicht auf Zellen ausgerichtet) frei, mit Körpertiefe? */
function punktFrei(frei: Zellfrei, p: Ort): boolean {
  const links = Math.floor((p.x - KOERPER_HALB) / ZELLE_PX);
  const rechts = Math.ceil((p.x + KOERPER_HALB) / ZELLE_PX) - 1;
  const oben = Math.floor((p.y + KOERPER_OBEN) / ZELLE_PX);
  const unten = Math.ceil((p.y + KOERPER_UNTEN) / ZELLE_PX) - 1;
  for (let zy = oben; zy <= unten; zy++) {
    for (let zx = links; zx <= rechts; zx++) if (!frei(zx, zy)) return false;
  }
  return tiefeReicht(frei, p.x, p.y);
}

/** Schlüssel einer Lage für Mengen. */
const schluessel = (zx: number, zy: number) => `${zx},${zy}`;

/**
 * Der Hauptteil einer Kachel: die größte Gruppe freier Lagen der Kachel, die durch Schritte von
 * einer Zelle zusammenhängen (bei Gleichstand die mit der Lage nächst der Ruhelage), als Schlüssel
 * „zx,zy“. Warum: Ein Geländer quer durch die Kachel teilt sie (ein Streifen Wiese über dem
 * Geländer, das Deck darunter); als Kachel des Wegs zählt nur der größere Teil, sonst führte ein
 * Weg von der Wiese über das Geländer aufs Deck.
 * Beispiel: Kachel mit freier Zellreihe 0, Geländer in Reihe 1, Deck in Reihe 2 und 3 → die acht
 * Lagen des Decks.
 */
export function hauptteil(
  lage: (zx: number, zy: number) => boolean,
  x: number,
  y: number,
): Set<string> {
  const offen = new Set(
    lagenDerKachel(x, y)
      .filter((l) => lage(l.x, l.y))
      .map((l) => schluessel(l.x, l.y)),
  );
  let bester = new Set<string>();
  for (const anfang of [...offen]) {
    if (!offen.has(anfang)) continue;
    const teil = new Set([anfang]);
    offen.delete(anfang);
    for (const k of teil) {
      const [zx, zy] = k.split(",").map(Number) as [number, number];
      for (const n of [
        schluessel(zx + 1, zy),
        schluessel(zx - 1, zy),
        schluessel(zx, zy + 1),
        schluessel(zx, zy - 1),
      ]) {
        if (offen.delete(n)) teil.add(n);
      }
    }
    if (teil.size > bester.size) bester = teil;
  }
  return bester;
}

/** Der Standpunkt zu einem Hauptteil (standpunkt), ohne Teil die Kachelmitte. */
function punktImTeil(feld: Ort, kachel: number, frei: Zellfrei, teil: ReadonlySet<string>): Ort {
  const mitte = { x: (feld.x + 0.5) * kachel, y: (feld.y + 0.5) * kachel };
  // Die Ruhelage gehört zum Teil, wenn ihre linke Zelle es tut (dieselbe Reihe, Spalte 4x).
  const ruhe = teil.has(schluessel(ZELLEN * feld.x, ZELLEN * feld.y + ZELLEN - 1));
  if (ruhe && punktFrei(frei, mitte)) return mitte;
  // Kandidaten: jede Lage des Teils; dazu die Kachelmitte in x über einer Zellreihe, in der die
  // beiden Lagen unter dem mittigen Körper (Spalten 4x und 4x + 1) zum Teil gehören.
  const kandidaten = [...teil].map((k) => {
    const [zx, zy] = k.split(",").map(Number) as [number, number];
    const p = punktDerLage(zx, zy);
    const mittig = zx === ZELLEN * feld.x && teil.has(schluessel(zx + 1, zy));
    return mittig ? { x: mitte.x, y: p.y } : p;
  });
  let beste: Ort | null = null;
  let abstand = Number.POSITIVE_INFINITY;
  for (const p of kandidaten) {
    const d = Math.abs(p.x - mitte.x) + Math.abs(p.y - mitte.y);
    if (d < abstand) [beste, abstand] = [p, d];
  }
  return beste ?? mitte;
}

/**
 * Wo eine Figur auf der Kachel `feld` steht: die Kachelmitte, wenn ihr Fußkörper dort im Hauptteil
 * frei ist, sonst der Punkt der nächsten Lage des Hauptteils (Fußkachel bleibt `feld`); ohne freie
 * Lage die Kachelmitte.
 * Beispiel: Kachel (54, 9) des Stegs oben → (872, 148) statt (872, 152).
 */
export function standpunkt(feld: Ort, kachel: number, frei: Zellfrei): Ort {
  const teil = hauptteil((zx, zy) => lageFrei(frei, zx, zy), feld.x, feld.y);
  return punktImTeil(feld, kachel, frei, teil);
}

/**
 * Der Schritt zwischen zwei Nachbarkacheln: waagerecht über eine Zellreihe, in der die letzte Lage
 * des einen und die erste des anderen Hauptteils liegen; senkrecht ebenso über eine Zellspalte.
 * Beispiel: Geländerreihe zwischen Wiese (54, 7) und Steg (54, 8) → kein Schritt, obwohl beide
 * Kacheln Standkacheln sind.
 */
function schrittFrei(
  teil: (x: number, y: number) => ReadonlySet<string>,
  von: Ort,
  nach: Ort,
): boolean {
  const dx = nach.x - von.x;
  const dy = nach.y - von.y;
  if (Math.abs(dx) + Math.abs(dy) !== 1) return false;
  const [a, b] =
    dx + dy > 0
      ? [teil(von.x, von.y), teil(nach.x, nach.y)]
      : [teil(nach.x, nach.y), teil(von.x, von.y)];
  if (dy === 0) {
    const links = ZELLEN * Math.min(von.x, nach.x) + 2;
    for (let r = 0; r < ZELLEN; r++) {
      const zy = ZELLEN * von.y + r;
      if (a.has(schluessel(links, zy)) && b.has(schluessel(links + 1, zy))) return true;
    }
    return false;
  }
  const oben = ZELLEN * Math.max(von.y, nach.y);
  for (const d of [0, 1, -1, 2]) {
    const zx = ZELLEN * von.x + d;
    if (a.has(schluessel(zx, oben - 1)) && b.has(schluessel(zx, oben))) return true;
  }
  return false;
}

/**
 * Baut die Abfragen aus „Zelle frei?“. `ganzFrei` (optional): Kacheln, die in ganzen Kacheln frei
 * sind; sie zählen ohne Rechnung (schnell, und dort ändert sich nichts gegenüber früher).
 */
export function standlagenAus(
  frei: Zellfrei,
  kachel: number,
  ganzFrei?: (x: number, y: number) => boolean,
): Standlagen {
  const lagen = new Map<string, boolean>();
  const lage = (zx: number, zy: number): boolean => {
    const k = schluessel(zx, zy);
    let wert = lagen.get(k);
    if (wert === undefined) lagen.set(k, (wert = lageFrei(frei, zx, zy)));
    return wert;
  };
  const teile = new Map<string, Set<string>>();
  const teil = (x: number, y: number): Set<string> => {
    const k = schluessel(x, y);
    let wert = teile.get(k);
    if (wert === undefined) teile.set(k, (wert = hauptteil(lage, x, y)));
    return wert;
  };
  const punkte = new Map<string, Ort>();
  return {
    kachel: (x, y) => ganzFrei?.(x, y) === true || teil(x, y).size > 0,
    schritt: (von, nach) => {
      if (ganzFrei?.(von.x, von.y) && ganzFrei(nach.x, nach.y)) return true;
      return schrittFrei(teil, von, nach);
    },
    punkt: (feld) => {
      // Zwischengespeichert: Statisten fragen in jedem Bild bis zu vier Kacheln (punktZwischen).
      const k = schluessel(feld.x, feld.y);
      let wert = punkte.get(k);
      if (wert === undefined)
        punkte.set(k, (wert = punktImTeil(feld, kachel, frei, teil(feld.x, feld.y))));
      return wert;
    },
  };
}

/** So viele Kacheln weit muss es hinter einem Auslöser weitergehen, damit er keine Wand hat. */
const DURCHGANG_KACHELN = 3;

/**
 * Geht der Held von der Kachel `von` in Richtung `d` durch die Nachbarkachel weiter, drei Kacheln
 * weit über Standkacheln und freie Schritte? Für den Durchgang eines Übergangs (ausloeserebene.ts,
 * mitDurchgang): Das Deck eines Stegs ist keine Wand, die Nische in einer Hauswand schon (auch die
 * Türnische des Wohnwagens in Riverton, gut eine Kachel tief).
 * Beispiel: Auslöser am Ende des Stegs (59, 8), Deck (58, 8) bis (56, 8) → true für links.
 */
export function gehtDurch(lagen: Standlagen, von: Ort, d: Ort): boolean {
  let hier = von;
  for (let i = 0; i < DURCHGANG_KACHELN; i++) {
    const n = { x: hier.x + d.x, y: hier.y + d.y };
    if (!lagen.kachel(n.x, n.y) || !lagen.schritt(hier, n)) return false;
    hier = n;
  }
  return true;
}
