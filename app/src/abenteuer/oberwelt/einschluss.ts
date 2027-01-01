/**
 * Schutz vor dem Einschluss: Steht der Held beim Laden einer Karte in einer kleinen Nische, aus
 * der er keinen Übergang mehr erreicht, rückt er auf das nächste Feld, von dem aus es weitergeht.
 *
 * Warum: Karten haben Fassungen (kartenfassung.ts), und nach einer Partie lädt die Welt neu. Im
 * Clubraum von Maple Falls stellt die Fassung „bildschirm“ (nach der Szene mit Victor) ein Pult
 * neben Coach Delgado. Wer den Coach von rechts angesprochen hatte, stand danach zwischen Coach,
 * Pult, Regal und Schreibtisch und kam nie wieder heraus (Spieler-Durchlauf, 18.11.2026). Solche
 * Fallen entstehen bei jedem Umbau einer Fassung neu; deshalb prüft die Oberwelt die Stelle bei
 * jedem Laden, statt jede Karte einzeln zu sichern.
 * Rolle im Gesamtbild: Reine Logik ohne Phaser; oberwelt/useWeltladen.ts ruft `ausEinschluss` vor
 * dem Start der Szene. Gerechnet wird in Zellen von 4 Pixeln mit dem Fußkörper des Helden (12 × 4,
 * heldkoerper.ts) wie die Physik der Szene (mittenkacheln.ts, sperrzellen); Figuren und feste
 * Statisten sperren ihren Fußstreifen, Sitzende Kachel und Kachel darüber (figurenzellen).
 * Abhängigkeiten: begehbar.ts, mittenkacheln.ts, feinsperren.ts, heldkoerper.ts, koerpertiefe.ts.
 * Beispiel: Held auf (16, 4), ringsum Coach, Pult und Regal, Übergang „schule“ unten im Raum →
 * neues Feld (17, 5) rechts neben dem Pult. Sonderfälle: Karte ohne Übergang, großer abgetrennter Bereich
 * (anderes Ufer, Insel) oder kein besseres Feld → null, der Held bleibt, wo er ist.
 */
import type { Sperrangabe, Tiledkarte } from "./begehbar";
import { ZELLEN } from "./feinsperren";
import { KOERPER_HALB, KOERPER_OBEN, KOERPER_ZELLEN, kachelDerLage } from "./heldkoerper";
import { tiefeReicht, tiefeReichtLage } from "./koerpertiefe";
import { figurenzellen, sperrzellen } from "./mittenkacheln";

/** Der Fußkörper des Helden in Zellen (12 × 4 Pixel, heldkoerper.ts). */
const { breite: KB, hoehe: KH } = KOERPER_ZELLEN;
/** Kantenlänge einer Zelle und ihre Hälfte in Pixeln (feinsperren.ts, ZELLEN je Kachel). */
const ZELLE_PX = 4;
const HALBE_ZELLE = ZELLE_PX / 2;
/**
 * Bis zu so vielen Kacheln gilt ein abgeschlossener Bereich als Nische. Größere Bereiche ohne
 * Übergang sind gewollt (Ufer, die nur ein Dialog verbindet) und bleiben unangetastet.
 */
export const NISCHE_HOECHSTENS = 16;

/** Die vier Nachbarrichtungen (auch für die Dauerprüfung ansprechbar.ts). */
export const SCHRITTE = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
] as const;

/** Ein Feld in Kachelkoordinaten. */
interface Feld {
  readonly x: number;
  readonly y: number;
}

/** Das Zellraster einer Karte: gesperrte Zellen und die Frage, ob der Körper an eine Lage passt. */
interface Raster {
  readonly breite: number;
  readonly hoehe: number;
  /** Passt der Körper mit der linken oberen Zelle (x, y)? */
  readonly passt: (x: number, y: number) => boolean;
  /** Reicht die Körpertiefe auch zwischen zwei Nachbarlagen (der Held gleitet pixelweise)? */
  readonly schritt: (x: number, y: number, nx: number, ny: number) => boolean;
  /** Ist die ganze Kachel frei (alle 16 Zellen)? Dort steht der Held mittig, ohne anzustoßen. */
  readonly kachelFrei: (x: number, y: number) => boolean;
}

