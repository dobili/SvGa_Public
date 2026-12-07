/**
 * Bahnen in der Zeit: Wo ist eine gehende Figur zu welchem Zeitpunkt, kommen sich zwei Gehende
 * zugleich zu nahe, und wie lange muss eine spätere warten, damit sie es nicht tun?
 *
 * Warum (Befund des Autors, 7.12.2026, Spieltest P7): Gehen in einer Dialogzeile mehrere Figuren
 * (`#gehe:coachCedar>bibliothekTuer;samCedar>bibliothekTuer`), plante jede ihren Weg für sich und
 * sie liefen ineinander, oft den ganzen Weg lang. Jetzt startet ein späterer Weg so viel später, dass
 * sich die Fußkörper nie überdecken (Gänsemarsch), höchstens HOECHSTENS_MS.
 * Rolle im Gesamtbild: reine Logik für fuehrungsschicht.ts (Startverzug) und gehwegpruefung.ts
 * (Befund „ueberlappt“). Abhängigkeiten: keine.
 * Beispiel: Zwei Figuren, beide 61,5 Pixel je Sekunde, dieselbe Strecke von (0, 0) nach (160, 0),
 * die zweite 16 Pixel dahinter → Verzug 150 ms (sonst holt sie auf nichts auf, aber steht in der
 * ersten Kachel noch auf ihr).
 */

interface Ort {
  readonly x: number;
  readonly y: number;
}

/** Eine Bahn: Punkte (mit Start), Tempo in Pixeln je Sekunde, Start in Millisekunden. */
export interface Bahn {
  readonly punkte: readonly Ort[];
  readonly tempo: number;
  readonly ab: number;
}

/** Fußkörper: näher als so viele Pixel (waagerecht, senkrecht) überdecken sich zwei Figuren. */
const NAEHE = { x: 12, y: 6 } as const;
/** Takt der Rechnung und Stufe des Verzugs (ms). */
const TAKT_MS = 50;
const STUFE_MS = 150;
/** Länger wartet niemand; dann geht sie trotzdem (sonst hinge der Dialog). */
const HOECHSTENS_MS = 2400;
const MS_JE_SEKUNDE = 1000;

/** Länge einer Bahn in Pixeln. */
function laenge(b: Bahn): number {
  let s = 0;
  for (let i = 1; i < b.punkte.length; i++) {
    const [p, q] = [b.punkte[i - 1] as Ort, b.punkte[i] as Ort];
    s += Math.hypot(q.x - p.x, q.y - p.y);
  }
  return s;
}

/** Ende der Bahn in Millisekunden (Start plus Gehzeit). */
export function endeVon(b: Bahn): number {
  return b.ab + (laenge(b) / b.tempo) * MS_JE_SEKUNDE;
}

/** Der Ort einer Bahn zur Zeit t (ms); vor dem Start am Anfang, nach dem Ende am Ziel. */
export function ortZur(b: Bahn, t: number): Ort {
  let rest = (Math.max(0, t - b.ab) / MS_JE_SEKUNDE) * b.tempo;
  for (let i = 1; i < b.punkte.length; i++) {
    const [p, q] = [b.punkte[i - 1] as Ort, b.punkte[i] as Ort];
    const l = Math.hypot(q.x - p.x, q.y - p.y);
    if (rest <= l && l > 0)
      return { x: p.x + ((q.x - p.x) * rest) / l, y: p.y + ((q.y - p.y) * rest) / l };
    rest -= l;
  }
  return b.punkte.at(-1) ?? { x: 0, y: 0 };
}

/** Kommen sich zwei Bahnen zugleich näher als ein Fußkörper? Wer schon so steht, zählt nicht. */
export function kreuzen(a: Bahn, b: Bahn): boolean {
  const nah = (t: number) => {
    const [p, q] = [ortZur(a, t), ortZur(b, t)];
    return Math.abs(p.x - q.x) < NAEHE.x && Math.abs(p.y - q.y) < NAEHE.y;
  };
  const anfang = Math.min(a.ab, b.ab);
  const ende = Math.max(endeVon(a), endeVon(b));
  let vorher = nah(anfang);
  for (let t = anfang + TAKT_MS; t <= ende + TAKT_MS; t += TAKT_MS) {
    const jetzt = nah(t);
    if (jetzt && !vorher) return true;
    vorher = jetzt;
  }
  return false;
}

/**
 * Wie viele Millisekunden eine neue Bahn später starten muss, damit sie keine der anderen kreuzt
 * (in Stufen von STUFE_MS, höchstens HOECHSTENS_MS; findet sich keine, 0: dann geht sie gleich).
 */
export function verzug(neu: Bahn, andere: readonly Bahn[]): number {
  for (let d = 0; d <= HOECHSTENS_MS; d += STUFE_MS) {
    const spaeter = { ...neu, ab: neu.ab + d };
    if (!andere.some((b) => kreuzen(spaeter, b))) return d;
  }
  return 0;
}
