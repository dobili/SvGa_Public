/**
 * Wo und in welcher Tiefe eine sitzende Figur auf ihrem Sitzmöbel erscheint (reine Regeln ohne
 * Phaser, getestet in sitzplatz.test.ts; dieselbe Regel in pipeline/abenteuer/sitzplatz.py für
 * die Vorschaubilder, damit Vorschau und Spiel gleich aussehen).
 *
 * Warum: Figuren stehen mit den Füßen am unteren Rand ihrer Kachel. Ein Stuhl von LimeZu ist aber
 * 16 × 32 groß und zeichnet nur die oberen 22 Pixel; dazu tragen Stühle in der Szene oft einen
 * Feinschub (`versatz`, im Clubraum von Maple Falls [5, 5]) oder einen Maßstab. Die Figur saß
 * dadurch neben dem Stuhl unter seiner Lehne (Clubraum) oder stand ganz unter ihm (Terrasse vor dem
 * Whitlock-Haus, Calloway und Owen; Spieltest Variante B, 16.11.2026, F2). Jetzt rückt die Figur
 * mit den Füßen an die sichtbare Unterkante ihres Sitzmöbels, waagerecht auf seine sichtbare Mitte,
 * und liegt in der Tiefe knapp darüber, auch von hinten gesehen (Schüler der Akademie in Silicon
 * Bay vor ihren Stühlen mit hoher Lehne: dahinter sah man nur noch die Haare).
 * Lange Bänke und Sofas (mehr als eine Kachel breit oder zwei hoch) tragen mehrere Leute: Ihre
 * sichtbare Sitzfläche teilt sich in Plätze von 14 Pixeln (bankplatz), und die Figur sitzt
 * auf der Mitte des Platzes, auf den ihr Feld samt Feinschub des Möbels zeigt. Bis zum 1.12.2026
 * zählte nur der Feinschub; auf einer verkleinerten Bank (Maßstab 0,75, 24 px) saß die Figur auf
 * dem rechten Feld 8 Pixel neben der Bank (Befund des Autors: „leicht überstehend“, Albescu in
 * Riverton, Sam im Park, Bea vor der Arena). Stühle, Sessel und Hocker
 * tragen genau eine Person und setzen sie auf ihre sichtbare Mitte, auch wenn ihr Bild breiter als
 * eine Kachel ist (Wards Ohrensessel, 32 px: er saß davor am linken Rand; Verdeckungsfotos,
 * 23.11.2026).
 * Ohne Sitzmöbel sitzt man am Boden (Lily auf dem Bordstein vor ihrem Haus, maple-falls-aussen.ink):
 * BODENSITZ, keine Verschiebung und kein Hub, denn der Hub hebt eine Figur nur auf die Sitzfläche
 * eines Möbels; die Figur bleibt mit den Füßen auf ihrer Kachel.
 *
 * Rolle im Gesamtbild: gelesen von figurenaufstellung.ts (Figuren) und belebungsschicht.ts
 * (Statisten), gezeichnet über figurensitz.ts; den sichtbaren Umriss misst sitzumriss.ts.
 * Abhängigkeiten: moebel.ts (Typen), zeichentiefe.ts.
 */
import { FUSSFLAECHE } from "./heldkoerper";
import type { Moebel } from "./moebel";
import type { Moebelform } from "./moebelform";
import { fusslinieVorn, imSessel, SESSELLEHNE } from "./sitzkante";
import { blickrichtung } from "./sitzrichtung";
import type { Richtung } from "./szene";
import { tischbaenke } from "./tischbank";
import { moebelschluessel } from "./vordergrund";
import { BODENTIEFE, moebeltiefe } from "./zeichentiefe";

/** Arten im Möbelkatalog, auf denen man sitzt (wie SITZMOEBEL in pipeline/abenteuer/kartenregeln.py). */
export const SITZARTEN: readonly string[] = ["stuhl", "bank", "sessel", "sofa", "hocker", "couch"];

/**
 * So weit liegt eine Sitzende in der Tiefe über ihrem Möbel. Kleiner als das Heben der Gehenden vor
 * einem Möbel (heldtiefe.ts KNAPP 0,01) samt Vordergrund (vordergrund.ts VORDERGRUND_ABSTAND): Wer
 * vor der Bank vorbeigeht, liegt über der Sitzenden (Befund des Autors 12.12.2026: Juno lief vor dem
 * sitzenden Schaffner und wurde von ihm verdeckt; vorher 0,5).
 */
