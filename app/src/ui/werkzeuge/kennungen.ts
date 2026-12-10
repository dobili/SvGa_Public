/**
 * Kennungsglossar: was die Beschriftungen auf markierten Feldern bedeuten („W1“, „I“, „3x!“).
 *
 * Rolle im Gesamtbild: Befund des Autors (10.12.2026, Kartenerklärung „Sieben Warnsignale“): Das
 * Brett zeigte W1, W2 und W6, die Legende erklärte sie nicht. Einige Werkzeuge schreiben Kennungen
 * auf Felder: die Warnsignale (k4, k7, k12) W1 bis W7, der Bauernkompass (k5-bauern) die Kürzel
 * der Bauernschwächen, die Taktikspürnase (k7-erzwingend) Nummer, Zugart und „!“. Dieses Modul
 * zerlegt eine Beschriftung in ihre Teile und nennt je Teil die Bedeutung, damit jede Seite, die
 * eine Kennung zeigt, sie auch erklärt (Kartenlehre im Spiel, Dauertest kartenzeichen.test.ts).
 * Die Kürzel kommen aus denselben Texten wie die Werkzeuge (bauern.kuerzel.*,
 * erzwingend.kuerzel.drohung); so passt das Glossar auch in der englischen Fassung.
 * Abhängigkeiten: i18n.
 */
import { t, type Textschluessel } from "../../i18n/sprache";

/** Ein Eintrag des Glossars: die Kennung, wie sie am Brett steht, und ihre Bedeutung. */
export interface Kennungseintrag {
  readonly kennung: string;
  readonly text: string;
}

/** Trennzeichen mehrerer Kennungen auf einem Feld („W1·W6“, analyse/k7-warnsignale.ts). */
export const KENNUNGSTRENNER = "·";

/** Regel: Kapitel 4 und 7, die Warnsignale W1 bis W7 (Kurzname je Signal). */
const WARNSIGNALE: Readonly<Record<string, Textschluessel>> = {
  W1: "kennung.w1",
  W2: "kennung.w2",
  W3: "kennung.w3",
  W4: "kennung.w4",
  W5: "kennung.w5",
  W6: "kennung.w6",
  W7: "kennung.w7",
};

/** Regel: Kapitel 5, Bauernschwächen; Schlüssel des Kürzels und seine Bedeutung. */
const BAUERNKUERZEL: readonly (readonly [Textschluessel, Textschluessel])[] = [
  ["bauern.kuerzel.doppel", "kennung.bauer.doppel"],
  ["bauern.kuerzel.rueck", "kennung.bauer.rueck"],
  ["bauern.kuerzel.isolani", "kennung.bauer.isolani"],
  ["bauern.kuerzel.haengend", "kennung.bauer.haengend"],
  ["bauern.kuerzel.basis", "kennung.bauer.basis"],
  ["bauern.kuerzel.ungesund", "kennung.bauer.ungesund"],
];

/** Werkzeuge, die Warnsignale auf Felder schreiben. */
const MIT_WARNSIGNALEN = new Set(["k4-warnsignale", "k7-warnsignale", "k12-erfassen"]);

/** Nummer, Zugart und „!“ eines Kandidaten der Taktikspürnase („3x!“). */
const KANDIDAT = /^(\d+)(.+?)(!?)$/u;

/** Die Teile einer Kandidatenbeschriftung mit Bedeutung; [] für eine fremde Beschriftung. */
function kandidatenteile(kennung: string): Kennungseintrag[] {
  const teile = KANDIDAT.exec(kennung);
  if (!teile) return [];
  const [, , kuerzel, bester] = teile;
  const arten: Readonly<Record<string, Textschluessel>> = {
    "+": "kennung.kandidat.schach",
    x: "kennung.kandidat.schlag",
    [t("erzwingend.kuerzel.drohung")]: "kennung.kandidat.drohung",
  };
  const art = kuerzel ? arten[kuerzel] : undefined;
  if (!art || !kuerzel) return [];
  const liste = [
    { kennung: t("kennung.kandidat.nummerZeichen"), text: t("kennung.kandidat.nummer") },
    { kennung: kuerzel, text: t(art) },
  ];
  if (bester) liste.push({ kennung: "!", text: t("kennung.kandidat.bester") });
  return liste;
}

/** Bedeutung eines einzelnen Teils; [] wenn das Werkzeug ihn nicht kennt. */
function teilbedeutung(werkzeug: string, teil: string): Kennungseintrag[] {
  const signal = WARNSIGNALE[teil];
  if (MIT_WARNSIGNALEN.has(werkzeug) && signal) return [{ kennung: teil, text: t(signal) }];
  if (werkzeug === "k5-bauern") {
    const paar = BAUERNKUERZEL.find(([kuerzel]) => t(kuerzel) === teil);
    return paar ? [{ kennung: teil, text: t(paar[1]) }] : [];
  }
  if (werkzeug === "k7-erzwingend") return kandidatenteile(teil);
  return [];
}

/**
 * Das Glossar zu den Beschriftungen eines Werkzeugs, jede Bedeutung einmal, in der Reihenfolge
 * des ersten Auftretens. Eingaben: Werkzeug, Beschriftungen der Felder (auch „W1·W6“).
 * Ausgabe: Einträge und die Teile, die das Werkzeug nicht kennt (für den Dauertest).
 * Beispiel: kennungsglossar("k7-warnsignale", ["W1·W2·W6", "W1"]) → W1 ungedeckte Figur,
 * W2 gefährliche Linie, W6 Gabelgeometrie; unbekannt [].
 * Sonderfall: Kandidaten der Taktikspürnase („1+“, „3x!“) zerfallen in Nummer, Zugart und „!“.
 */
export function kennungsglossar(
  werkzeug: string,
  beschriftungen: readonly string[],
): { readonly eintraege: readonly Kennungseintrag[]; readonly unbekannt: readonly string[] } {
  const eintraege: Kennungseintrag[] = [];
  const unbekannt: string[] = [];
  for (const teil of beschriftungen.flatMap((b) => b.split(KENNUNGSTRENNER))) {
    const bedeutung = teilbedeutung(werkzeug, teil);
    if (bedeutung.length === 0 && !unbekannt.includes(teil)) unbekannt.push(teil);
    for (const e of bedeutung)
      if (!eintraege.some((v) => v.kennung === e.kennung)) eintraege.push(e);
  }
  return { eintraege, unbekannt };
}
