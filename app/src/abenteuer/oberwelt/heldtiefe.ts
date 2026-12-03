/**
 * Zeichentiefe des Helden gegenüber Gebäuden, Zäunen und anderen festen Möbeln (Befund des Autors,
 * 25.11.2026: „Wenn ich an Häuser herantrete, verschwinde ich hinter dem Haus“).
 *
 * Warum: Jedes Möbel hat eine einzige Zeichentiefe (zeichentiefe.ts, Mitte seiner untersten
 * gesperrten Kachelreihe), der Held die Höhe seines Fußpunkts. Das stimmt vor und hinter einem
 * Möbel, aber nicht daneben: Zwischen den Villen in Maple Falls läuft der Held durch eine Lücke von
 * einer Kachel, neben einem Zaunpfahl mit feiner Maske steht er in derselben Kachel. Sein Fuß liegt
 * dort höher als die Tiefe des Nachbarn, und das Bild des Nachbarn deckte die halbe Figur zu.
 * Regel: Der Held steht hinter einem Möbel, wenn eine gesperrte Zelle dieses Möbels in seinen
 * Spalten tiefer reicht als sein Fuß (das Möbel steht zwischen ihm und dem Betrachter) oder wenn er
 * ganz nördlich der gesperrten Fläche steht (hinter einer Zaunreihe, schräg hinter einer Hausecke).
 * Sonst steht er davor oder daneben und wird über dem Möbel gezeichnet. Die Tiefe des Helden bleibt
 * sein Fußpunkt, solange das schon stimmt; sonst rückt sie knapp über die Möbel, vor denen er steht,
 * und bleibt unter denen, hinter denen er steht.
 * Bäume (Krone über dem Stamm) und Möbel ohne Kollision behalten die einfache Regel: Neben dem
 * Stamm unter der Krone gehört der Held unter die Krone.
 * Sichtbar (Inventur 3.12.2026): Ob ein Möbel den Helden überhaupt berührt, entscheiden die
 * sichtbaren Umrisse beider Bilder (sitzumriss.ts), nicht ihre Rahmen mit durchsichtigem Rand; ein
 * Restteil neben Teilbereichen ohne Sperre in den Spalten des Helden urteilt mit dem ganzen Bild.
 * Abhängigkeiten: begehbar.ts (sperreMoebel), feinsperren.ts (Zellen), heldkoerper.ts,
 * teilbereiche.ts, zeichentiefe.ts; die Umrisse misst die Szene (sitzumriss.ts).
 * Beispiel: Zaunpfahl (160, 320) mit Tiefe 328, Held daneben auf (168, 326): keine Sperrzelle des
 * Pfahls in seinen Spalten → Tiefe knapp über 328 statt 326.
 */
import { sperreMoebel, type Sperrangabe } from "./begehbar";
import { ZELLEN } from "./feinsperren";
import { KOERPER_HALB, KOERPER_UNTEN } from "./heldkoerper";
import type { Moebel } from "./moebel";
import { andereFiguren, tiefeBeiFiguren } from "./figurtiefe";
import { bildteile, bodenbereiche, type Bildausschnitt } from "./teilbereiche";

/** So knapp rückt der Held über oder unter eine Möbeltiefe (kleiner als jeder Pixelschritt). */
const KNAPP = 0.01;
/** Arten, für die die einfache Regel bleibt (Krone über dem Stamm). */
const OHNE_SEITENREGEL = new Set(["baum"]);

