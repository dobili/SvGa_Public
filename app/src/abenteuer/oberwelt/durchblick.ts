/**
 * Durchblick (Spieltest P6, Akt 1 aus Kindersicht, Bündel 2): Kronen und hohe Vordergrundbilder,
 * die den Helden oder eine sprechende Figur verdecken, werden halb durchsichtig.
 *
 * Warum: Die Zeichentiefe legt den Helden mit Absicht unter eine Baumkrone (heldtiefe.ts, Bäume
 * behalten die einfache Regel) und hinter Mast und Brett eines Basketballkorbs. Das ist räumlich
 * richtig, aber im Gespräch war der Held dann nicht zu sehen (Held unter der Krone neben Ronja, im
 * Ständer des Korbs im Park, in der Tanne bei Lotte). Die übliche Lösung in Rollenspielen in
 * Draufsicht: Was die Figur verdeckt, wird durchscheinend; die Tiefe bleibt, wie sie ist.
 *
 * Regel: Gezählt werden nur deckende Pixel des Bildes (Deckkraft ab 40, wie sitzumriss.ts), nicht
 * sein Rahmen: Die Figur gilt als verdeckt, wenn das Bild über ihr liegt (größere Zeichentiefe) und
 * mindestens die Hälfte ihrer oberen Hälfte (Kopf und Rumpf) oder 60 % der ganzen Figur deckt. Ein
 * Zaun vor den Beinen bleibt also deckend, eine Krone über dem Kopf nicht. Dünne Möbel (Stehlampe,
 * Laterne, schmaler als der Held) blenden im freien Laufen erst ab 60 % der ganzen Figur: Ihr
 * halb durchsichtiger Schirm färbte den Kopf violett (Befund 22.12.2026, `duenn`). Damit es an der Grenze
 * nicht flackert, endet „verdeckt“ erst NACHLASS darunter, und die Deckkraft ändert sich weich.
 *
 * Rolle im Gesamtbild: reine Rechnung ohne Phaser; durchblickschicht.ts misst die Bilder in der
 * Szene und blendet sie, fuehrungsschicht.ts meidet mit `sichtbarZuerst` Zielfelder, auf denen eine
 * herangehende Figur in einem Möbel verschwände (sichtbarZuerst).
 * Abhängigkeiten: keine.
 */

