/**
 * Ansicht und Teilbilder der Kartenfotos (kartenfoto.spec.ts): wie groß die Ansicht für eine Karte
 * sein darf und, wenn die Karte nicht in eine Ansicht passt, aus welchen Teilen das Gesamtbild
 * entsteht.
 *
 * Warum (Befund der Sichtprüfer, 30.11.2026): Lange Wege (Zedernpfad 240 Kacheln, Geysirbecken
 * 170) brauchten Ansichten von über 8192 Bildpunkten. So groß zeichnet WebGL im Testbrowser nicht
 * (MAX_VIEWPORT_DIMS 8192, SwiftShader): Die Zeichenfläche wird gestaucht, die Karte liegt
 * verschoben (Bergstraße), oder der Kontext entsteht gar nicht, und das Bild bleibt schwarz
 * (Geysirbecken, Prärie). Darum bleibt die Ansicht unter GRENZE_PX; eine längere Karte wird in
 * mehreren Ansichten fotografiert, der Held steht dafür je Teil an einer anderen Stelle.
 * Früher war die Ansicht außerdem mindestens 1,3 : 1 quer, damit die App nicht in die schmale
 * Spalte von 720 Pixeln fiel (breit.css); bei hohen Karten trieb das die Breite über die Grenze.
 * Die Spalte schaltet jetzt eine eigene Regel der Probe ab (kartenfotoseite.ts, SPALTE_AUS).
 * Abhängigkeiten: keine (reine Rechnung, Test in kartenfototeile.test.ts).
 */

/** Größte Kantenlänge der Ansicht in Bildschirmpixeln (unter MAX_VIEWPORT_DIMS 8192). */
export const GRENZE_PX = 8000;
/** Größte Fläche der Ansicht; 9132 × 7024 brachte den WebGL-Kontext des Browsers zum Absturz. */
export const GRENZE_FLAECHE = 32_000_000;

/** Breite und Höhe in Bildschirmpixeln. */
export interface Flaeche {
  readonly breite: number;
  readonly hoehe: number;
}

/** Ansicht zu einer Karte und die Achse, entlang der sie in Teilen fotografiert wird. */
export interface Ansichtsplan {
  readonly width: number;
  readonly height: number;
  /** null: Die Karte passt samt Rand in eine Ansicht. */
  readonly achse: "x" | "y" | null;
}

/**
 * Die große Ansicht zur Karte: Karte samt Rand auf jeder Seite, mindestens `mindestens` (Hochformat
 * des Spielers), höchstens GRENZE_PX je Kante und GRENZE_FLAECHE.
 * Beispiel: Riverton 3456 × 2688, Rand 392 → 4240 × 3472, achse null.
 * Geysirbecken 1440 × 8160 → 2224 × 8000, achse "y" (in Teilen).
 * Sonderfall: Ist die Karte in beiden Richtungen zu groß, wirft die Funktion (gibt es nicht).
 */
export function grosseAnsicht(karte: Flaeche, rand: number, mindestens: Flaeche): Ansichtsplan {
  const voll = {
    breite: Math.max(mindestens.breite, karte.breite + 2 * rand),
    hoehe: Math.max(mindestens.hoehe, karte.hoehe + 2 * rand),
  };
  const zuBreit = voll.breite > GRENZE_PX;
  const zuHoch = voll.hoehe > GRENZE_PX;
  if (zuBreit && zuHoch) {
    throw new Error(`Karte ${karte.breite} × ${karte.hoehe} passt in keiner Richtung`);
  }
  const achse = zuBreit ? "x" : zuHoch ? "y" : null;
  let width = Math.min(voll.breite, GRENZE_PX);
  let height = Math.min(voll.hoehe, GRENZE_PX);
  if (width * height > GRENZE_FLAECHE) {
    // Die lange Seite kürzen; die kurze muss die Karte quer ganz zeigen.
    if (width >= height) width = Math.floor(GRENZE_FLAECHE / height);
    else height = Math.floor(GRENZE_FLAECHE / width);
    return { width, height, achse: achse ?? (width >= height ? "x" : "y") };
  }
  return { width, height, achse };
}

/** Ein Abschnitt entlang der Achse in Bildschirmpixeln der Karte, `bis` ausschließlich. */
export interface Abschnitt {
  readonly von: number;
  readonly bis: number;
}