/** Ein Rechteck in Weltpixeln. */
export interface Bildrechteck {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/** Was die Regel von einem Möbel braucht: Tiefe, Bild und je Zellspalte die unterste Sperre. */
export interface Tiefenmoebel {
  readonly name: string;
  readonly tiefe: number;
  readonly bild: Bildrechteck;
  /** Zellspalte (4 Pixel) → Unterkante der untersten gesperrten Zelle in Pixeln. */
  readonly unterkante: ReadonlyMap<number, number>;
  /** Oberkante der obersten gesperrten Zelle in Pixeln. */
  readonly oberkante: number;
  /**
   * Bei einem Restteil neben Teilbereichen (teilbereiche.ts): die Unterkanten des ganzen Bildes. Sie
   * gelten, wo das Restteil in den Spalten des Helden keine Sperre hat (Bahnhof Riverton: neben dem
   * Turmdach hinter dem Flügel). Teile mit eigener Linie (Pfosten, Handlauf) zählen nur für sich.
   */
  readonly ganzUnterkante?: ReadonlyMap<number, number>;
  /** Bodenbereiche in Weltpixeln (teilbereiche.ts): Fuß darin → der Held liegt über dem Bild. */
  readonly boden?: readonly Bildrechteck[];
}

/** Ein Möbel, so weit die Regel es braucht (moebel.ts, Moebel; im Test aus der Karte gebaut). */
export interface Tiefenquelle {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly angabe: Sperrangabe & { readonly art?: string };
  readonly kollision?: boolean;
  readonly tiefe: number;
  /** Nur dieses Teil des Bildes (teilbereiche.ts): Bild und Sperrzellen darin, eigene Tiefe. */
  readonly ausschnitt?: Bildausschnitt;
  /** Bodenbereiche des Bildes in Weltpixeln (Katalogfeld `boden_bereiche`, bodenbereiche()). */
  readonly boden?: readonly Bildrechteck[];
  /** Restteil neben Teilbereichen (Tiefe des ganzen Bildes, keine eigene Linie). */
  readonly rest?: boolean;
  /** Sichtbarer Umriss des ganzen Bildes in Weltpixeln (ohne durchsichtigen Rand, sitzumriss.ts). */
  readonly sichtbar?: Bildrechteck;
}

/**
 * Die Quellen eines Möbels: eine je Bildteil (teilbereiche.ts), sonst das ganze Bild mit seiner Tiefe.
 * Bodenbereiche gelten für alle Teile außer Teilbereichen mit eigener Linie (Restbefund 2.12.2026,
 * Saloontreppe gt27SaloonTreppe): Ein aufrechtes Teil wie der vordere Handlauf steht vor dem Helden
 * auf den Stufen und deckt ihn nach seiner Linie, statt mit dem ganzen Bild unter ihn zu rutschen.
 * Beispiel: Villa mit Teilbereich Haus über der Veranda → vier Quellen (Teil, drei Restteile).
 */
export function tiefenquellen(
  m: Moebel,
  kachel: number,
  sichtbar?: Bildrechteck | null,
): Tiefenquelle[] {
  const boden = bodenbereiche(m);
  const mitBoden = { ...(boden.length > 0 ? { boden } : {}), ...(sichtbar ? { sichtbar } : {}) };
  return bildteile(m, kachel).map((t) => {
    const b = t.linie ? (sichtbar ? { sichtbar } : {}) : mitBoden;
    return t.ganz
      ? { ...m, tiefe: t.tiefe, ...b }
      : {
          ...m,
          tiefe: t.tiefe,
          ausschnitt: t.ausschnitt,
          ...b,
          ...(t.linie ? {} : { rest: true }),
        };
  });
}

/** Liegt die Mitte der Zelle (sx, sy) im Ausschnitt (Weltpixel)? Ohne Ausschnitt immer. */
function imAusschnitt(sx: number, sy: number, zelle: number, r: Bildrechteck | undefined): boolean {
  if (!r) return true;
  const mx = (sx + 0.5) * zelle;
  const my = (sy + 0.5) * zelle;
  return mx >= r.x && mx < r.x + r.breite && my >= r.y && my < r.y + r.hoehe;
}

/**
 * Baut die Angaben für die Regel; nur feste Möbel mit gesperrten Zellen, ohne Bäume.
 * Beispiel: Zaunseite 16 × 16 mit feiner Maske (Pfahl in der Mitte) → Unterkanten nur in den
 * Zellspalten des Pfahls.
 */
export function tiefenmoebel(quellen: readonly Tiefenquelle[], kachel: number): Tiefenmoebel[] {
  const zelle = kachel / ZELLEN;
  const ergebnis: Tiefenmoebel[] = [];
  for (const q of quellen) {
    if (!(q.kollision ?? q.angabe.kollision) || OHNE_SEITENREGEL.has(q.angabe.art ?? "")) continue;
    const zellen = new Set<string>();
    sperreMoebel(zellen, q, q.angabe, kachel, zelle);
    const a = q.ausschnitt;
    const rahmen = a
      ? { x: q.x + a.x, y: q.y + a.y, breite: a.breite, hoehe: a.hoehe }
      : { x: q.x, y: q.y, breite: q.angabe.breite, hoehe: q.angabe.hoehe };
    // Nur der sichtbare Teil deckt den Helden: Der leere Rand eines Bildes (Bahnhofsdach, Hütte
    // neben dem Wohnwagen, Prüfung 3.12.2026) zählt nicht als „neben“ oder „hinter“.
    const bild = q.sichtbar ? schnitt(rahmen, q.sichtbar) : rahmen;
    if (!bild) continue;
    const unterkante = new Map<number, number>();
    const ganz = new Map<number, number>();
    let oberkante = Infinity;
    for (const k of zellen) {
      const [sx, sy] = k.split(",").map(Number) as [number, number];
      // Die Oberkante gilt für das ganze Möbel: Nördlich eines Bildteils (neben der Kirche, auf
      // Höhe ihres Dachs) steht der Held nicht hinter dem Teil, nur nördlich des ganzen Möbels.
      oberkante = Math.min(oberkante, sy * zelle);
      ganz.set(sx, Math.max(ganz.get(sx) ?? 0, (sy + 1) * zelle));
      if (!imAusschnitt(sx, sy, zelle, a && rahmen)) continue;
      unterkante.set(sx, Math.max(unterkante.get(sx) ?? 0, (sy + 1) * zelle));
    }
    if (unterkante.size === 0) continue;
    const boden = q.boden ? { boden: q.boden } : {};
    const teil = a && q.rest ? { ganzUnterkante: ganz } : {};
    ergebnis.push({ name: q.name, tiefe: q.tiefe, bild, unterkante, oberkante, ...boden, ...teil });
  }
  return ergebnis;
}

/** Die Schnittfläche zweier Rechtecke, oder null, wenn sie sich nicht überlappen. */
function schnitt(a: Bildrechteck, b: Bildrechteck): Bildrechteck | null {
  const [x, y] = [Math.max(a.x, b.x), Math.max(a.y, b.y)];
  const breite = Math.min(a.x + a.breite, b.x + b.breite) - x;
  const hoehe = Math.min(a.y + a.hoehe, b.y + b.hoehe) - y;
  return breite > 0 && hoehe > 0 ? { x, y, breite, hoehe } : null;
}

function schneiden(a: Bildrechteck, b: Bildrechteck): boolean {
  return a.x < b.x + b.breite && b.x < a.x + a.breite && a.y < b.y + b.hoehe && b.y < a.y + a.hoehe;
}

/**
 * Steht der Held (Fußpunkt x, y) hinter diesem Möbel? Ja, wenn sein Körper ganz nördlich der
 * gesperrten Fläche endet oder wenn in einer Zellspalte unter seinem Körper eine gesperrte Zelle
 * tiefer reicht als die Unterkante seines Körpers.
 */
export function stehtDahinter(m: Tiefenmoebel, x: number, y: number, kachel: number): boolean {
  const zelle = kachel / ZELLEN;
  const unten = y + KOERPER_UNTEN; // Unterkante des Fußkörpers (heldkoerper.ts)
  if (unten <= m.oberkante) return true;
  const spalten: number[] = [];
  for (let s = Math.floor((x - KOERPER_HALB) / zelle); s * zelle < x + KOERPER_HALB; s++) {
    spalten.push(s);
  }
  // Ein Restteil ohne Sperre in diesen Spalten ist nur ein Ausschnitt des ganzen Körpers: Dann zählt
  // das ganze Bild (hinter dem Bahnhof neben dem Turmdach steht der Held hinter dem Flügel).
  const eigen = spalten.some((s) => m.unterkante.has(s));
  const kanten = eigen || !m.ganzUnterkante ? m.unterkante : m.ganzUnterkante;
  return spalten.some((s) => (kanten.get(s) ?? -Infinity) > unten);
}

/** Steht der Fuß (x, y) in einem Bodenbereich des Möbels (Katalogfeld `boden_bereiche`)? */
function aufDemBoden(m: Tiefenmoebel, x: number, y: number): boolean {
  return (m.boden ?? []).some(
    (r) => x >= r.x && x < r.x + r.breite && y >= r.y && y < r.y + r.hoehe,
  );
}

/** Ergebnis der Regel: die Tiefe und ob sich vor und hinter widersprachen. */
export interface Heldtiefe {
  readonly tiefe: number;
  readonly widerspruch: boolean;
}

/**
 * Die Zeichentiefe des Helden. Eingaben: Fußpunkt (x, y), das Rechteck seines Bildes, die Möbel.
 * Ausgabe: der Fußpunkt, wenn kein Möbel über ihm liegt, vor oder neben dem er steht; sonst knapp
 * über dem höchsten solchen Möbel und unter dem niedrigsten, hinter dem er steht. Die Regel hebt
 * nur, sie senkt nie: Ein Möbel, das schon unter dem Fußpunkt liegt, bleibt dort (sonst zöge ein
 * Pfeiler der Veranda den Helden hinter die ganze Villa). Widersprechen sich beide (hinter dem
 * Kaktus und zugleich neben dem Saloon, dessen Tiefe größer ist), bleibt der Fußpunkt wie bisher:
 * Was vor dem Helden steht, deckt ihn; `widerspruch` meldet den Fall für den Dauertest.
 */
export function heldtiefe(
  x: number,
  y: number,
  bild: Bildrechteck,
  moebel: readonly Tiefenmoebel[],
  kachel: number,
): Heldtiefe {
  // Unter der Fußlinie ist das Bild des Helden leer (Fußrand des Bogens): Ein Möbel, das erst dort
  // beginnt, deckt nichts von ihm (Stuhl direkt vor den Füßen, seit dem Fußkörper 30.11.2026 häufig).
  const sichtbar = { ...bild, hoehe: Math.min(bild.hoehe, y + KOERPER_UNTEN - bild.y) };
  // Nur heben, nie senken: Möbel, die schon unter dem Fußpunkt liegen, bleiben unten (wie bisher).
  const vorn: Tiefenmoebel[] = [];
  const hinten: Tiefenmoebel[] = [];
  for (const m of moebel) {
    // Bodenbereich (Treppe, Absatz über der Sortierlinie): der Held steht auf dem Bild.
    if (aufDemBoden(m, x, y)) vorn.push(m);
    else if (m.tiefe < y || !schneiden(sichtbar, m.bild)) continue;
    else (stehtDahinter(m, x, y, kachel) ? hinten : vorn).push(m);
  }
  const ueber = Math.max(...vorn.map((m) => m.tiefe));
  const unter = Math.min(...hinten.map((m) => m.tiefe));
  if (ueber === -Infinity) return { tiefe: y, widerspruch: false };
  // Gleiche Tiefe vor und hinter (Probe der Bauteil-Ableitung, 28.11.2026): Teile eines Bildes mit
  // derselben Linie (Restteile neben Teilbereichen, Beine eines Wasserturms). Hinter dem einen und
  // neben dem anderen liegt der Held knapp darunter, wie hinter einem ganzen Bild. Zwei verschiedene
  // Bilder (Schrägzaun neben ihm, Tisch vor seinen Füßen, Pavillon Riverton, 30.11.2026): knapp
  // darüber, sonst deckte der Zaun seinen Kopf.
  if (ueber === unter) {
    const teile = new Set(hinten.filter((m) => m.tiefe === unter).map((m) => m.name));
    const einBild = vorn.some((m) => m.tiefe === ueber && teile.has(m.name));
    return { tiefe: einBild ? unter - KNAPP : ueber + KNAPP, widerspruch: false };
  }
  if (ueber > unter) return { tiefe: y, widerspruch: true };
  return { tiefe: Math.min(ueber + KNAPP, (ueber + unter) / 2), widerspruch: false };
}

/**
 * Die Angaben aus den Möbeln der Szene (moebel.ts) mit ihrer Zeichentiefe (zeichentiefe.ts).
 * `sichtbar` misst den sichtbaren Umriss eines Möbelbilds in Weltpixeln (sitzumriss.ts,
 * sichtbarMesser); ohne Messung (null) gilt das ganze Bildrechteck.
 */
export function tiefenmoebelAus(
  moebel: readonly Moebel[],
  kachel: number,
  sichtbar?: (m: Moebel) => Bildrechteck | null,
): Tiefenmoebel[] {
  return tiefenmoebel(
    moebel.flatMap((m) => tiefenquellen(m, kachel, sichtbar?.(m))),
    kachel,
  );
}

/** Was die Szene vom Helden braucht (Phaser-Sprite, hier ohne Phaser). */
interface Heldbild {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly visible: boolean;
  /** Die Szene mit allen Objekten (Phaser `children.list`); fehlt im Test ohne Figuren. */
  readonly scene?: { readonly children: { readonly list: readonly { readonly type?: string }[] } };
  getBounds(): { x: number; y: number; width: number; height: number };
  setDepth(tiefe: number): unknown;
  /** Rahmen und Spiegelung des Bildes (Phaser-Sprite); fehlen im Test. */
  readonly frame?: { readonly width: number; readonly height: number };
  readonly flipX?: boolean;
}

/**
 * Der sichtbare Teil des Heldenbildes in Weltpixeln. Warum: Der Rahmen des PixelLab-Bogens ist
 * 32 Pixel breit, der Held selbst nur etwa 21 (Spalten 5 bis 26, gezeichnet mit 2/3: 14 statt
 * 21 Pixel). Mit dem ganzen Rahmen streifte er neben einem Haus dessen Rand, obwohl ihn dort kein
 * Pixel deckt (Prüfung 3.12.2026). Eingaben: Grenzen des Sprites, sichtbarer Umriss im Rahmen
 * (sitzumriss.ts, sichtbarImSprite). Ohne Umriss oder Rahmen bleiben die Grenzen.
 * Beispiel: Grenzen 100, 200, 21 × 21 (Rahmen 32), Umriss 5, 0, 21 × 32 → 103,3, 200, 13,8 × 21.
 */
export function sichtbaresHeldbild(
  held: Heldbild,
  umriss: Bildrechteck | null | undefined,
): Bildrechteck {
  const r = held.getBounds();
  const rahmen = held.frame;
  if (!umriss || !rahmen || rahmen.width <= 0 || rahmen.height <= 0) {
    return { x: r.x, y: r.y, breite: r.width, hoehe: r.height };
  }
  const [sx, sy] = [r.width / rahmen.width, r.height / rahmen.height];
  const links = held.flipX ? rahmen.width - umriss.x - umriss.breite : umriss.x;
  return {
    x: r.x + links * sx,
    y: r.y + umriss.y * sy,
    breite: umriss.breite * sx,
    hoehe: umriss.hoehe * sy,
  };
}

/**
 * Setzt die Tiefe des Helden nach der Regel (szene.ts, jedes Bild): erst nach den Möbeln, dann nach
 * den Figuren, deren Bild er überlappt (figurtiefe.ts: wer weiter unten steht, liegt davor).
 * `umriss`: sichtbarer Teil des aktuellen Rahmens (sitzumriss.ts); gegen die Möbel zählt nur er.
 */
export function setzeHeldtiefe(
  held: Heldbild,
  moebel: readonly Tiefenmoebel[],
  kachel: number,
  umriss?: Bildrechteck | null,
): void {
  const r = held.getBounds();
  const bild = { x: r.x, y: r.y, breite: r.width, hoehe: r.height };
  const sichtbar = sichtbaresHeldbild(held, umriss);
  const tiefe = heldtiefe(held.x, held.y, sichtbar, moebel, kachel).tiefe;
  const andere = andereFiguren(held, held.scene?.children.list ?? [], kachel);
  held.setDepth(tiefeBeiFiguren(tiefe, held.y, bild, andere));
}
