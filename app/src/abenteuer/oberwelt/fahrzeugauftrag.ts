/**
 * Story-Fahrten im Dialog (Format mit S2 abgestimmt, 11.12.2026): Ein Ink-Tag `#fahrzeug` lässt ein
 * Fahrzeug einer Route der Karte ankommen oder abfahren, mit Figuren, die aus- oder einsteigen.
 *
 * Formen:
 * - `#fahrzeug:ROUTE>ankunft`: Ein Fahrzeug fährt bis zum Halt der Route und bleibt dort stehen.
 * - `#fahrzeug:ROUTE>ankunft>aus:mutter,juno`: Danach steigen die Genannten an der Tür aus.
 * - `#fahrzeug:ROUTE>ankunft>aus:victorBus>zu:50,24`: Sie gehen danach auf dieses Feld statt zum
 *   Helden (Ghost Town, 23.12.2026: vom Bus zum Grab und gleich zurück, 25 Felder hin).
 * - `#fahrzeug:ROUTE>ankunft>abbrechbar`: Die Fahrt hat der Spieler selbst gewählt (Fernbus,
 *   Fahrplan); solange das Fahrzeug kommt, bietet der Dialog „Abbrechen“ (Befund S2, 15.12.2026:
 *   bei Story-Ankünften brach gewohntes Tippen das Gespräch ab).
 * - `#fahrzeug:ROUTE>abfahrt`: Das stehende Fahrzeug fährt weiter bis zum Ende der Route.
 * - `#fahrzeug:ROUTE>abfahrt:held,mutter,juno`: Erst gehen die Genannten zur Tür und steigen ein.
 *   Ohne `held` ist das zugleich „Mama fährt weg“.
 * - `#fahrzeug:ROUTE>vorbei`: Ein Fahrzeug fährt am Helden vorbei, der Dialog wartet nicht
 *   (vorbeifahrt.ts); `#fahrzeug:ROUTE>da` wartet, bis seine Front beim Helden ist („Dann rattert
 *   ein Güterzug vorbei“), `#fahrzeug:ROUTE>fort` wartet, bis der letzte Wagen außer Sicht ist.
 * Rolle im Gesamtbild: reine Regel (Lesen des Tags) für fahrzeugregie.ts.
 * Abhängigkeiten: verkehr.ts (Lage eines Fahrzeugs), belebung.ts (Feld).
 * Beispiel: „fernbus>abfahrt:held,juno“ → { route: "fernbus", art: "abfahrt", personen: ["held", "juno"] }.
 */

import type { Feld } from "./belebung";
import { lageVon, type Fahrzeug } from "./verkehr";

/** Was eine Story-Fahrt tun soll. */
export interface Fahrzeugauftrag {
  readonly route: string;
  readonly art: "ankunft" | "abfahrt" | "vorbei" | "da" | "fort";
  /** Ankunft: wer aussteigt; Abfahrt: wer einsteigt (in dieser Reihenfolge). */
  readonly personen: readonly string[];
  /** Ankunft: Feld, auf das die Ausgestiegenen gehen (`>zu:x,y`); ohne Angabe zum Helden. */
  readonly zu?: Feld;
  /** Nur selbst gewählte Ankünfte (`>abbrechbar`) dürfen abgebrochen werden. */
  readonly abbrechbar?: boolean;
}

const PFEIL = ">";
const AUS = "aus:";
const ZU = /^zu:(\d+),\s*(\d+)$/;
const ABBRECHBAR = "abbrechbar";

/** Namen aus „a,b,c“ (Leerzeichen und leere Teile fallen weg). */
const namen = (text: string): string[] =>
  text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Liest den Wert eines `#fahrzeug`-Tags. Ausgabe: der Auftrag, oder null bei einem Tippfehler
 * (Route fehlt, Art unbekannt); die Bühne meldet das dann in der Konsole.
 */
export function fahrzeugauftrag(wert: string | undefined): Fahrzeugauftrag | null {
  if (!wert) return null;
  const [route, art, ...rest] = wert.split(PFEIL).map((s) => s.trim());
  if (!route || !art) return null;
  if (art === "ankunft") {
    const aus = rest.find((t) => t.startsWith(AUS));
    const personen = aus ? namen(aus.slice(AUS.length)) : [];
    const zu = rest.map((t) => ZU.exec(t)).find(Boolean);
    return {
      route,
      art,
      personen,
      ...(zu ? { zu: { x: Number(zu[1]), y: Number(zu[2]) } } : {}),
      ...(rest.includes(ABBRECHBAR) ? { abbrechbar: true } : {}),
    };
  }
  if (art === "vorbei" || art === "da" || art === "fort") return { route, art, personen: [] };
  const [name, liste] = art.split(":");
  if (name !== "abfahrt") return null;
  return { route, art: "abfahrt", personen: namen(liste ?? "") };
}

