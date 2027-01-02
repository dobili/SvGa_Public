/**
 * Knie an der Sitzkante (Befund des Autors, 8.12.2026 abends): Wer zum Betrachter schaut und auf
 * einem Stuhl, Hocker oder einer Bank sitzt, sitzt mit dem Knie genau an der vorderen Kante der
 * Sitzfläche; die Unterschenkel hängen davor herunter.
 *
 * Warum: Bis dahin rückten die Füße einer Sitzenden um einen festen Anteil über die Unterkante des
 * Möbels (EINZELSITZ_FREI in sitzplatz.ts). Auf den hellen Holzhockern im Turnier standen Schuhe und
 * Unterschenkel dadurch auf dem Hocker, nur ein schmaler Streifen Sitzfläche blieb darunter: Die
 * Figur saß wie auf der Lehne. Jetzt zählt die vordere Sitzkante des Möbels (Katalogfeld
 * `sitzkante`, Anteil der sichtbaren Höhe ab Oberkante, von Claude am vergrößerten Bild abgelesen)
 * und das Knie des Sitzbilds: Bei allen PixelLab-Sitzbildern („sitzstuhl“, Blick nach Süden) liegt
 * das Knie etwa 8 Figurenpixel über der Fußsohle (gemessen an Abernathy und Ada); im Maßstab 2/3
 * der Figuren auf der Karte sind das KNIE_UEBER_FUSS Kartenpixel.
 * Dieselbe Regel steht in pipeline/abenteuer/sitzplatz.py (Vorschau, stationslage.py).
 *
 * Rolle im Gesamtbild: gelesen von sitzplatz.ts (sitzhoehe). Abhängigkeiten: keine.
 */

/** So weit liegt das Knie eines Sitzbilds über der Fußsohle (Kartenpixel: 8 Figurenpixel mal 2/3). */
export const KNIE_UEBER_FUSS = 5;
/** So weit dürfen die Füße höchstens unter der sichtbaren Unterkante des Möbels stehen. */
export const FUSS_UNTER_MOEBEL = 2;
/** Sitzkante eines Möbels ohne Katalogangabe: Anteil der sichtbaren Höhe ab der Oberkante. */
export const SITZKANTE_VORGABE = 0.7;

/** Was die Regel vom sichtbaren Teil des Möbels braucht (Kartenpixel). */
interface Sichtbar {
  readonly y: number;
  readonly hoehe: number;
}

/**
 * Fußlinie einer Sitzenden, die zum Betrachter schaut: Knie an der Sitzkante, Füße höchstens
 * FUSS_UNTER_MOEBEL unter der Unterkante.
 * Eingaben: sichtbarer Teil des Möbels, Sitzkante als Anteil (undefiniert: SITZKANTE_VORGABE).
 * Ausgabe: y der Fußlinie in Kartenpixeln.
 * Beispiel: Holzhocker sichtbar y 100 bis 110 (Höhe 10), Sitzkante 0,5 → Kante 105, Füße 110;
 * Schulstuhl sichtbar 100 bis 122, Sitzkante 0,82 → Kante 118, Füße 123, begrenzt auf 124 nicht nötig.
 * Sonderfall: Sitzkante außerhalb 0 bis 1 wird auf diesen Bereich gesetzt.
 */
export function fusslinieVorn(s: Sichtbar, sitzkante: number | undefined): number {
  const anteil = Math.max(0, Math.min(1, sitzkante ?? SITZKANTE_VORGABE));
  const kante = s.y + Math.round(s.hoehe * anteil);
  return Math.min(kante + KNIE_UEBER_FUSS, s.y + s.hoehe + FUSS_UNTER_MOEBEL);
}

/** Was gesaesslinie vom Sitzmöbel braucht (Sitzmoebel in sitzplatz.ts). */
interface Seitensitz {
  readonly blick?: string;
  readonly sitzlinie?: number;
}

