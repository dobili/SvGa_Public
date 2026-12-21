/**
 * Statistenwege mit mehreren Punkten (Freigabe des Autors 20.12.2026, Vorschlag
 * arbeit/statistenwege/vorschlag_mehrpunktwege.md im privaten Repository).
 *
 * Rolle im Gesamtbild: Bis dahin lief ein Statist nur zwischen `von` und `bis` hin und her
 * (wegziel weiter unten). Lange Geraden (Joggerin in Maple Falls), Wege um Ecken
 * und Wege, die irgendwo enden sollten („radelt zur Schicht“), sahen unnatürlich aus. Jetzt kann
 * die Szene eine Punktliste geben; ohne sie bleibt alles wie bisher. Format (Eigenschaften der
 * Belebung, Text wie in Tiled):
 * - `weg`: Punkte „x,y“ mit Leerzeichen, etwa „3,41 30,41 30,48 60,48“ (mindestens zwei).
 * - `wegart`: „hin_zurueck“ (Vorgabe, wie bisher), „runde“ (vom letzten Punkt zum ersten weiter)
 *   oder „durch“ (am letzten Punkt verschwindet die Figur, nach einer Pause erscheint sie am
 *   ersten wieder; der letzte Punkt liegt an einer Tür oder am Kartenrand).
 * - `halt`: Pausen an Punkten „x,y:Sekunden“ mit Leerzeichen, etwa „30,48:8“.
 * Zwischen zwei Punkten gilt die Regel der App: erst waagerecht, dann senkrecht (keine Wegsuche).
 * Pausen: an den Enden eines Wegs hin und zurück wie bisher (2 bis 6 Sekunden), an Zwischenpunkten
 * keine, außer mit `halt`.
 * Abhängigkeiten: keine (reine Logik für belebung.ts und belebungsbewegung.ts).
 */

/** Ein Feld in Kachelkoordinaten (wie belebung.ts). */
export interface Wegfeld {
  readonly x: number;
  readonly y: number;
}

export const WEGARTEN = ["hin_zurueck", "runde", "durch"] as const;
export type Wegart = (typeof WEGARTEN)[number];

/** Laufweg mit mehreren Punkten; fehlt er, gilt von ↔ bis wie bisher. */
export interface Mehrpunktweg {
  readonly punkte: readonly Wegfeld[];
  readonly art: Wegart;
  /** Pause in Sekunden je Punkt als „x,y“. */
  readonly halte: Readonly<Record<string, number>>;
}

/** Wie lange eine Figur bei „durch“ fort bleibt (Sekunden, zufällig dazwischen). */
export const FORT_SEKUNDEN: readonly [number, number] = [20, 40];

/** Zustand einer Figur auf ihrem Mehrpunktweg (Teil von Bewegung, belebungsbewegung.ts). */
export interface Wegstand {
  /** Index des Punkts, auf den sie gerade zugeht. */
  wegIndex?: number;
  /** +1 vorwärts, −1 rückwärts (nur hin und zurück). */
  wegSchritt?: number;
  /** Sekunden, die sie bei „durch“ noch fort ist (verborgen); fehlt: sichtbar. */
  fort?: number;
}

const schluessel = (f: Wegfeld): string => `${f.x},${f.y}`;

/** „3,41 30,41“ → Punkte; null, wenn es keine zwei gültigen Punkte sind. */
export function liesWeg(text: string | undefined): Wegfeld[] | null {
  const punkte: Wegfeld[] = [];
  for (const teil of (text ?? "").trim().split(/\s+/).filter(Boolean)) {
    const [x, y, ...rest] = teil.split(",").map(Number);
    if (
      x === undefined ||
      y === undefined ||
      rest.length ||
      !Number.isInteger(x) ||
      !Number.isInteger(y)
    ) {
      return null;
    }
    punkte.push({ x, y });
  }
  return punkte.length >= 2 ? punkte : null;
}

/** „30,48:8 12,3:4“ → { "30,48": 8, "12,3": 4 }; Ungültiges fällt weg. */
export function liesHalte(text: string | undefined): Record<string, number> {
  const halte: Record<string, number> = {};
  for (const teil of (text ?? "").trim().split(/\s+/).filter(Boolean)) {
    const [feld, sekunden] = teil.split(":");
    const s = Number(sekunden);
    if (feld && /^-?\d+,-?\d+$/.test(feld) && Number.isFinite(s) && s >= 0) halte[feld] = s;
  }
  return halte;
}