/** Ein Rechteck in Weltpixeln (wie heldtiefe.ts, Bildrechteck). */
export interface Rechteck {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/**
 * Lage eines Bildes in der Welt, wie Phaser es zeichnet: Punkt, Ursprung (Anteil), Maßstab,
 * Drehung im Bogenmaß, Spiegelung und Größe des Rahmens in Bildpixeln; `zuschnitt` (in Bildpixeln)
 * bei beschnittenen Bildteilen (teilbereiche.ts).
 */
export interface Bildlage {
  readonly x: number;
  readonly y: number;
  readonly ursprungX: number;
  readonly ursprungY: number;
  readonly massstabX: number;
  readonly massstabY: number;
  readonly drehung: number;
  readonly spiegeln: boolean;
  readonly breite: number;
  readonly hoehe: number;
  readonly zuschnitt?: Rechteck | undefined;
}

/** Deckende Pixel eines Rahmens: je Pixel 1 (deckt) oder 0, Zeile für Zeile. */
export interface Deckmaske {
  readonly breite: number;
  readonly hoehe: number;
  readonly deckt: Uint8Array;
}

/** Wie viel von der Figur ein Bild deckt: ganz und in der oberen Hälfte (je 0 bis 1). */
export interface Deckanteile {
  readonly ganz: number;
  readonly oben: number;
}

/** Ab dieser Deckkraft (0–255) deckt ein Pixel (wie sitzumriss.ts, Schatten darunter nicht). */
export const DECKT_AB = 40;
/** Verdeckt, wenn so viel der oberen Hälfte (Kopf, Rumpf) gedeckt ist. */
export const OBEN_ANTEIL = 0.5;
/** Verdeckt, wenn so viel der ganzen Figur gedeckt ist. */
export const GANZ_ANTEIL = 0.6;
/** Eine verdeckte Figur gilt erst wieder als frei, wenn beide Anteile so weit darunter liegen. */
export const NACHLASS = 0.15;
/** Deckkraft eines Bildes, das eine Figur verdeckt (Anteil der eigenen Deckkraft). */
export const DURCHSICHT = 0.45;
/** So lange dauert das Blenden von ganz deckend bis durchscheinend (ms). */
export const BLENDE_MS = 250;
/** Abstand der Prüfpunkte auf der Figur in Weltpixeln (Figur etwa 14 × 21: rund 70 Punkte). */
export const PRUEFSCHRITT = 2;
/** Für Zielfelder: ab diesem Anteil der ganzen Figur ist ein Feld „im Möbel“ und wird gemieden. */
export const ZIEL_ANTEIL = 0.25;

/**
 * Deckmaske aus RGBA-Pixeln eines Rahmens. Beispiel: 2 × 1 mit Deckkraft 255 und 0 → [1, 0].
 */
export function deckmaskeAus(daten: ArrayLike<number>, breite: number, hoehe: number): Deckmaske {
  const deckt = new Uint8Array(breite * hoehe);
  const KANAELE = 4;
  const ALPHA = 3;
  for (let i = 0; i < deckt.length; i += 1) {
    deckt[i] = (daten[i * KANAELE + ALPHA] ?? 0) >= DECKT_AB ? 1 : 0;
  }
  return { breite, hoehe, deckt };
}

/**
 * Der Bildpixel unter einem Weltpunkt (Umkehrung der Zeichnung von Phaser: verschieben, zurück
 * drehen, Maßstab teilen, Ursprung addieren, spiegeln), oder null außerhalb des Rahmens oder des
 * Zuschnitts. Beispiel: Bild 16 × 48 auf (100, 200), Ursprung 0, Maßstab 1 → (108, 230) → (8, 30).
 * Gespiegelt liegt Pixel x an der Stelle breite − x (Phaser spiegelt im eigenen Rechteck).
 */
export function bildpixel(lage: Bildlage, wx: number, wy: number): { x: number; y: number } | null {
  const [dx, dy] = [wx - lage.x, wy - lage.y];
  const [cos, sin] = [Math.cos(-lage.drehung), Math.sin(-lage.drehung)];
  const ux = (dx * cos - dy * sin) / lage.massstabX + lage.ursprungX * lage.breite;
  const uy = (dx * sin + dy * cos) / lage.massstabY + lage.ursprungY * lage.hoehe;
  const px = lage.spiegeln ? lage.breite - ux : ux;
  if (px < 0 || uy < 0 || px >= lage.breite || uy >= lage.hoehe) return null;
  const z = lage.zuschnitt;
  if (z && (px < z.x || uy < z.y || px >= z.x + z.breite || uy >= z.y + z.hoehe)) return null;
  return { x: Math.floor(px), y: Math.floor(uy) };
}

/**
 * Wie viel der Figur (sichtbares Rechteck in Weltpixeln) die deckenden Pixel des Bildes zudecken,
 * gezählt an Prüfpunkten im Abstand PRUEFSCHRITT. Ohne Fläche: 0.
 * Beispiel: Baumkrone deckt die oberen 12 von 21 Pixeln → oben 1, ganz etwa 0,57.
 */
export function deckanteile(lage: Bildlage, maske: Deckmaske, figur: Rechteck): Deckanteile {
  const mitte = figur.y + figur.hoehe / 2;
  let [ganz, gedeckt, oben, obenGedeckt] = [0, 0, 0, 0];
  for (let y = figur.y + PRUEFSCHRITT / 2; y < figur.y + figur.hoehe; y += PRUEFSCHRITT) {
    for (let x = figur.x + PRUEFSCHRITT / 2; x < figur.x + figur.breite; x += PRUEFSCHRITT) {
      const p = bildpixel(lage, x, y);
      const deckt = p !== null && maske.deckt[p.y * maske.breite + p.x] === 1;
      ganz += 1;
      if (deckt) gedeckt += 1;
      if (y >= mitte) continue;
      oben += 1;
      if (deckt) obenGedeckt += 1;
    }
  }
  return { ganz: ganz ? gedeckt / ganz : 0, oben: oben ? obenGedeckt / oben : 0 };
}

/**
 * Breite der deckenden Pixel einer Maske (Bildpixel, vom linken bis zum rechten deckenden Rand).
 * Beispiel: Stehlampe, Rahmen 16 breit, Schirm 15 → 15; leere Maske → 0.
 */
export function deckbreite(maske: Deckmaske): number {
  let [links, rechts] = [maske.breite, -1];
  maske.deckt.forEach((deckt, i) => {
    if (deckt !== 1) return;
    links = Math.min(links, i % maske.breite);
    rechts = Math.max(rechts, i % maske.breite);
  });
  return Math.max(0, rechts - links + 1);
}

/**
 * Ist das Möbel schmaler als die Figur (Stehlampe, Laterne, Topfpflanze)? Gedrehte und beschnittene
 * Bilder zählen nie als dünn: Ein Bildteil (Stamm, Mast) gehört zu einem breiteren Möbel.
 * Eingaben: Lage, Breite der deckenden Pixel (deckbreite), Breite der Figur in Weltpixeln.
 * Beispiel: Stehlampe 15 breit, Held innen 18,4 → dünn; Baumkrone 40 breit → nicht.
 */
export function istDuenn(lage: Bildlage, deckend: number, figurbreite: number): boolean {
  if (lage.zuschnitt || lage.drehung !== 0) return false;
  return deckend * Math.abs(lage.massstabX) < figurbreite;
}

/**
 * Verdeckt das Bild die Figur? `vorher`: war sie im letzten Bild verdeckt (dann gilt die Schwelle
 * um NACHLASS niedriger, damit es an der Grenze nicht flackert). `duenn`: nur die ganze Figur zählt.
 * Beispiel: oben 0,5 → verdeckt; danach oben 0,4 → bleibt verdeckt; oben 0,3 → frei; Stehlampe mit
 * oben 0,8 und ganz 0,5 → frei.
 */
export function istVerdeckt(anteile: Deckanteile, vorher: boolean, duenn = false): boolean {
  const nachlass = vorher ? NACHLASS : 0;
  if (anteile.ganz >= GANZ_ANTEIL - nachlass) return true;
  return !duenn && anteile.oben >= OBEN_ANTEIL - nachlass;
}

/**
 * Nächste Deckkraft auf dem Weg zum Ziel, weich in BLENDE_MS über die ganze Strecke von 1 bis
 * DURCHSICHT. Beispiel: (1, 0,45, 125 ms) → 0,725.
 * Sonderfall: Ist Deckkraft oder Zeitschritt keine endliche Zahl, gilt sofort das Ziel. Sonst würde
 * NaN die Deckkraft für immer verderben, das Bild bliebe unsichtbar (Befund des Autors 8.12.2026).
 */
export function deckkraftSchritt(aktuell: number, ziel: number, deltaMs: number): number {
  if (!Number.isFinite(aktuell) || !Number.isFinite(deltaMs)) return ziel;
  const schritt = ((1 - DURCHSICHT) * deltaMs) / BLENDE_MS;
  if (Math.abs(ziel - aktuell) <= schritt) return ziel;
  return aktuell + Math.sign(ziel - aktuell) * schritt;
}

/** Überlappen sich zwei Rechtecke? */
export function ueberlappen(a: Rechteck, b: Rechteck): boolean {
  return a.x < b.x + b.breite && b.x < a.x + a.breite && a.y < b.y + b.hoehe && b.y < a.y + a.hoehe;
}

/**
 * Sucht zuerst unter den sichtbaren Zielen, dann unter allen (fuehrungsschicht.ts, fuehre): Listen
 * in ihrer Reihenfolge (Nachbarfelder, zweiter Ring), je ohne verdeckte Felder; erst wenn keine
 * davon einen Weg hat, dieselben Listen mit verdeckten Feldern. So stellt sich eine Figur lieber in
 * den zweiten Ring als in eine Bank. Ausgabe: das erste Ergebnis von `suche`, sonst null.
 * Beispiel: Nachbarn [Bank, Wiese], Wiese unerreichbar, Ring [Weg] → Weg zum Ring.
 */
export function sichtbarZuerst<F, W>(
  listen: readonly (readonly F[] | undefined)[],
  suche: (ziele: readonly F[]) => W | null,
  verdeckt?: (f: F) => boolean,
): W | null {
  const versuche = (filter: (f: F) => boolean): W | null => {
    for (const liste of listen) {
      const ziele = (liste ?? []).filter(filter);
      const weg = ziele.length > 0 ? suche(ziele) : null;
      if (weg) return weg;
    }
    return null;
  };
  return (verdeckt ? versuche((f) => !verdeckt(f)) : null) ?? versuche(() => true);
}
