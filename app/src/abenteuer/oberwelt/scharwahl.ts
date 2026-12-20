/**
 * Freie Plätze einer Schar am Boden (Befund des Autors, 29.11.2026: „Kühe außerhalb des Gatters und
 * auf dem Zaun“).
 *
 * Warum: Eine Schar (Kühe, Wildpferde, Hühner, Tauben) steht um das Feld ihres Objekts, jedes Tier
 * um einen festen Versatz verschoben (tiere.ts, scharversatz), große Tiere um zwei Kacheln. Der
 * Versatz kannte die Karte nicht: Auf der Landstraße stand die vierte Kuh auf dem Weidezaun, ein
 * Wildpferd lief seinen verschobenen Weg mitten durch den Zaun, Tauben standen im Schwarz neben der
 * Londoner Straße. Jetzt bekommt jedes weitere Tier den ersten Versatz, auf dem sein Startfeld und
 * sein ganzer Laufweg frei sind und den es vom ersten Tier aus ohne Hindernis erreicht (nicht
 * hinter dem Zaun). Findet sich keiner, bleibt die Schar kleiner.
 * Rolle im Gesamtbild: belebungsschicht.ts stellt die Tiere so auf; der Dauertest
 * tierweg.karten.test.ts rechnet dieselben Plätze für alle Karten nach.
 * Abhängigkeiten: tiere.ts (scharplatz, scharversatz, laufwegfelder), belebung.ts (Typen).
 * Beispiel: Kühe auf (19, 20), Weite 2, Zaun in Spalte 17 → die vierte Kuh steht nicht auf dem Zaun
 * (17, 20), sondern auf dem nächsten freien Versatz, (21, 22).
 */
import { verschobenerWeg } from "./laufweg";
import type { Belebung, Feld } from "./belebung";
import { laufwegfelder, scharplatz } from "./tiere";

/** Ist eine Kachel für ein Tier am Boden frei (sperrkarte.ts, Kachel)? */
export type Freiabfrage = (x: number, y: number) => boolean;

/** Verhalten, bei denen das Tier still steht: Es braucht nur sein Feld (belebungsbewegung.ts, STEHT). */
const STILL = ["sitzen", "schlafen", "stehen", "grasen", "liegen"];

/**
 * Versatzfolge für Ausweichplätze in Kacheln (mal Weite): zuerst die gewohnten der Schar, dann die
 * übrigen Nachbarn im Ring.
 */
const AUSWEICHVERSATZ: readonly Feld[] = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: 0, y: -1 },
  { x: 1, y: -1 },
  { x: -1, y: -1 },
  // Eine schmale Weide (zwei Reihen am Bahndamm) hat nur nebeneinander Platz.
  { x: 2, y: 0 },
  { x: -2, y: 0 },
  { x: 0, y: 2 },
  { x: 0, y: -2 },
];

/** Steht dieses Tier am Boden (nicht im Flug, nicht im Wasser)? Nur dann gilt die Karte. */
function amBoden(v: Pick<Belebung, "verhalten">): boolean {
  return v.verhalten !== "fliegen" && v.verhalten !== "schwimmen";
}

/** Alle Felder, die ein Tier betritt: sein Feld, im Gehen dazu der Weg feld → bis ↔ von. */
export function betreteneFelder(v: Belebung): Feld[] {
  if (STILL.includes(v.verhalten) || v.verhalten === "folgen") return [v.feld];
  return [
    v.feld,
    ...laufwegfelder(v.feld, v.bis),
    ...laufwegfelder(v.bis, v.von),
    ...laufwegfelder(v.von, v.bis),
  ];
}

/**
 * Passt dieser Platz? Das Startfeld ist frei und vom ersten Tier ohne Hindernis erreichbar; `ganz`
 * verlangt dazu den ganzen Laufweg frei. Ein Weg mit Hindernis ist erträglich (das Tier kehrt davor
 * um, tierweg.ts, versperrt), ein Startfeld auf dem Zaun nicht.
 */
function passt(platz: Belebung, erstes: Feld, frei: Freiabfrage, ganz: boolean): boolean {
  const felder = [...(ganz ? betreteneFelder(platz) : []), ...laufwegfelder(erstes, platz.feld)];
  return frei(platz.feld.x, platz.feld.y) && felder.every((f) => frei(f.x, f.y));
}

/**
 * Die Plätze aller `anzahl` Tiere einer Schar. Das erste Tier steht, wo der Autor es hingestellt
 * hat. Jedes weitere nimmt seinen gewohnten Versatz (scharplatz), sonst den ersten aus
 * AUSWEICHVERSATZ, den noch kein Tier der Schar hat: zuerst mit ganz freiem Weg, dann mit freiem
 * Startfeld (passt); ohne freien Platz fällt es weg.
 * Ohne `frei` (Vorschau, Tests) und für Schwimmer und Flieger: wie bisher, jedes Tier am gewohnten
 * Platz (Schwimmer bleiben auf ihrem Weg im Wasser, Flieger sitzen auch auf Dach und Mauer).
 * Beispiel: drei Wildpferde auf (24, 22), Weite 2, Zaun in Reihe 24 → (24, 22), (26, 22) und statt
 * (24, 24) der nächste freie Platz, etwa (22, 22).
 */
export function scharplaetze(
  v: Belebung,
  anzahl: number,
  weite: number,
  frei?: Freiabfrage,
): Belebung[] {
  const gewohnt = Array.from({ length: anzahl }, (_, i) => scharplatz(v, i, weite));
  if (!frei || !amBoden(v)) return gewohnt;
  const plaetze: Belebung[] = gewohnt.slice(0, 1);
  const belegt = new Set([`${v.feld.x},${v.feld.y}`]);
  for (const platz of gewohnt.slice(1)) {
    const kandidaten = [platz, ...AUSWEICHVERSATZ.map((d) => verschoben(v, d, weite))].filter(
      (k) => !belegt.has(`${k.feld.x},${k.feld.y}`),
    );
    const wahl =
      kandidaten.find((k) => passt(k, v.feld, frei, true)) ??
      kandidaten.find((k) => passt(k, v.feld, frei, false));
    if (!wahl) continue;
    belegt.add(`${wahl.feld.x},${wahl.feld.y}`);
    plaetze.push(wahl);
  }
  return plaetze;
}

/** Das Tier um `d` · `weite` Kacheln verschoben, mit seinem ganzen Laufweg. */
function verschoben(v: Belebung, d: Feld, weite: number): Belebung {
  const plus = (f: Feld) => ({ x: f.x + d.x * weite, y: f.y + d.y * weite });
  const weg = v.weg ? { weg: verschobenerWeg(v.weg, d.x * weite, d.y * weite) } : {};
  return { ...v, feld: plus(v.feld), von: plus(v.von), bis: plus(v.bis), ...weg };
}