/** Mehrpunktweg aus den Eigenschaften; null ohne gültigen `weg` (dann gilt von ↔ bis). */
export function mehrpunktweg(
  weg: string | undefined,
  wegart: string | undefined,
  halt: string | undefined,
): Mehrpunktweg | null {
  const punkte = liesWeg(weg);
  if (!punkte) return null;
  const art = (WEGARTEN as readonly string[]).includes(wegart ?? "")
    ? (wegart as Wegart)
    : "hin_zurueck";
  return { punkte, art, halte: liesHalte(halt) };
}

/** Verschiebt einen Weg (Schar mit Versatz, scharwahl.ts). */
export function verschobenerWeg(w: Mehrpunktweg, dx: number, dy: number): Mehrpunktweg {
  const halte = Object.fromEntries(
    Object.entries(w.halte).map(([k, s]) => {
      const [x, y] = k.split(",").map(Number);
      return [`${(x ?? 0) + dx},${(y ?? 0) + dy}`, s];
    }),
  );
  return { ...w, punkte: w.punkte.map((p) => ({ x: p.x + dx, y: p.y + dy })), halte };
}

/**
 * Das nächste Ziel auf dem Weg und rückt den Zeiger weiter. Beim ersten Aufruf geht es zum zweiten
 * Punkt (die Figur steht am ersten, wie bisher bei von → bis).
 * Beispiel: hin_zurueck über A, B, C: B, C, B, A, B …; runde: B, C, A, B …; durch: B, C, dann fort.
 */
export function naechsterPunkt(b: Wegstand, w: Mehrpunktweg): Wegfeld {
  const n = w.punkte.length;
  b.wegIndex ??= 0;
  b.wegSchritt ??= 1;
  let i = b.wegIndex + b.wegSchritt;
  if (w.art === "hin_zurueck" && (i >= n || i < 0)) {
    b.wegSchritt = -b.wegSchritt;
    i = b.wegIndex + b.wegSchritt;
  }
  if (w.art !== "hin_zurueck") i = ((i % n) + n) % n;
  b.wegIndex = i;
  return w.punkte[i] ?? w.punkte[0] ?? { x: 0, y: 0 };
}

/** Die Pause nach der Ankunft am aktuellen Punkt: `halt`, an den Enden null (Zufallspause), sonst 0. */
export function pauseAmPunkt(b: Wegstand, w: Mehrpunktweg): number | null {
  const i = b.wegIndex ?? 0;
  const punkt = w.punkte[i];
  const halt = punkt ? w.halte[schluessel(punkt)] : undefined;
  if (halt !== undefined) return halt;
  const ende = i === 0 || i === w.punkte.length - 1;
  if (w.art === "hin_zurueck" && ende) return null;
  if (w.art === "runde" && i === 0) return null;
  return 0;
}

/** Ist die Figur bei „durch“ am letzten Punkt angekommen (sie verschwindet jetzt)? */
export function amAusgang(b: Wegstand, w: Mehrpunktweg): boolean {
  return w.art === "durch" && (b.wegIndex ?? 0) === w.punkte.length - 1;
}

/** Zufällige Zeit, die eine Figur bei „durch“ fort bleibt (Sekunden). */
export function fortzeit(zufall: () => number): number {
  const [von, bis] = FORT_SEKUNDEN;
  return von + zufall() * (bis - von);
}

/**
 * Bei „durch“ fort: zählt die Zeit herunter und stellt die Figur danach an den ersten Punkt.
 * Ausgabe: true, solange sie fort ist (dann bewegt sie sich nicht).
 */
export function fortGeht(
  b: Wegstand & { x: number; y: number },
  w: Mehrpunktweg | undefined,
  dt: number,
): boolean {
  if (b.fort === undefined || !w) return false;
  b.fort -= dt;
  if (b.fort > 0) return true;
  const start = w.punkte[0] ?? { x: b.x, y: b.y };
  [b.x, b.y, b.wegIndex, b.wegSchritt] = [start.x, start.y, 0, 1];
  delete b.fort;
  return false;
}

/**
 * Pause nach der Ankunft an einem Punkt: ohne Mehrpunktweg die Zufallspause, sonst `halt`, an den
 * Enden die Zufallspause, an Zwischenpunkten keine; bei „durch“ am letzten Punkt geht die Figur fort.
 */