/**
 * Welche Bildschirmpixel einer Karte entlang der Achse schon ein Teilbild haben.
 * Warum: Jedes Teilbild trägt nur bei, was noch fehlt; der Bereich um den Helden (und seinen
 * Begleiter) bleibt außer im ersten Teil frei, damit der Held im Gesamtbild nur einmal steht, an
 * seinem echten Platz.
 */
export class Abdeckung {
  private readonly gedeckt: Uint8Array;

  constructor(readonly laenge: number) {
    this.gedeckt = new Uint8Array(laenge);
  }

  /**
   * Markiert `sicht` ohne `ausser` als gedeckt; Ausgabe: die neu gedeckten Abschnitte.
   * Beispiel: Länge 100, sicht 0–60, ausser 20–30 → [0–20, 30–60].
   */
  decke(sicht: Abschnitt, ausser: Abschnitt | null = null): Abschnitt[] {
    const neu: Abschnitt[] = [];
    let anfang: number | null = null;
    const von = Math.max(0, Math.round(sicht.von));
    const bis = Math.min(this.laenge, Math.round(sicht.bis));
    for (let p = von; p <= bis; p++) {
      const frei =
        p < bis && this.gedeckt[p] === 0 && !(ausser && p >= ausser.von && p < ausser.bis);
      if (frei) {
        this.gedeckt[p] = 1;
        anfang ??= p;
      } else if (anfang !== null) {
        neu.push({ von: anfang, bis: p });
        anfang = null;
      }
    }
    return neu;
  }

  /** Das erste noch nicht gedeckte Pixel, oder null, wenn alles gedeckt ist. */
  ersteLuecke(): number | null {
    const p = this.gedeckt.indexOf(0);
    return p < 0 ? null : p;
  }
}

/**
 * Wohin der Held für den nächsten Teil soll (Bildschirmpixel der Karte entlang der Achse): so,
 * dass die Ansicht kurz vor der ersten Lücke beginnt. `heldImBild` ist der Abstand des Helden
 * vom Anfang der Ansicht (die Kamera hält ihn etwa mittig). Läge der Held so am Kartenende, fiele
 * sein freigelassenes Fenster (± `fenster`) womöglich in die Lücke; dann steht er vor ihr, und die
 * Ansicht reicht von ihm aus über die Lücke hinaus.
 * Beispiel: Lücke 7500, Überlappung 96, Held 4000 vom Anfang, Länge 20000 → 11404.
 * Lücke 8900, Länge 9120, Fenster 192 → 8516 (vor der Lücke).
 * Lücke 0, Held 3910 vom Anfang → 3814 (die Ansicht beginnt vor dem Kartenanfang).
 */
export function naechsteHeldenlage(
  luecke: number,
  heldImBild: number,
  ueberlappung: number,
  laenge: number,
  fenster: number,
): number {
  // Die Überlappung gilt auch vor einer Lücke am Kartenanfang (Kanalweg, 20.12.2026: abgeschnitten
  // auf 0 begann die Ansicht 98 px zu spät, die erste Zeile blieb offen); die Kamera zeigt
  // jenseits des Rands nichts, also schadet ein Anfang vor 0 nicht.
  const dahinter = Math.max(0, luecke - ueberlappung + heldImBild);
  if (dahinter + fenster < laenge) return dahinter;
  return Math.max(0, luecke - 2 * fenster);
}

/** Ein Feld der Karte in Kacheln. */
export interface Feld {
  readonly x: number;
  readonly y: number;
}

/** Die vier Nachbarn eines Felds. */
const SCHRITTE = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/**
 * Freie Felder, die vom Start aus zu Fuß erreichbar sind (vier Nachbarn), samt Start.
 * Warum: Auf ein Feld in einer Nische (Garten hinter dem Zaun am Kanalweg) setzt die App den
 * Helden zurück vor einen Übergang (oberwelt/einschluss.ts); der Teil zeigte dann die Stelle des
 * ersten Teils noch einmal. Ist der Start selbst gesperrt (vor einer Tür), zählen seine Nachbarn.
 */
