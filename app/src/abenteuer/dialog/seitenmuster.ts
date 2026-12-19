/**
 * Unleserliche Zeilen der losen Buchseite (Wunsch des Autors 19.12.2026): Die Seite hat das Format
 * A4 (1 : 1,41); über und unter dem Brett stehen Zeilen, die man nicht lesen kann, von der Sonne
 * verblichen oder nass geworden. Diese Datei rechnet aus der Seitennummer, wie die Seite aussieht:
 * Zeilenlängen und Absätze, Wortlücken, welcher Teil verblichen ist und wo ein Wasserrand sitzt.
 *
 * Warum aus der Seitennummer: So sehen die 13 Seiten verschieden aus, und dieselbe Seite sieht bei
 * jedem Öffnen gleich aus (kein Zufall zur Laufzeit). Es gibt keinen Text, auch keinen
 * verschlüsselten: nur Längen in Prozent, die dialog/LoseSeite.tsx als graue Balken zeichnet.
 * Abhängigkeiten: keine.
 */

/** Eine Zeile: Länge in Prozent der Breite, Abstand der Wortlücken in Pixeln, Absatzende. */
export interface Seitenzeile {
  readonly laenge: number;
  readonly wort: number;
  readonly absatzende: boolean;
}

/** Wie die Seite aussieht: Zeilen über und unter dem Brett, Schäden. */
export interface Seitenmuster {
  readonly oben: readonly Seitenzeile[];
  readonly unten: readonly Seitenzeile[];
  /** Verblichener Teil: Zeilen dort nur blass. */
  readonly verblichen: "oben" | "unten";
  /** Mitte des Wasserrands in Prozent von Breite und Höhe der Seite. */
  readonly wasser: { readonly x: number; readonly y: number };
}

/** Genug Zeilen, um auch die große Seite zu füllen; was nicht passt, schneidet die Seite ab. */
const ZEILEN_OBEN = 8;
const ZEILEN_UNTEN = 10;
const KURZ = 30;
const LANG = 100;
const WORT_MIN = 14;
const WORT_SPANNE = 12;
/** Etwa jede fünfte Zeile beendet einen Absatz (kurze Zeile, danach Luft). */
const ABSATZ_ANTEIL = 0.2;
const SAMEN_FAKTOR = 2654435761;
const VOLL = 4294967296;

/** Kleiner fester Zufall (mulberry32): gleiche Seite, gleiche Folge. */
function zufall(samen: number): () => number {
  let stand = samen >>> 0;
  return () => {
    stand = (stand + 0x6d2b79f5) >>> 0;
    let t = stand;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / VOLL;
  };
}

function zeilen(anzahl: number, wurf: () => number): Seitenzeile[] {
  return Array.from({ length: anzahl }, () => {
    const absatzende = wurf() < ABSATZ_ANTEIL;
    const laenge = absatzende
      ? Math.round(KURZ + wurf() * (LANG / 2 - KURZ))
      : Math.round(LANG - wurf() * (LANG - KURZ) * 0.3);
    return { laenge, wort: Math.round(WORT_MIN + wurf() * WORT_SPANNE), absatzende };
  });
}

/**
 * Die Seitennummer aus der Marke. Beispiel: „fund.seite07“ → 7. Sonderfall: ohne Ziffern 0.
 */
export function seitennummer(kennung: string): number {
  const ziffern = /(\d+)$/.exec(kennung);
  return ziffern?.[1] ? Number(ziffern[1]) : 0;
}

/**
 * Das Muster einer Seite. Beispiel: seitenmuster(7) liefert immer dieselben Zeilen, seitenmuster(1)
 * andere. Ausgabe: Zeilen oben und unten, verblichener Teil, Wasserrand.
 */
export function seitenmuster(nummer: number): Seitenmuster {
  const wurf = zufall(Math.imul(nummer + 1, SAMEN_FAKTOR % VOLL));
  const oben = zeilen(ZEILEN_OBEN, wurf);
  const unten = zeilen(ZEILEN_UNTEN, wurf);
  const verblichen = wurf() < 0.5 ? "oben" : "unten";
  const wasser = { x: Math.round(15 + wurf() * 70), y: Math.round(10 + wurf() * 80) };
  return { oben, unten, verblichen, wasser };
}