/** Wie weit seitlich (Felder) und wie weit entlang des Wagens die Tür ein freies Feld sucht. */
const TUER_SEITLICH = [1, 2] as const;
const TUER_ENTLANG = [0, 1, -1, 2, -2] as const;

/**
 * Felder an der Tür eines stehenden Fahrzeugs: rechts zur Fahrtrichtung (Gehweg bei Rechtsverkehr),
 * ein Feld neben dem Wagen, für mehrere Personen nebeneinander entlang des Wagens. Ist dort nichts
 * begehbar (`frei`), sucht die Tür erst links, dann zwei Felder weit (Zug mit Gleisbett) und ein
 * Stück entlang des Wagens (Bank am Bahnsteig). Befunde des Verifizierers 19.12.2026: Der Morgenzug
 * in Desert Springs hatte die Tür hinter dem Gleis, der Wüstenzug in Port Delacroix am Kartenrand,
 * der Bahnsteig liegt dort zwei Felder neben der Zugmitte. Ohne freies Feld bleibt es rechts.
 * `held`: Steht der Held neben einem Zug, sucht die Tür zuerst auf seiner Seite (Spielfoto
 * 19.12.2026: hinter dem Morgenzug ist Sand begehbar, Mama stieg dort unsichtbar aus).
 * `drin`: Felder, auf denen eine Figur mit dem Fußstreifen im Fahrzeug stünde (Urteil des
 * Verifizierers teil18 C, 21.12.2026: bei 16 von 29 Halten lag ein Türfeld im Bus). Kein Feld der
 * Gruppe darf darin liegen; deckt der Wagen die Seite ganz (Morgenzug Desert Springs: Zug über beiden
 * Bahnsteigreihen), steigt man an den freien Enden ein und aus (Entscheidung des Hauptchats).
 * Beispiel: Bus nach links auf Reihe 25 → Tür auf Reihe 24; Zug nach unten auf Spalte 1, Spalte 0
 * Rand, Spalte 2 Gleisbett, (3,14) Bank → Tür auf (3,15).
 */
export function tuerfelder(
  f: Fahrzeug,
  anzahl: number,
  frei: (x: number, y: number) => boolean = () => true,
  held?: Feld,
  drin: (x: number, y: number) => boolean = () => false,
): Feld[] {
  const l = lageVon(f);
  const vor = { x: Math.round(Math.cos(l.winkel)), y: Math.round(Math.sin(l.winkel)) };
  const rechts = { x: -vor.y, y: vor.x };
  const feld = (seite: number, entlang: number) => ({
    x: Math.round(l.x + rechts.x * seite + vor.x * entlang),
    y: Math.round(l.y + rechts.y * seite + vor.y * entlang),
  });
  // Erst beide Seiten neben der Mitte, dann entlang: Ein Feld schräg hinter dem Gleis gewinnt
  // nicht gegen den Bahnsteig gegenüber.
  // Nur Züge: Busse halten die Tür rechts zum Gehweg, auch wenn der Held gegenüber steht.
  const heldseite =
    held && f.route.art === "zug"
      ? Math.sign((held.x - l.x) * rechts.x + (held.y - l.y) * rechts.y)
      : 0;
  const zuerst = heldseite === 0 ? 1 : heldseite;
  const gruppe = (v: Tuerversuch) =>
    Array.from({ length: anzahl }, (_, i) => feld(v.seite, v.entlang + i - Math.floor(anzahl / 2)));
  const draussen = (v: Tuerversuch) => gruppe(v).every((t) => !drin(t.x, t.y));
  const versuche = tuerversuche(zuerst, Math.ceil(f.laenge / 2) + 1, draussen);
  // Jedes Feld der Gruppe frei, nicht nur das erste (Hinweis des Verifizierers 21.12.2026: die
  // dritte Person stand beim Morgenzug auf (11,3), an der Raststätte auf (138,20), beide gesperrt).
  const tuer = versuche.find((v) => gruppe(v).every((t) => frei(t.x, t.y)) && draussen(v)) ??
    versuche.find(draussen) ?? { seite: zuerst, entlang: 0 };
  return gruppe(tuer);
}

/** Ein Türversuch: Seite (Felder quer, + rechts) und Versatz entlang des Wagens. */
interface Tuerversuch {
  readonly seite: number;
  readonly entlang: number;
}

/**
 * Reihenfolge der Türversuche: neben der Mitte und ein Stück entlang, beide Seiten; danach die
 * freien Enden (vorn zuerst, `ende` Felder von der Mitte). Deckt der Wagen die bevorzugte Seite
 * neben der Mitte ganz (Morgenzug über beiden Bahnsteigreihen), kommen ihre Enden vor der anderen
 * Seite: Sonst stiege man hinter dem Zug auf den Sand aus (Spielfoto 19.12.2026).
 */