export const SITZ_TIEFENABSTAND = 0.004;

/**
 * Sitzfläche ohne Lehne und Armlehnen (Befund des Autors, 25.11.2026 abends, Park Maple Falls):
 * - Seitlich gesehene Bank (Blick links oder rechts, keine Einzelsitze wie Stuhl und Sessel): Die
 *   Lehne nimmt diesen Anteil der sichtbaren Breite auf der Seite hinter dem Rücken ein; die Figur
 *   sitzt auf der Mitte des Rests.
 * - Hohe Sitzmöbel (mehr als zwei Kacheln, die senkrechte Bank): Die Füße bleiben mindestens
 *   ARMLEHNE_OBEN unter der Oberkante und ARMLEHNE_UNTEN über der Unterkante des sichtbaren Bildes,
 *   sonst saß Coach Delgado halb auf der oberen Armlehne.
 * - Wer zum Betrachter schaut (Stuhl, Hocker, Bank von vorn), sitzt mit dem Knie an der vorderen
 *   Sitzkante, die Unterschenkel hängen davor (sitzkante.ts, Befund des Autors 8.12.2026; vorher
 *   ein fester Anteil über der Unterkante, die Figur saß dadurch wie auf der Lehne).
 * - Sessel von der Seite mit `sitzkante` im Katalog: imSessel in sitzkante.ts.
 */
const LEHNENANTEIL = 0.3;
/** Breite eines Platzes auf einer langen Bank in Pixeln: eine Sitzende (12) und 2 Pixel Luft. */
const PLATZBREITE = 14;
const ARMLEHNE_OBEN_KACHELN = 1.5;
const ARMLEHNE_UNTEN_KACHELN = 0.375;
/** Blickrichtungen gegen den Uhrzeigersinn (wie REIHENFOLGE in sitzrichtung.ts). */
const RINGSUM: readonly Richtung[] = ["rechts", "oben", "links", "unten"];
const VIERTELDREHUNG = 90;

/**
 * Blick eines Sitzmöbels, wie es auf der Karte liegt: gespiegelt tauschen links und rechts, dann
 * dreht die Drehung (im Uhrzeigersinn, wie Phaser) den Blick mit.
 * Warum: Die gespiegelte Seitenbank im Park (22, 22) hat ihre Lehne links; Jo schaute nach dem
 * Katalogblick „links“ in die Lehne. Beispiel: links, gespiegelt → rechts; rechts, 90° → unten.
 */
export function blickInLage(
  blick: Richtung,
  form?: Pick<Moebelform, "spiegeln" | "drehung">,
): Richtung {
  const gespiegelt = form?.spiegeln && (blick === "links" || blick === "rechts");
  const richtung = gespiegelt ? (blick === "links" ? "rechts" : "links") : blick;
  const schritte = Math.round((form?.drehung ?? 0) / VIERTELDREHUNG);
  const index = RINGSUM.indexOf(richtung);
  const anzahl = RINGSUM.length;
  return RINGSUM[(((index - schritte) % anzahl) + anzahl) % anzahl] ?? richtung;
}

/** Grad im halben Kreis (Umrechnung der Drehung ins Bogenmaß). */
const HALBKREIS_GRAD = 180;
/** Auf so viele Teile werden Sinus und Kosinus der Drehung gerundet. */
const WINKEL_GENAUIGKEIT = 1e6;

