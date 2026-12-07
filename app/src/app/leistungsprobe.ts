/**
 * Leistungsprobe des Geräts: ein kurzer, fester Rechentest (JS) und eine Grafikprobe (Canvas 2D),
 * Ergebnis als zwei Zahlen. Keine Netzverbindung, keine Daten verlassen das Gerät.
 *
 * Warum: Die Hardwaremessung (docs/spiel/HARDWAREMESSUNG.md, Abschnitt „Eichung an echten Geräten“)
 * bremst im Messrechner die CPU künstlich in Stufen. Damit aus einer Stufe ein Gerät wird, läuft
 * dieselbe Probe bei jeder Stufe und auf echten Handys; die Zahl verbindet beide.
 * Wie: Die Rechenprobe sortiert und mischt eine feste Zahlenreihe (ganze Zahlen und Kommazahlen),
 * mehrere Durchgänge, gewertet wird der mittlere (Median). Die Grafikprobe zeichnet skalierte,
 * halbdurchsichtige Bilder auf eine Leinwand und erzwingt das Fertigzeichnen mit dem Lesen eines
 * Pixels (sonst misst man nur das Einreihen der Befehle).
 * Punkte = Arbeitseinheiten je Millisekunde: höher ist schneller. Die Einheiten sind fest
 * (RECHEN_ARBEIT, GRAFIK_ARBEIT) und ändern sich nie, sonst wären alte Messwerte wertlos.
 * Abhängigkeiten: keine.
 */

/** Eine Zeitquelle in Millisekunden (im Test ersetzbar). */
export type Uhr = () => number;

/** Ergebnis der Leistungsprobe; Grafik ist `null`, wenn das Gerät keine Leinwand liefert. */
export interface Leistungsergebnis {
  readonly rechenMs: number;
  readonly rechenPunkte: number;
  readonly grafikMs: number | null;
  readonly grafikPunkte: number | null;
}

/** Länge der Zahlenreihe der Rechenprobe. */
const REIHENLAENGE = 60_000;
/** Mischdurchgänge je Rechendurchgang (ganzzahlig, Bitoperationen). */
const MISCHRUNDEN = 40;
/** Rechendurchgänge, gewertet wird der mittlere. */
const RECHENDURCHGAENGE = 5;
/** Arbeitseinheit der Rechenprobe: Elemente der Reihe mal Mischrunden, geteilt durch 1000. */
const RECHEN_ARBEIT = (REIHENLAENGE * MISCHRUNDEN) / 1000;
/** Startwert und Faktoren eines einfachen Zufallsgenerators (fest, damit jede Probe gleich ist). */
const ZUFALL_START = 123456789;
const ZUFALL_FAKTOR = 1103515245;
const ZUFALL_ZUSATZ = 12345;
const ZUFALL_MASKE = 0x7fffffff;

/** Seitenlänge der Grafikleinwand in Pixeln. */
const LEINWAND = 768;
/** Seitenlänge des gezeichneten Bildes in Pixeln. */
const BILDSEITE = 192;
/** Bilder je Grafikdurchgang. */
const BILDER_JE_DURCHGANG = 300;
/** Grafikdurchgänge, gewertet wird der mittlere. */
const GRAFIKDURCHGAENGE = 5;
/** Arbeitseinheit der Grafikprobe: gezeichnete Bilder je Durchgang. */
const GRAFIK_ARBEIT = BILDER_JE_DURCHGANG;
/** Streuung der Bildlage und Deckkraft (feste Reihenfolge, kein Zufall). */
const LAGE_SCHRITT = 37;
const DECKKRAFT = 0.6;
/** Rundung der Punkte auf diese Zahl Nachkommastellen (als Faktor). */
const PUNKTE_RUNDUNG = 100;

/** Mittlerer Wert (Median) einer nicht leeren Liste. */
export function mittlerer(werte: readonly number[]): number {
  const sortiert = [...werte].sort((a, b) => a - b);
  return sortiert[Math.floor(sortiert.length / 2)] ?? 0;
}

/** Punkte aus Arbeit und Dauer: Arbeitseinheiten je Millisekunde, auf zwei Stellen gerundet. */
export function punkte(arbeit: number, ms: number): number {
  if (ms <= 0) return 0;
  return Math.round((arbeit / ms) * PUNKTE_RUNDUNG) / PUNKTE_RUNDUNG;
}