export function pauseNachAnkunft(
  b: Wegstand,
  w: Mehrpunktweg | undefined,
  zufallspause: number,
  zufall: () => number,
): number {
  if (!w) return zufallspause;
  if (amAusgang(b, w)) {
    b.fort = fortzeit(zufall);
    return 0;
  }
  return pauseAmPunkt(b, w) ?? zufallspause;
}

/**
 * Das nächste Ziel des Laufwegs: mit Mehrpunktweg der nächste Punkt, sonst abwechselnd von und bis.
 * Ausgabe: null, wenn von und bis dasselbe Feld sind (die Figur steht).
 */
export function wegziel(
  b: Wegstand & { zumBis?: boolean },
  v: { von: Wegfeld; bis: Wegfeld; weg?: Mehrpunktweg },
): Wegfeld | null {
  if (v.weg) return naechsterPunkt(b, v.weg);
  if (v.von.x === v.bis.x && v.von.y === v.bis.y) return null;
  const ziel = b.zumBis ? v.bis : v.von;
  b.zumBis = !b.zumBis;
  return ziel;
}

/**
 * Ziel nach dem Umkehren, wenn der Held zu lange im Weg steht (belebungsbewegung.ts, wartet): wie
 * bisher zurück, woher die Figur kam. Hin und zurück dreht die Richtung; bei „runde“ und „durch“
 * geht sie einen Punkt zurück und danach wieder vorwärts (sonst liefe sie die Runde rückwärts oder
 * ginge an der falschen Stelle fort).
 */
export function umkehrziel(
  b: Wegstand & { zumBis?: boolean },
  v: { von: Wegfeld; bis: Wegfeld; weg?: Mehrpunktweg },
): Wegfeld | null {
  const w = v.weg;
  if (!w) return wegziel(b, v);
  if (w.art === "hin_zurueck") {
    b.wegSchritt = -(b.wegSchritt ?? 1);
    return naechsterPunkt(b, w);
  }
  const n = w.punkte.length;
  b.wegIndex = ((b.wegIndex ?? 0) - 1 + n) % n;
  b.wegSchritt = 1;
  return w.punkte[b.wegIndex] ?? null;
}

/**
 * Alle Kacheln, die die Figur auf ihrem Mehrpunktweg betritt, erst waagerecht, dann senkrecht:
 * hin und zurück in beiden Richtungen, die Runde mit dem Rückweg zum ersten Punkt, „durch“ nur
 * vorwärts (wie pipeline/abenteuer/laufpunkte.py, kacheln). Für begehbar.ts, laufwege.
 * Beispiel: „0,0 2,0 2,1“ hin und zurück → (0,0) (1,0) (2,0) (2,1).
 */
export function wegkacheln(w: Mehrpunktweg): Wegfeld[] {
  const p = w.punkte;
  const vor = p.slice(1).map((b, i): [Wegfeld, Wegfeld] => [p[i] ?? b, b]);
  const zurueck = vor.map(([a, b]): [Wegfeld, Wegfeld] => [b, a]);
  const erster = p[0];
  const letzter = p.at(-1);
  const runde: [Wegfeld, Wegfeld][] = erster && letzter ? [[letzter, erster]] : [];
  const abschnitte =
    w.art === "hin_zurueck" ? [...vor, ...zurueck] : w.art === "runde" ? [...vor, ...runde] : vor;
  const felder = new Map<string, Wegfeld>();
  for (const [a, b] of abschnitte) {
    for (const f of strecke(a, b)) felder.set(schluessel(f), f);
  }
  return [...felder.values()];
}

/** Kacheln von a nach b, erst waagerecht, dann senkrecht, beide Enden eingeschlossen. */
function strecke(a: Wegfeld, b: Wegfeld): Wegfeld[] {
  const felder: Wegfeld[] = [];
  const sx = Math.sign(b.x - a.x);
  const sy = Math.sign(b.y - a.y);
  for (let x = a.x; ; x += sx) {
    felder.push({ x, y: a.y });
    if (x === b.x) break;
  }
  for (let y = a.y + sy; sy !== 0; y += sy) {
    felder.push({ x: b.x, y });
    if (y === b.y) break;
  }
  return felder;
}