/**
 * Ob die Körpertiefe auch zwischen zwei Nachbarlagen reicht: Der Held gleitet pixelweise, dazwischen
 * liegt der Streifen 2 Pixel daneben und berührt eine Spalte oder Reihe mehr (koerpertiefe.ts).
 */
function schrittpruefung(
  zelleFrei: (x: number, y: number) => boolean,
): (x: number, y: number, nx: number, ny: number) => boolean {
  return (x, y, nx, ny) => {
    const px = Math.min(x, nx) * ZELLE_PX + KOERPER_HALB + (nx !== x ? HALBE_ZELLE : 0);
    const py = Math.min(y, ny) * ZELLE_PX - KOERPER_OBEN + (ny !== y ? HALBE_ZELLE : 0);
    return tiefeReicht(zelleFrei, px, py);
  };
}

/** Baut das Zellraster: Wände, Möbel, feine Sperren, dazu Figuren und feste Statisten. */
export function baueRaster(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  kachel: number,
): Raster {
  const breite = karte.width * ZELLEN;
  const hoehe = karte.height * ZELLEN;
  const zu = new Uint8Array(breite * hoehe);
  const sperre = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < breite && y < hoehe) zu[y * breite + x] = 1;
  };
  for (const z of sperrzellen(karte, moebel, kachel)) {
    const [x, y] = z.split(",").map(Number) as [number, number];
    sperre(x, y);
  }
  // Figuren: Stehende nur der Fußstreifen, Sitzende Kachel und Kachel darüber (mittenkacheln.ts).
  for (const z of figurenzellen(karte, moebel, kachel)) {
    const [x, y] = z.split(",").map(Number) as [number, number];
    sperre(x, y);
  }
  const zelleFrei = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < breite && y < hoehe && !zu[y * breite + x];
  const passt = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x + KB > breite || y + KH > hoehe) return false;
    for (let dy = 0; dy < KH; dy++) {
      for (let dx = 0; dx < KB; dx++) if (zu[(y + dy) * breite + x + dx]) return false;
    }
    return tiefeReichtLage(zelleFrei, x, y); // Körpertiefe (koerpertiefe.ts)
  };
  const kachelFrei = (x: number, y: number): boolean => {
    for (let i = 0; i < ZELLEN * ZELLEN; i++) {
      const zx = x * ZELLEN + (i % ZELLEN);
      const zy = y * ZELLEN + Math.floor(i / ZELLEN);
      if (zx < 0 || zy < 0 || zx >= breite || zy >= hoehe || zu[zy * breite + zx]) return false;
    }
    return true;
  };
  return { breite, hoehe, passt, schritt: schrittpruefung(zelleFrei), kachelFrei };
}

/** Die Kachel (Nummer y × Kartenbreite + x), auf der die Mitte des Körpers in dieser Lage steht. */
function kachelNummer(r: Raster, lage: number): number {
  const k = kachelDerLage(lage % r.breite, Math.floor(lage / r.breite), ZELLEN);
  return k.y * (r.breite / ZELLEN) + k.x;
}

/** Die Lagen des Körpers (Nummer y × Breite + x), deren Mitte auf einer der Kacheln steht. */
export function lagenAuf(r: Raster, kacheln: readonly Feld[]): number[] {
  const lagen: number[] = [];
  // So viele Zellen vor der Kachel beginnt die erste Lage, deren Mitte noch auf ihr liegt.
  const vorX = Math.floor(KB / 2);
  const vorY = Math.floor(KH / 2);
  for (const k of kacheln) {
    for (let y = k.y * ZELLEN - vorY; y < k.y * ZELLEN + ZELLEN - vorY; y++) {
      for (let x = k.x * ZELLEN - vorX; x < k.x * ZELLEN + ZELLEN - vorX; x++) {
        if (r.passt(x, y)) lagen.push(y * r.breite + x);
      }
    }
  }
  return lagen;
}

/**
 * Alle Kacheln, auf denen die Mitte des Körpers von den Startlagen aus stehen kann. Mit `genug`
 * hört die Suche auf, sobald so viele Kacheln gefunden sind (dann ist es keine Nische).
 */
