/**
 * Vorlauf der Begleiter: Steht eine Begleiterin auf dem geführten Weg des Helden vor ihm, geht sie
 * vor ihm her und tritt am Ende zur Seite, statt dass er hinter ihr wartet oder durch sie läuft.
 *
 * Warum (Befund des Autors, 7.12.2026, Spieltest P7, Bus in Cedar Creek): Auf dem schmalen Steg
 * stand Juno neben dem Helden, als er zum Bus geführt wurde. Er lief in sie hinein („überlappt
 * mit der Begleiterin“); mit der neuen Führung wartete er hinter ihr und wurde dann weitergerückt.
 * Jetzt nimmt sie den Weg zuerst (VORSPRUNG vor ihm) und stellt sich am Ziel auf das Seitenfeld.
 * Rolle im Gesamtbild: reine Logik für gefolgeschicht.ts; den Weg des Helden trägt
 * fuehrungsschicht.ts in wegregister.ts ein. Abhängigkeiten: keine.
 * Beispiel: Weg von (840, 248) nach links bis (664, 248), Juno auf (824, 248) → Ziel (812, 248),
 * dann immer 28 Pixel vor dem Helden; am Ende das Seitenfeld.
 */

interface Ort {
  readonly x: number;
  readonly y: number;
}

/** Der Weg des Helden (Punkte mit Start) und das Seitenfeld am Ende (Punkt) oder null. */
export interface Vorlauf {
  readonly punkte: readonly Ort[];
  readonly seite: Ort | null;
}

/** So weit (Pixel) vom Weg gilt eine Begleiterin noch als „auf dem Weg“. */
const AUF_DEM_WEG = 8;
/** So weit (Pixel) geht sie vor dem Helden her (Fußkörper 12 und Luft für Ecken, wo die Luftlinie kürzer ist). */
export const VORSPRUNG = 28;
/** So weit hinter ihm (Pixel) zählt sie noch als „vor ihm“ (sie steht neben ihm am Anfang). */
const NEBEN = 4;

/** Wegstück (Bogenlänge) und Abstand des nächsten Punkts auf dem Weg. */
function aufWeg(p: Ort, punkte: readonly Ort[]): { s: number; abstand: number } {
  let beste = { s: 0, abstand: Number.POSITIVE_INFINITY };
  let s = 0;
  for (let i = 1; i < punkte.length; i++) {
    const [a, b] = [punkte[i - 1] as Ort, punkte[i] as Ort];
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const t =
      l > 0
        ? Math.max(
            0,
            Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (l * l)),
          )
        : 0;
    const q = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    const abstand = Math.hypot(p.x - q.x, p.y - q.y);
    if (abstand < beste.abstand) beste = { s: s + t * l, abstand };
    s += l;
  }
  return beste;
}

/** Länge des Wegs. */
function laenge(punkte: readonly Ort[]): number {
  return aufWeg(punkte.at(-1) ?? { x: 0, y: 0 }, punkte).s;
}

/** Der Punkt auf dem Weg nach der Bogenlänge s. */
function punktBei(punkte: readonly Ort[], s: number): Ort {
  let rest = s;
  for (let i = 1; i < punkte.length; i++) {
    const [a, b] = [punkte[i - 1] as Ort, punkte[i] as Ort];
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    if (rest <= l && l > 0)
      return { x: a.x + ((b.x - a.x) * rest) / l, y: a.y + ((b.y - a.y) * rest) / l };
    rest -= l;
  }
  return punkte.at(-1) ?? { x: 0, y: 0 };
}

/**
 * Wohin die Begleiterin jetzt geht: auf dem Weg VORSPRUNG vor dem Helden (nie zurück), am Ende
 * auf das Seitenfeld; null, wenn sie nicht vor ihm auf dem Weg steht (dann folgt sie wie immer).
 */
export function vorlaufziel(begleiter: Ort, held: Ort, v: Vorlauf): Ort | null {
  const b = aufWeg(begleiter, v.punkte);
  const h = aufWeg(held, v.punkte);
  if (b.abstand > AUF_DEM_WEG || b.s < h.s - NEBEN) return null;
  const ziel = Math.max(b.s, h.s + VORSPRUNG);
  if (ziel >= laenge(v.punkte) - NEBEN) return v.seite ?? null;
  return punktBei(v.punkte, ziel);
}

/** Fußkörper (heldkoerper.ts): näher (waagerecht, senkrecht) berühren sich zwei. */
const KOERPER = { x: 12, y: 6 } as const;

/**
 * Das Seitenfeld am Ende (Punkt): lieber eines, dessen Fußkörper den des Helden nicht berührt
 * (Standpunkte mit Versatz liegen manchmal nur 9 Pixel auseinander), sonst das erste; ohne null.
 */
export function seitenwahl(ziel: Ort, seiten: readonly Ort[]): Ort | null {
  // Erst ein ganzes Feld daneben (auch beim Herankommen keine Berührung), dann knapp daneben.
  const weit = seiten.find(
    (q) => Math.abs(q.x - ziel.x) >= KOERPER.x || Math.abs(q.y - ziel.y) >= KOERPER.x,
  );
  const knapp = seiten.find(
    (q) => Math.abs(q.x - ziel.x) >= KOERPER.x || Math.abs(q.y - ziel.y) >= KOERPER.y,
  );
  return weit ?? knapp ?? seiten[0] ?? null;
}
