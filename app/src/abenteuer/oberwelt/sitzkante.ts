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

/** Anteil der sichtbaren Breite, den die Rückenlehne eines Sessels von der Seite einnimmt. */
export const SESSELLEHNE = 0.42;

/** Was imSessel vom Sitzmöbel braucht (Sitzmoebel in sitzplatz.ts). */
interface Seitensitz {
  readonly einzeln?: boolean;
  readonly blick?: string;
  readonly sitzkante?: number;
}

/**
 * Sessel von der Seite, dessen `sitzkante` der Katalog kennt: hier die Oberkante der vorderen
 * Armlehne. Dann liegt das Knie an ihr (fusslinieVorn), die Figur rückt vor die dicke Rückenlehne
 * (SESSELLEHNE), und der Vordergrund (Katalog `vordergrund.seite`, gleiche Kante) legt die Armlehne
 * vor ihre Beine.
 * Warum (Befund des Autors, 27.12.2026, Hütte in Summit City): Die Mutter stand mit den Füßen an der
 * Unterkante des Ohrensessels und saß dadurch wie auf der vorderen Armlehne, Ward gegenüber ebenso.
 * Beispiel: sc27OhrensesselBlickRechts, sichtbar 4 bis 31, Sitzkante 0,67 → Armlehne ab Zeile 22,
 * Füße auf 27. Schulstuhl von der Seite (ohne `sitzkante`) → false.
 */
export function imSessel(sitz: Seitensitz): boolean {
  const seitlich = sitz.blick === "links" || sitz.blick === "rechts";
  return sitz.einzeln === true && seitlich && sitz.sitzkante !== undefined;
}
