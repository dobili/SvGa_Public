/**
 * Radbögen im Paket (Aufgabe des Autors, 9.12.2026: echte Fahrradbilder für Held, Heldin und Juno).
 *
 * Der Paketbau (skripte/figurrad.mjs) legt je Figur mit Radzuständen einen Bogen
 * `figurenrad/<figur>.png` mit Rahmen 48 × 48 ab und schreibt den Index `figurenrad/index.json`
 * ({ figur: { spalten, fahren, aufsteigen } }). Aufbau: je Richtung (RADRICHTUNGEN) eine Reihe mit
 * dem Standbild auf dem Rad (Spalte 0) und den Fahrbildern ab Spalte 1, danach je Richtung eine
 * Reihe Aufsteigen. Die Reifen stehen auf Zeile 46 wie die Füße der Gehbögen auf ihrer Fußzeile
 * (figurbilder.ts, fusszeile: Höhe − 2), darum stellt dieselbe Regel die Figur auf die Kachel.
 *
 * Rolle im Gesamtbild: useWeltladen.ts fragt hier nach dem Radbogen zum Bogen des Helden und der
 * Begleiter; radbild.ts rechnet mit den Rahmennummern. Ohne Phaser, testbar.
 * Abhängigkeiten: paket/paketlader.ts, figurbogen.ts (Name zur Adresse), achtrichtung.ts.
 */
import { liesPaketJson, paketdateiAlsAdresseOderNull } from "../paket/paketlader";
import type { Achtrichtung } from "./achtrichtung";
import { statistenbild, type Belebung } from "./belebung";
import { bogennameDerAdresse } from "./figurbogen";

/** Rahmen der Radbilder (Breite und Höhe). */
export const RAD_RAHMEN = 48;

/** Angaben eines Radbogens aus dem Index. */
export interface Radindex {
  readonly spalten: number;
  readonly fahren: number;
  readonly aufsteigen: number;
}

/** Ein geladener Radbogen: Adresse und Index. */
export interface Radbild extends Radindex {
  readonly adresse: string;
  /** Name des Bogens, etwa „held-0“ (Lampen am Rad, radlicht.ts). */
  readonly figur: string;
}

/** Radbilder einer Karte: des Helden (oder null) und der Begleiter nach Name. */
export interface Radbilder {
  readonly held: Radbild | null;
  readonly begleiter: Readonly<Record<string, Radbild>>;
}

/** Richtungen in der Ordnung des Bogens (PixelLab east, north, west, south, dann die Schrägen). */
export const RADRICHTUNGEN: readonly Achtrichtung[] = [
  "rechts",
  "oben",
  "links",
  "unten",
  "rechtsOben",
  "linksOben",
  "linksUnten",
  "rechtsUnten",
];

/** Rahmen des Standbilds auf dem Rad. Beispiel: spalten 12, „unten“ → 36. */
export function radstandrahmen(index: Radindex, richtung: Achtrichtung): number {
  return RADRICHTUNGEN.indexOf(richtung) * index.spalten;
}

/** Erster Fahrrahmen einer Richtung. Beispiel: spalten 12, „rechts“ → 1. */
export function radfahrbeginn(index: Radindex, richtung: Achtrichtung): number {
  return radstandrahmen(index, richtung) + 1;
}

/** Erster Aufsteigerahmen einer Richtung. Beispiel: spalten 12, „rechts“ → 96. */
export function radaufbeginn(index: Radindex, richtung: Achtrichtung): number {
  return (RADRICHTUNGEN.length + RADRICHTUNGEN.indexOf(richtung)) * index.spalten;
}

const INDEX = "figurenrad/index.json";
let indexvorrat: Promise<Readonly<Record<string, Radindex>>> | null = null;

/** Der Index der Radbögen, einmal je Sitzung; leer ohne Datei (Paket ohne private Grafik, CI). */
function ladeRadindex(): Promise<Readonly<Record<string, Radindex>>> {
  indexvorrat ??= liesPaketJson<Readonly<Record<string, Radindex>>>(INDEX).catch(() => ({}));
  return indexvorrat;
}

/**
 * Der Radbogen zur Adresse eines PixelLab-Gehbogens, oder null (kein PixelLab-Bogen, keine
 * Radbilder, etwa der junge Ambrose in Erinnerungen). `lies` und `index` sind im Test austauschbar.
 */
export async function radbildZu(
  gehbogen: string | null | undefined,
  lies: (pfad: string) => Promise<string | null> = paketdateiAlsAdresseOderNull,
  index: () => Promise<Readonly<Record<string, Radindex>>> = ladeRadindex,
): Promise<Radbild | null> {
  const name = gehbogen ? bogennameDerAdresse(gehbogen) : null;
  const eintrag = name ? (await index())[name] : undefined;
  if (!name || !eintrag) return null;
  const adresse = await lies(`figurenrad/${name}.png`);
  return adresse ? { ...eintrag, adresse, figur: name } : null;
}

/**
 * Die Radbilder einer Karte: Held und Begleiter. Eingaben: Adresse des Heldenbogens, Begleiter
 * (Kurznamen) und die Bögen der Figuren nach Name (Begleiter stehen darin unter ihrem Kurznamen).
 * Beispiel: Held-0 mit Juno → { held: Radbogen held-0, begleiter: { juno: Radbogen juno } }.
 */
export async function radbilderFuer(
  held: string | null,
  begleiter: readonly string[],
  figurenbilder: Readonly<Record<string, string>>,
): Promise<Radbilder> {
  const paare = await Promise.all(
    begleiter.map(async (name) => [name, await radbildZu(figurenbilder[name])] as const),
  );
  return {
    held: await radbildZu(held),
    begleiter: Object.fromEntries(paare.filter((p): p is readonly [string, Radbild] => !!p[1])),
  };
}

/** Radbögen der Radfahrer: Pfad ihres Gehbogens („figuren/statist.radler.png“) → Radbogen. */
export type Statistenraeder = Readonly<Record<string, Radbild>>;

/**
 * Die Radbögen aller Statisten mit `rad`; wer keinen hat, fehlt und geht zu Fuß. Eingaben: die
 * Belebung der Karte und ihre Bilder (Pfad → Adresse des Gehbogens).
 */
export async function statistenraederFuer(
  eintraege: readonly Belebung[],
  bilder: Readonly<Record<string, string>>,
  bildZu: (gehbogen: string | undefined) => Promise<Radbild | null> = radbildZu,
): Promise<Statistenraeder> {
  const pfade = new Set(eintraege.filter((v) => v.rad).map(statistenbild));
  const paare = await Promise.all(
    [...pfade].map(async (pfad) => [pfad, await bildZu(bilder[pfad])] as const),
  );
  return Object.fromEntries(paare.filter((p): p is readonly [string, Radbild] => p[1] !== null));
}