function tuerversuche(
  zuerst: number,
  ende: number,
  draussen: (v: Tuerversuch) => boolean,
): Tuerversuch[] {
  const nah = TUER_SEITLICH.flatMap((d) =>
    TUER_ENTLANG.flatMap((e) => [d * zuerst, -d * zuerst].map((seite) => ({ seite, entlang: e }))),
  );
  const enden = (seite: number) =>
    TUER_SEITLICH.flatMap((d) =>
      [ende, -ende, ende + 1, -ende - 1].map((e) => ({ seite: d * seite, entlang: e })),
    );
  const bedeckt = nah.filter((v) => Math.sign(v.seite) === zuerst).every((v) => !draussen(v));
  return bedeckt
    ? [...enden(zuerst), ...nah, ...enden(-zuerst)]
    : [...nah, ...enden(zuerst), ...enden(-zuerst)];
}

/**
 * Richtung (ein Feld) vom Türfeld zum Wagen (zugtuer.ts, Wunsch des Autors 19.12.2026), quer zur Fahrtrichtung. Ausgabe {0, 0}, wenn das Türfeld
 * auf der Mitte liegt. Beispiel: Zug fährt nach unten auf Spalte 1, Tür auf (3,15) → {x: -1, y: 0}.
 */
export function schrittInsFahrzeug(f: Fahrzeug, tuer: Feld): Feld {
  const l = lageVon(f);
  const vor = { x: Math.round(Math.cos(l.winkel)), y: Math.round(Math.sin(l.winkel)) };
  const quer = { x: -vor.y, y: vor.x };
  const abstand = (l.x - tuer.x) * quer.x + (l.y - tuer.y) * quer.y;
  const s = Math.sign(abstand);
  // „+ 0“ macht aus −0 eine 0 (sonst vergleichen Tests und Schlüssel ungleich).
  return { x: quer.x * s + 0, y: quer.y * s + 0 };
}

/**
 * Türfelder zum Einsteigen wie `tuerfelder`, aber nicht auf Feldern, auf denen jemand steht: Die Tür
 * bleibt auf ihrer Seite (Gehweg) und rückt am Wagen entlang. Warum (Weiterprobe 22.12.2026): Mama
 * winkt in Ironwood genau an der Bustür, der Held stand dann auf ihr. Ist auf der Seite kein Platz,
 * bleibt es bei der gewöhnlichen Tür.
 * Beispiel: Tür (14,28) und (13,28), Mama auf (14,28) → (13,28) und (12,28).
 */
export function freieTuerfelder(
  f: Fahrzeug,
  anzahl: number,
  frei: (x: number, y: number) => boolean,
  held: Feld | undefined,
  drin: (x: number, y: number) => boolean,
  besetzt: (x: number, y: number) => boolean,
): Feld[] {
  const tueren = tuerfelder(f, anzahl, frei, held, drin);
  const erste = tueren[0];
  if (!erste || !tueren.some((t) => besetzt(t.x, t.y))) return tueren;
  const seite = schrittInsFahrzeug(f, erste);
  const offen = (x: number, y: number) => {
    const hier = schrittInsFahrzeug(f, { x, y });
    return frei(x, y) && !besetzt(x, y) && hier.x === seite.x && hier.y === seite.y;
  };
  const gerueckt = tuerfelder(f, anzahl, offen, held, drin);
  return gerueckt.every((t) => offen(t.x, t.y) && !drin(t.x, t.y)) ? gerueckt : tueren;
}

/** Ringe um die Tür, auf die eine ferne Person zuerst gestellt wird (Felder). */
const NAHE_RINGE = [2, 3, 1] as const;

/**
 * Freies Feld nahe der Tür für eine Person, die zu weit weg ist (Vorgabe S2 zu `>abfahrt`,
 * 22.12.2026: wer weiter als etwa 6 Felder weg oder nicht im Bild ist, wird zuerst nahe der Tür
 * aufgestellt und geht den Rest sichtbar). Sucht in Ringen um die Tür, zur Seite der Person zuerst,
 * nur begehbar und nicht im Fahrzeug. Ohne freies Feld die Tür selbst.
 * Beispiel: Tür (37,27), Held am Steg (60,30) → (39,28) oder ein ähnliches Feld rechts der Tür.
 */
export function feldNaheTuer(
  tuer: Feld,
  von: Feld,
  frei: (x: number, y: number) => boolean,
  drin: (x: number, y: number) => boolean,
): Feld {
  const abstand = (a: Feld, b: Feld) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const r of NAHE_RINGE) {
    const ring: Feld[] = [];
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (Math.max(Math.abs(dx), Math.abs(dy)) === r)
          ring.push({ x: tuer.x + dx, y: tuer.y + dy });
    const passend = ring
      .filter((f) => frei(f.x, f.y) && !drin(f.x, f.y))
      .sort((a, b) => abstand(a, von) - abstand(b, von));
    if (passend[0]) return passend[0];
  }
  return tuer;
}