/**
 * Gesäßlinie (Befund des Autors, 2.1.2027): Wer von der Seite oder von hinten zu sehen ist, sitzt mit
 * dem Gesäß auf der Sitzfläche (Katalogfeld `sitzlinie`, Anteil der sichtbaren Höhe ab Oberkante, von
 * Claude am vergrößerten Bild abgelesen): von der Seite ihre Mitte, von hinten die Auflage des Gesäßes.
 * Warum: Bis dahin standen die Sohlen an der Unterkante des Möbels. Das Gesäß lag dadurch auf der
 * Vorderkante statt auf der Sitzfläche (Mama zu Hause, die Trainerin im Diner), und von hinten lag der
 * Kopf vor der Lehne (Harlan am Bahnsteig). Wie hoch die Sohlen dafür stehen, hängt vom Sitzbild und vom
 * Maßstab der Figur ab; das rechnet figurensitz.ts mit sitzgesaess.ts.
 * Eingaben: sichtbarer Teil und Angaben des Möbels, Fußlinie des Felds, Blick der Sitzenden.
 * Ausgabe: Lage der Linie gegen die Fußlinie (Kartenpixel, negativ: darüber), oder undefined
 * (Blick zum Betrachter, lange Bank ohne `sitzlinie`).
 * Beispiel: Schulstuhl sichtbar 118 bis 139, `sitzlinie` 0,62, Fußlinie 144 → −13.
 */
export function gesaesslinie(
  s: Sichtbar,
  sitz: Seitensitz,
  fuss: number,
  richtung?: string,
): number | undefined {
  if (sitz.sitzlinie === undefined || (richtung ?? sitz.blick ?? "unten") === "unten")
    return undefined;
  return s.y + s.hoehe * sitz.sitzlinie - fuss;
}

/**
 * So weit liegt die Kniekehle im Sessel hinter der Vorderkante des Bilds (Kartenpixel): Dort endet das
 * Polster, davor liegt nur der Rand des Sessels. Auf Stühlen und Bänken liegt sie an der Kante selbst.
 * Zwischen Rücken und Lehne darf Platz bleiben: Manche Sitzfläche ist tiefer als unsere Figuren, und die
 * Unterschenkel sollen nicht auf ihr liegen (Entscheidung des Autors, 2.1.2027).
 */
const KNIE_IM_SESSEL = 2;
/** So viele Kartenpixel sitzt der Körper mindestens auf der Sitzfläche. */
const AUFLAGE = 6;

/**
 * So weit liegt die Kniekehle hinter der Vorderkante des Möbelbilds (Kartenpixel, Betrag).
 * Warum: Wer ein langes Kleid trägt oder die Beine anzieht, hat im Bild kaum Oberschenkel; an der Kante
 * säße diese Figur ganz vor dem Stuhl (Svenja im Gasthaus, Coach Delgado im Diner).
 * Beispiel: Oberschenkel 9, Maßstab 8/9 → 0; Kleid mit 4 → 2,4; im Sessel je 2 mehr.
 */
export function knieabstand(schenkel: number, massstab: number, sessel = false): number {
  return Math.max(0, AUFLAGE - schenkel * massstab) + (sessel ? KNIE_IM_SESSEL : 0);
}

/** Was vorderkante vom sichtbaren Teil des Möbels braucht (Kartenpixel). */
interface Breite {
  readonly x: number;
  readonly breite: number;
}

/**
 * Vorderkante eines Sitzmöbels von der Seite gegen die Mitte des Felds (Kartenpixel), sonst undefined.
 * Warum (Befund des Autors, 2.1.2027: „die Unterschenkel sind teilweise in der Sitzfläche“): Auf der
 * Mitte des Möbels lagen die Unterschenkel auf der Sitzfläche. Jetzt liegt die Kniekehle an dieser
 * Kante (figurensitz.ts), und die Unterschenkel hängen davor.
 * Beispiel: Stuhl sichtbar 50 bis 63, Blick rechts, Feldmitte 56 → 7; Blick links → −6.
 */
export function vorderkante(s: Breite, mitte: number, richtung?: string): number | undefined {
  if (richtung === "rechts") return s.x + s.breite - mitte;
  return richtung === "links" ? s.x - mitte : undefined;
}