/** Ein Rechteck in Kartenpixeln (linke obere Ecke, Breite, Höhe). */
export interface Umriss {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/** Ein Sitzmöbel der Karte in Kartenpixeln: ganzes Rechteck, sichtbarer Teil, Zeichentiefe. */
export interface Sitzmoebel extends Umriss {
  readonly name: string;
  readonly tiefe: number;
  /** Platz für genau eine Person (Stuhl, Sessel, Hocker): auf die sichtbare Mitte, siehe sitzlage. */
  readonly einzeln?: boolean;
  /** Blickrichtung des Möbels aus dem Katalog (`blick`), für Sitzende aus dem Tagesablauf. */
  readonly blick?: Richtung;
  /** Schlüssel des Möbelbilds (vordergrund.ts, moebelschluessel), für den Vordergrund. */
  readonly schluessel?: string;
  /** Was das Bild wirklich zeigt (ohne durchsichtigen Rand); ohne Angabe das ganze Rechteck. */
  readonly sichtbar?: Umriss;
  /** Vordere Sitzkante als Anteil der sichtbaren Höhe (Katalog `sitzkante`, sitzkante.ts). */
  readonly sitzkante?: number;
}

/** Wie eine Sitzende gezeichnet wird: Verschiebung des Bildes in Kartenpixeln und Tiefe. */
export interface Sitzlage {
  readonly dx: number;
  readonly dy: number;
  readonly tiefe: number;
  /** Sitzt am Boden (kein Sitzmöbel): ohne Hub, siehe BODENSITZ. */
  readonly amBoden?: boolean;
  /** Schlüssel des Sitzmöbels (vordergrund.ts): Sein vorderer Teil verdeckt die Figur. */
  readonly moebel?: string;
}

/**
 * Lage einer Sitzenden ohne Sitzmöbel: am Boden, nicht verschoben, ohne Hub (figurensitz.ts).
 * Die Tiefe zählt hier nicht; es bleibt die der Fußlinie (Aufrufer nehmen sitzlageAuf dafür).
 */
export const BODENSITZ: Sitzlage = { dx: 0, dy: 0, tiefe: 0, amBoden: true };

/** Drehung, Spiegelung und Maßstab eines Möbelbilds um seine Mitte (moebelform.ts). */
export interface Bildlage {
  readonly mitteX: number;
  readonly mitteY: number;
  readonly massstab: number;
  readonly spiegeln: boolean;
  readonly drehung: number;
}

/**
 * Ist ein Möbel ein Sitzplatz? Nach der Art im Katalog; ohne Art nach dem Namen.
 * Beispiel: art „stuhl“ → ja; „cc4StuhlVorn“ ohne Art → ja; art „gebaeude“ namens „Bank“ → nein.
 */
export function istSitzmoebel(name: string, art?: string): boolean {
  if (art !== undefined) return SITZARTEN.includes(art);
  const klein = name.toLowerCase();
  return SITZARTEN.some((wort) => klein.includes(wort));
}

/**
 * Die Sitzmöbel einer Karte mit ihrer Zeichentiefe (moebeltiefe, wie beim Aufstellen).
 * `sichtbarVon` liefert den sichtbaren Umriss eines Möbels in Kartenpixeln (sitzumriss.ts, misst
 * das Bild) oder null; ohne sie gilt das ganze Rechteck.
 */
export function sitzmoebelAus(
  moebel: readonly Moebel[],
  kachel: number,
  sichtbarVon: (m: Moebel) => Umriss | null = () => null,
): Sitzmoebel[] {
  const sitze = moebel
    .filter((m) => istSitzmoebel(m.name, m.angabe.art))
    .map((m) => {
      const sichtbar = sichtbarVon(m);
      const katalogblick = blickrichtung(m.angabe.blick);
      const blick = katalogblick ? blickInLage(katalogblick, m.form) : null;
      return {
        name: m.name,
        einzeln: EINZELSITZE.includes(artVon(m.name, m.angabe.art) ?? ""),
        ...(blick ? { blick } : {}),
        schluessel: moebelschluessel(m.name, m.x, m.y),
        x: m.x,
        y: m.y,
        breite: m.angabe.breite,
        hoehe: m.angabe.hoehe,
        tiefe: moebeltiefe(m, kachel),
        ...(sichtbar ? { sichtbar } : {}),
        ...(m.angabe.sitzkante !== undefined ? { sitzkante: m.angabe.sitzkante } : {}),
      };
    });
  return [...sitze, ...tischbaenke(moebel, kachel)];
}

/** Arten für genau eine Person (wie EINZELSITZE in pipeline/abenteuer/sitzplatz.py). */
const EINZELSITZE: readonly string[] = ["stuhl", "sessel", "hocker"];

/** Art eines Sitzmöbels: aus dem Katalog, sonst die erste Sitzart im Namen. */
function artVon(name: string, art: string | undefined): string | undefined {
  return art ?? SITZARTEN.find((wort) => name.toLowerCase().includes(wort));
}

/**
 * Blickrichtung des Sitzmöbels unter einem Feld (Katalog `blick`), sonst null. Für Sitzende aus
 * dem Tagesablauf, der nur „sitzt“ kennt. Beispiel: Ward auf (10, 6) im Ohrensessel BlickLinks →
 * "links".
 */
export function blickDesSitzes(
  sitze: readonly Sitzmoebel[],
  feld: { readonly x: number; readonly y: number },
  kachel: number,
): Richtung | null {
  return findeSitz(sitze, feld, kachel)?.blick ?? null;
}

/**
 * Sichtbarer Umriss eines Möbelbilds in Kartenpixeln aus dem Umriss im Rahmen (Pixel ohne
 * durchsichtigen Rand) und der Lage des Bildes. Ohne `lage` liegt der Rahmen ungedreht bei (x, y).
 * Mit `lage` (Form aus dem Karteneditor) wie Phaser: Maßstab, Spiegeln, dann Drehung im
 * Uhrzeigersinn um die Mitte. Beispiel: Rahmen 16 × 32, Umriss 3, 1, 12 × 21 bei (85, 117) →
 * 88, 118, 12 × 21; gespiegelt um die Mitte (93, 133) → 86, 118, 12 × 21.
 */
export function umrissInWelt(
  rahmen: Umriss,
  rahmenBreite: number,
  rahmenHoehe: number,
  ecke: { readonly x: number; readonly y: number },
  lage?: Bildlage,
): Umriss {
  if (!lage) return { ...rahmen, x: ecke.x + rahmen.x, y: ecke.y + rahmen.y };
  const winkel = (lage.drehung * Math.PI) / HALBKREIS_GRAD;
  // Gerundet, damit 90 Grad genau 0 und 1 ergeben (sonst bleibt ein Rest von 6 · 10⁻¹⁷).
  const glatt = (wert: number) => Math.round(wert * WINKEL_GENAUIGKEIT) / WINKEL_GENAUIGKEIT;
  const [cos, sin] = [glatt(Math.cos(winkel)), glatt(Math.sin(winkel))];
  const punkte = [
    [rahmen.x, rahmen.y],
    [rahmen.x + rahmen.breite, rahmen.y],
    [rahmen.x, rahmen.y + rahmen.hoehe],
    [rahmen.x + rahmen.breite, rahmen.y + rahmen.hoehe],
  ].map(([px = 0, py = 0]) => {
    const x = (px - rahmenBreite / 2) * lage.massstab * (lage.spiegeln ? -1 : 1);
    const y = (py - rahmenHoehe / 2) * lage.massstab;
    return [lage.mitteX + x * cos - y * sin, lage.mitteY + x * sin + y * cos] as const;
  });
  const xs = punkte.map(([x]) => x);
  const ys = punkte.map(([, y]) => y);
  const [links, oben] = [Math.min(...xs), Math.min(...ys)];
  return { x: links, y: oben, breite: Math.max(...xs) - links, hoehe: Math.max(...ys) - oben };
}

/**
 * Das Sitzmöbel unter einem Feld: das kleinste, dessen Rechteck die Mitte des Feldes enthält;
 * sonst null. Beispiel: Sam auf (5, 8), Schulstuhl bei x 85, y 117, 16 × 32 → dieser Stuhl.
 */
export function findeSitz(
  sitze: readonly Sitzmoebel[],
  feld: { readonly x: number; readonly y: number },
  kachel: number,
): Sitzmoebel | null {
  const mx = feld.x * kachel + kachel / 2;
  const my = feld.y * kachel + kachel / 2;
  const treffer = sitze.filter(
    (s) => mx >= s.x && mx < s.x + s.breite && my >= s.y && my < s.y + s.hoehe,
  );
  treffer.sort((a, b) => a.breite * a.hoehe - b.breite * b.hoehe);
  return treffer[0] ?? null;
}

/** Rest einer Lage gegen das Kachelraster, zwischen −K/2 (ausschließlich) und K/2. */
function rasterrest(wert: number, kachel: number): number {
  const rest = wert - Math.round(wert / kachel) * kachel;
  return rest <= -kachel / 2 ? rest + kachel : rest;
}

/** Auf ±K begrenzt: Eine Sitzende rückt höchstens eine Kachel von ihrem Feld weg. */
function begrenzt(wert: number, kachel: number): number {
  return Math.round(Math.max(-kachel, Math.min(kachel, wert)));
}

/**
 * Lage und Tiefe einer Sitzenden auf ihrem Möbel (siehe Dateikopf).
 * Waagerecht: auf einem Möbel von höchstens einer Kachel Breite auf die sichtbare Mitte, sonst auf
 * den Platz, auf den Feld und Feinschub zeigen (bankplatz). Senkrecht: auf einem Möbel von höchstens zwei Kacheln Höhe die Füße an
 * die sichtbare Unterkante, sonst der Feinschub. Tiefe: knapp über dem Möbel.
 * Beispiel: Sam (5, 8) auf dem Schulstuhl bei x 85, y 117, sichtbar 88–100 × 118–139
 * (Tiefe 141) → dx 6, dy −5, Tiefe 141,5. Calloway (4, 31) auf dem Stuhl bei (64, 480), sichtbar bis
 * y 502 → dy −10.
 */
export function sitzlage(
  sitz: Sitzmoebel,
  feld: { readonly x: number; readonly y: number },
  kachel: number,
  richtung?: Richtung,
): Sitzlage {
  const s = sitz.sichtbar ?? sitz;
  const mitte = feld.x * kachel + kachel / 2;
  const fuss = (feld.y + 1) * kachel;
  const einzeln = sitz.breite <= kachel || sitz.einzeln === true;
  // Bänke von der Seite: ohne Lehne; Stühle und Sessel (einzeln) bleiben auf der sichtbaren Mitte.
  const lehnenblick = sitz.einzeln === true ? undefined : sitz.blick;
  const waagerecht = imSessel(sitz)
    ? sitzmitte(s, sitz.blick, SESSELLEHNE) - mitte
    : einzeln
      ? sitzmitte(s, lehnenblick) - mitte
      : bankplatz(s, sitz.blick, mitte + rasterrest(sitz.x, kachel)) - mitte;
  const senkrecht = sitzhoehe(sitz, s, fuss, kachel, richtung) - fuss;
  // Ein flacher Hocker (ohne Kollision, Tiefe der Bodenebene) trägt die Sitzende nicht unter alle
  // Figuren: Dann zählt ihre Kachel wie bei Stehenden (Mrs. Albescu, Sichtprüfung 30.11.2026).
  const grund = sitz.tiefe <= BODENTIEFE ? feld.y * kachel + kachel / 2 : sitz.tiefe;
  const tiefe = grund + SITZ_TIEFENABSTAND;
  const lage = { dx: begrenzt(waagerecht, kachel), dy: begrenzt(senkrecht, kachel), tiefe };
  return sitz.schluessel ? { ...lage, moebel: sitz.schluessel } : lage;
}

/** Waagerechte Mitte der Sitzfläche: seitlich gesehen ohne die Lehne hinter dem Rücken. */
function sitzmitte(s: Umriss, blick: Richtung | undefined, anteil = LEHNENANTEIL): number {
  const lehne = blick === "links" || blick === "rechts" ? s.breite * anteil : 0;
  const links = blick === "rechts" ? s.x + lehne : s.x;
  return links + (s.breite - lehne) / 2;
}

/**
 * Mitte des Platzes auf einer langen Bank, auf den `wunsch` (Kartenpixel) zeigt. Die sichtbare
 * Sitzfläche (seitlich gesehen ohne Lehne) teilt sich in gleich breite Plätze von etwa
 * PLATZBREITE Pixeln, mindestens einen. So sitzt niemand über dem Rand.
 * Beispiel: mfBank mit Maßstab 0,75, sichtbar 134 bis 154 (ein Platz), Wunsch 156 → 144;
 * Parkbank sichtbar 52 bis 76 (zwei Plätze), Wunsch 76 → 70, Wunsch 60 → 58.
 */
export function bankplatz(s: Umriss, blick: Richtung | undefined, wunsch: number): number {
  const lehne = blick === "links" || blick === "rechts" ? s.breite * LEHNENANTEIL : 0;
  const links = blick === "rechts" ? s.x + lehne : s.x;
  const breite = s.breite - lehne;
  const plaetze = Math.max(1, Math.round(breite / PLATZBREITE));
  const platz = breite / plaetze;
  const index = Math.max(0, Math.min(plaetze - 1, Math.floor((wunsch - links) / platz)));
  return links + platz * (index + 1 / 2);
}

/**
 * Wo die Füße einer Sitzenden stehen (Kartenpixel). Bis zwei Kacheln hoch an der sichtbaren
 * Unterkante, von vorn gesehen etwas darüber; höher (senkrechte Bank) der Feinschub gegen das
 * Raster, aber zwischen den Armlehnen. Beispiel: Seitenbank (240, 352) 16 × 48, Coach auf (15, 22):
 * Füße 368 → 376. Auf einem schmalen Sitz mit Blick zum Betrachter (`richtung` „unten“) um
 * EINZELSITZ_FREI der sichtbaren Höhe darüber: Klapphocker sichtbar 13 hoch → 5 Pixel.
 */
function sitzhoehe(
  sitz: Sitzmoebel,
  s: Umriss,
  fuss: number,
  kachel: number,
  richtung?: Richtung,
): number {
  if (sitz.hoehe <= 2 * kachel) {
    // Schmale Sitze (eine Kachel: Stuhl, Hocker); ein Sessel zeigt seine Sitzfläche ohnehin.
    // Zum Betrachter: Knie an der vorderen Sitzkante (sitzkante.ts, Befund 8.12.2026).
    if ((richtung ?? sitz.blick) === "unten" || imSessel(sitz))
      return fusslinieVorn(s, sitz.sitzkante);
    return s.y + s.hoehe;
  }
  const roh = fuss + rasterrest(sitz.y, kachel);
  const oben = s.y + kachel * ARMLEHNE_OBEN_KACHELN;
  const unten = s.y + s.hoehe - kachel * ARMLEHNE_UNTEN_KACHELN;
  return Math.max(oben, Math.min(unten, roh));
}

/** Die ganze Fußkachel relativ zum Punkt der Figur (Kachel 16): für Figuren in einer Enge. */
const GANZE_KACHEL: Umriss = { x: -8, y: -8, breite: 16, hoehe: 16 };

/**
 * Die Fläche, die eine Figur sperrt, relativ zur Mitte ihrer Fußkachel: der Fußstreifen
 * (heldkoerper.ts, FUSSFLAECHE), in einer Enge (`rueckenFrei` false; heldkoerper.ts, inDerEnge)
 * die ganze Kachel, und bei einer Sitzenden dazu der Fußstreifen an der Stelle, an die ihr Bild
 * gerückt ist (dx, dy in Kartenpixeln, samt Hub), alles als ein Rechteck.
 *
 * Warum: Das Bild einer Sitzenden rückt bis zu einer Kachel auf ihr Sitzmöbel, meist nach oben.
 * Sperrte sie nur den Streifen an ihrem Punkt, stünde der Held dicht über ihm fast deckungsgleich in
 * ihr (Befund im Browser, 18.11.2026: Held auf Owen und in Calloway auf der Terrasse, in Abernathy
 * auf der Parkbank, in Sam am Clubtisch). Bis zum 30.11.2026 sperrte jede Figur ihre ganze
 * Fußkachel; seitdem nur ihre Füße (Befund des Autors, Gehweg Maple Falls), Sitzende die Füße am
 * Punkt und im Bild samt allem dazwischen.
 * Beispiel: Sam, dx 6, dy −9 → x −6, y −5, 18 × 13; in einer Enge → x −8, y −8, 20 × 16. Ohne
 * Verschiebung (Lily am Boden) genau der Fußstreifen.
 */
export function sitzsperre(dx: number, dy: number, rueckenFrei = true): Umriss {
  const grund = rueckenFrei ? FUSSFLAECHE : GANZE_KACHEL;
  const links = Math.min(grund.x, FUSSFLAECHE.x + dx);
  const oben = Math.min(grund.y, FUSSFLAECHE.y + dy);
  const rechts = Math.max(grund.x + grund.breite, FUSSFLAECHE.x + FUSSFLAECHE.breite + dx);
  const unten = Math.max(grund.y + grund.hoehe, FUSSFLAECHE.y + FUSSFLAECHE.hoehe + dy);
  return { x: links, y: oben, breite: rechts - links, hoehe: unten - oben };
}

/**
 * Lage einer Sitzenden auf einem Feld, falls dort ein Sitzmöbel steht; sonst null (dann bleibt
 * alles wie bisher: Kachelmitte, Tiefe der Fußlinie).
 */
export function sitzlageAuf(
  sitze: readonly Sitzmoebel[],
  feld: { readonly x: number; readonly y: number },
  kachel: number,
  richtung?: Richtung,
): Sitzlage | null {
  const sitz = findeSitz(sitze, feld, kachel);
  return sitz ? sitzlage(sitz, feld, kachel, richtung) : null;
}