/** Ein Durchgang der Rechenprobe; Rückgabe: Prüfsumme (verhindert, dass die Arbeit wegfällt). */
function rechendurchgang(): number {
  const reihe = new Int32Array(REIHENLAENGE);
  let zufall = ZUFALL_START;
  for (let i = 0; i < REIHENLAENGE; i++) {
    zufall = (Math.imul(zufall, ZUFALL_FAKTOR) + ZUFALL_ZUSATZ) & ZUFALL_MASKE;
    reihe[i] = zufall;
  }
  let summe = 0;
  for (let runde = 0; runde < MISCHRUNDEN; runde++) {
    for (let i = 1; i < REIHENLAENGE; i++) {
      const alt = reihe[i - 1] ?? 0;
      const neu = (Math.imul(reihe[i] ?? 0, ZUFALL_FAKTOR) ^ (alt >>> 3)) & ZUFALL_MASKE;
      reihe[i] = neu;
      summe = (summe + Math.sqrt(neu)) % ZUFALL_MASKE;
    }
  }
  return summe;
}

/** Zuletzt berechnete Prüfsumme der Rechenprobe (nur damit der Auswerter die Arbeit nicht streicht). */
let letztePruefsumme = 0;

/** Die zuletzt berechnete Prüfsumme (Test und Fehlersuche). */
export function pruefsumme(): number {
  return letztePruefsumme;
}

/** Die Rechenprobe: mittlere Dauer eines Durchgangs in Millisekunden. */
export function rechenprobe(uhr: Uhr = () => performance.now()): number {
  const dauern: number[] = [];
  for (let i = 0; i < RECHENDURCHGAENGE; i++) {
    const start = uhr();
    letztePruefsumme += rechendurchgang();
    dauern.push(uhr() - start);
  }
  return mittlerer(dauern);
}

/** Zeichnet einen Grafikdurchgang und erzwingt das Fertigzeichnen (ein Pixel lesen). */
function grafikdurchgang(
  ziel: CanvasRenderingContext2D,
  bild: CanvasImageSource,
  uhr: Uhr,
): number {
  const start = uhr();
  ziel.globalAlpha = DECKKRAFT;
  for (let i = 0; i < BILDER_JE_DURCHGANG; i++) {
    const x = (i * LAGE_SCHRITT) % (LEINWAND - BILDSEITE);
    const y = (i * LAGE_SCHRITT * 3) % (LEINWAND - BILDSEITE);
    ziel.drawImage(bild, x, y, BILDSEITE, BILDSEITE);
  }
  ziel.getImageData(0, 0, 1, 1);
  return uhr() - start;
}

/** Eine Leinwand mit 2D-Kontext, oder `null` ohne Grafik (etwa in Tests ohne Browser). */
function neueLeinwand(
  seite: number,
): { leinwand: HTMLCanvasElement; kontext: CanvasRenderingContext2D } | null {
  if (typeof document === "undefined") return null;
  const leinwand = document.createElement("canvas");
  leinwand.width = seite;
  leinwand.height = seite;
  const kontext = leinwand.getContext("2d", { willReadFrequently: false });
  return kontext ? { leinwand, kontext } : null;
}

/** Die Grafikprobe: mittlere Dauer eines Durchgangs in Millisekunden, `null` ohne Leinwand. */
export function grafikprobe(uhr: Uhr = () => performance.now()): number | null {
  const ziel = neueLeinwand(LEINWAND);
  const quelle = neueLeinwand(BILDSEITE);
  if (!ziel || !quelle) return null;
  quelle.kontext.fillStyle = "#c04080";
  quelle.kontext.fillRect(0, 0, BILDSEITE, BILDSEITE);
  quelle.kontext.fillStyle = "#40a0c0";
  quelle.kontext.fillRect(BILDSEITE / 4, BILDSEITE / 4, BILDSEITE / 2, BILDSEITE / 2);
  const dauern: number[] = [];
  for (let i = 0; i < GRAFIKDURCHGAENGE; i++) {
    dauern.push(grafikdurchgang(ziel.kontext, quelle.leinwand, uhr));
  }
  return mittlerer(dauern);
}

/**
 * Die ganze Probe.
 * Zweck: eine Zahl für Rechenleistung und eine für die Grafik, vergleichbar zwischen Geräten.
 * Eingaben: optional eine Uhr (Test). Ausgabe: Leistungsergebnis.
 * Sonderfälle: Ohne Leinwand sind die Grafikwerte `null`.
 */
export function leistungsprobe(uhr: Uhr = () => performance.now()): Leistungsergebnis {
  const rechenMs = rechenprobe(uhr);
  const grafikMs = grafikprobe(uhr);
  return {
    rechenMs: Math.round(rechenMs * PUNKTE_RUNDUNG) / PUNKTE_RUNDUNG,
    rechenPunkte: punkte(RECHEN_ARBEIT, rechenMs),
    grafikMs: grafikMs === null ? null : Math.round(grafikMs * PUNKTE_RUNDUNG) / PUNKTE_RUNDUNG,
    grafikPunkte: grafikMs === null ? null : punkte(GRAFIK_ARBEIT, grafikMs),
  };
}