export function erreichbareKacheln(
  r: Raster,
  starts: readonly number[],
  genug: number,
): Set<number> {
  const gesehen = new Uint8Array(r.breite * r.hoehe);
  const offen: number[] = [];
  for (const s of starts) {
    if (gesehen[s]) continue;
    gesehen[s] = 1;
    offen.push(s);
  }
  const kacheln = new Set<number>();
  for (let i = 0; i < offen.length && kacheln.size < genug; i++) {
    const lage = offen[i] as number;
    kacheln.add(kachelNummer(r, lage));
    const x = lage % r.breite;
    const y = Math.floor(lage / r.breite);
    for (const [dx, dy] of SCHRITTE) {
      const nx = x + dx;
      const ny = y + dy;
      if (!r.passt(nx, ny) || !r.schritt(x, y, nx, ny)) continue;
      const n = ny * r.breite + nx;
      if (gesehen[n]) continue;
      gesehen[n] = 1;
      offen.push(n);
    }
  }
  return kacheln;
}

/**
 * Das Feld, auf das der Held rücken soll, oder null, wenn er bleiben kann.
 * Eingaben: Tiled-Karte (ohne abwesende Figuren), Möbelliste, Namen der Übergänge dieser Karte,
 * Feld des Helden, Kachelgröße. Ausgabe: das nächste freie Feld (nach Schritten in x und y), von
 * dem aus ein Übergang erreichbar ist und auf dem selbst kein Übergang liegt.
 * Aufwand: Im gewöhnlichen Fall endet die Suche nach wenigen Kacheln (der Bereich des Helden ist
 * größer als eine Nische); nur in einer Nische wird die ganze Karte abgesucht.
 */
export function ausEinschluss(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  uebergaenge: readonly string[],
  held: Feld,
  kachel: number,
): Feld | null {
  const tueren: Feld[] = karte.layers
    .flatMap((e) => e.objects ?? [])
    .filter((o) => uebergaenge.includes(o.name ?? "") && o.type !== "moebel")
    .map((o) => ({ x: Math.round((o.x ?? 0) / kachel), y: Math.round((o.y ?? 0) / kachel) }));
  if (tueren.length === 0) return null;
  const r = baueRaster(karte, moebel, kachel);
  const nummer = (f: Feld) => f.y * karte.width + f.x;
  const tuerkacheln = new Set(tueren.map(nummer));
  if (tuerkacheln.has(nummer(held))) return null;
  const bereich = erreichbareKacheln(r, lagenAuf(r, [held]), NISCHE_HOECHSTENS + 1);
  // Passt der Körper auf dem Feld gar nicht (Feld dicht an einem Möbel, etwa vor dem Kunden im
  // Bergladen), ist das kein Einschluss: Die Physik der Szene schiebt den Helden dort selbst frei.
  if (bereich.size === 0 || bereich.size > NISCHE_HOECHSTENS) return null;
  // Übergänge liegen oft in der Wand: Wer daneben stehen kann, kommt hinaus.
  const nachbarn = (k: number) => [k - 1, k + 1, k - karte.width, k + karte.width];
  const anTuer = (k: number) => tuerkacheln.has(k) || nachbarn(k).some((n) => tuerkacheln.has(n));
  if ([...bereich].some(anTuer)) return null;
  // Eine Nische: alle Felder, von denen aus man an einen Übergang kommt.
  const vorTueren = tueren.flatMap((t) => [
    t,
    ...SCHRITTE.map(([dx, dy]) => ({ x: t.x + dx, y: t.y + dy })),
  ]);
  const draussen = erreichbareKacheln(r, lagenAuf(r, vorTueren), Number.POSITIVE_INFINITY);
  let bestes: Feld | null = null;
  let abstand = Number.POSITIVE_INFINITY;
  for (const k of draussen) {
    if (tuerkacheln.has(k) || bereich.has(k)) continue;
    const feld = { x: k % karte.width, y: Math.floor(k / karte.width) };
    // Nur ganz freie Kacheln: Der Held steht dort mittig. Auf einer halb gesperrten Kachel läge
    // sein Körper im Möbel, und die Physik schöbe ihn womöglich zurück in die Nische.
    if (!r.kachelFrei(feld.x, feld.y)) continue;
    const d = Math.abs(feld.x - held.x) + Math.abs(feld.y - held.y);
    if (d < abstand) [bestes, abstand] = [feld, d];
  }
  return bestes;
}
