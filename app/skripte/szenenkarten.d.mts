// Typen zu skripte/szenenkarten.mjs, damit der Komponententest sie ohne any nutzen kann.
import type {
  Ereignis,
  Zeilenereignis,
  Partieereignis,
  Kartenereignis,
  Ansprechereignis,
  Handlungsereignis,
} from "../tests/durchlauf/protokolltypen";

/** Handlung mit der Zeile, nach der sie geschah (null: vor der ersten Zeile der Szene). */
export interface Szenenhandlung extends Handlungsereignis {
  nachZeile: number | null;
}

export interface Szene {
  nr: number;
  zeilen: Zeilenereignis[];
  antworten: Map<number, string>;
  partien: Partieereignis[];
  anreise: Kartenereignis | null;
  anlass: Ansprechereignis | null;
  handlungen: Szenenhandlung[];
}

export const GESPRAECHSPAUSE_MS: number;
export const FOTOS_JE_KARTE: number;
export const DAVOR_SZENEN: number;
export const FOTOBREITE: number;
export const FOTOS_HOECHSTENS: number;
export function figurName(kennung: string, alias?: ReadonlyMap<string, string>): string;
export function sprecherAlias(szene: Szene): Map<string, string>;
export function verkleinereFotos(ordner: string): Promise<number>;
export function liesEreignisse(text: string): Ereignis[];
export function baueSzenen(ereignisse: readonly Ereignis[]): Szene[];
export function waehleFotos(zeilen: readonly Zeilenereignis[]): Zeilenereignis[];
export function auszug(text: string, laenge?: number): string;
export function szeneKurz(s: Szene): string;
export function davorSatz(szenen: readonly Szene[], index: number): string;
export function sprecherName(roh: string): string;
export function sprecherImBild(
  zeile: Zeilenereignis,
  alias?: ReadonlyMap<string, string>,
): "ja" | "nein" | "Erzähler";
export function anwesende(
  zeilen: readonly Zeilenereignis[],
  alias?: ReadonlyMap<string, string>,
): string[];
export function schreibeKarte(
  szene: Szene,
  davor: string,
  fotoPfad: (zeile: Zeilenereignis) => string,
): string;
export function schreibeAlle(protokoll: string, ziel: string, akt?: number): number;