export function erreichbareFelder(
  frei: (x: number, y: number) => boolean,
  start: Feld,
  groesse: { readonly breite: number; readonly hoehe: number },
): Feld[] {
  const besucht = new Uint8Array(groesse.breite * groesse.hoehe);
  const nachbarn = (f: Feld) => SCHRITTE.map(([dx, dy]) => ({ x: f.x + dx, y: f.y + dy }));
  const offen = [start, ...nachbarn(start)].filter((f) => frei(f.x, f.y));
  for (const f of offen) besucht[f.y * groesse.breite + f.x] = 1;
  for (let i = 0; i < offen.length; i++) {
    const f = offen[i];
    if (!f) break;
    for (const n of nachbarn(f)) {
      const k = n.y * groesse.breite + n.x;
      if (!frei(n.x, n.y) || besucht[k]) continue;
      besucht[k] = 1;
      offen.push(n);
    }
  }
  return offen;
}

/**
 * Das Feld aus `felder`, das entlang der Achse `ziel` am nächsten liegt, bei Gleichstand nah an
 * der Mitte quer zur Achse. null ohne Felder.
 * Beispiel: Achse y, Ziel 157, Felder (5,150), (20,157) → (20,157).
 */
export function feldNahe(
  felder: readonly Feld[],
  achse: "x" | "y",
  ziel: number,
  mitteQuer: number,
): Feld | null {
  const GEWICHT_LANG = 1000;
  let bestes: Feld | null = null;
  let abstand = Number.POSITIVE_INFINITY;
  for (const f of felder) {
    const [lang, quer] = achse === "x" ? [f.x, f.y] : [f.y, f.x];
    const d = Math.abs(lang - ziel) * GEWICHT_LANG + Math.abs(quer - mitteQuer);
    if (d < abstand) [bestes, abstand] = [f, d];
  }
  return bestes;
}

/** Rechteck in Bildschirmpixeln. */
export interface Rechteckflaeche {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/** Was von der Karte auf dem Bildschirm liegt und wie es aufgenommen wird. */
export interface Bildlage {
  /** Ausschnitt des Bildschirms: sichtbarer Kartenteil samt Randstreifen, wo Platz ist. */
  readonly aufnahme: Rechteckflaeche;
  /** Der Kartenteil innerhalb der Aufnahme. */
  readonly innen: Rechteckflaeche;
  /** Der Kartenteil in Bildschirmpixeln der Karte (0, 0 = linke obere Ecke der Karte). */
  readonly lage: Rechteckflaeche;
  /** Seiten, an denen die Karte im Bild endet und ein ganzer Randstreifen daneben liegt. */
  readonly seiten: { readonly links: boolean; readonly rechts: boolean; readonly unten: boolean };
}

/**
 * Lage der Karte (`karte`: Ecke auf dem Bildschirm, Größe) in einer Ansicht: sichtbarer Teil,
 * Aufnahme mit `rand` Pixeln Randstreifen und die prüfbaren Seiten (kartenfotopruefung.ts).
 * null, wenn nichts von der Karte zu sehen ist.
 * Beispiel: Karte 672 × 528 bei (516, 300) in 1706 × 1312, Rand 48 → Aufnahme (468, 252,
 * 768 × 624), innen (48, 48), lage (0, 0, 672 × 528), alle Seiten prüfbar.
 */
export function bildlage(karte: Rechteckflaeche, ansicht: Flaeche, rand: number): Bildlage | null {
  const x0 = Math.max(0, karte.x);
  const y0 = Math.max(0, karte.y);
  const x1 = Math.min(ansicht.breite, karte.x + karte.breite);
  const y1 = Math.min(ansicht.hoehe, karte.y + karte.hoehe);
  if (x1 <= x0 || y1 <= y0) return null;
  const ax = Math.max(0, x0 - rand);
  const ay = Math.max(0, y0 - rand);
  const ax1 = Math.min(ansicht.breite, x1 + rand);
  const ay1 = Math.min(ansicht.hoehe, y1 + rand);
  const groesse = { breite: x1 - x0, hoehe: y1 - y0 };
  return {
    aufnahme: { x: ax, y: ay, breite: ax1 - ax, hoehe: ay1 - ay },
    innen: { x: x0 - ax, y: y0 - ay, ...groesse },
    lage: { x: x0 - karte.x, y: y0 - karte.y, ...groesse },
    seiten: {
      links: karte.x >= rand,
      rechts: karte.x + karte.breite + rand <= ansicht.breite,
      unten: karte.y + karte.hoehe + rand <= ansicht.hoehe,
    },
  };
}
