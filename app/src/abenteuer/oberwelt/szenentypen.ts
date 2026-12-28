/**
 * Typen der Phaser-Szene der Oberwelt: was die Szene meldet (Auslösertreffer, Melder) und was sie
 * zum Aufbau braucht (Szenendaten).
 *
 * Rolle im Gesamtbild: ausgelagert aus oberwelt/szene.ts, damit die Szene unter 400 Zeilen bleibt;
 * szene.ts gibt die Typen weiter, Aufrufer importieren sie wie bisher von dort.
 * Abhängigkeiten: schnittstelle/spielstand.ts, moebel.ts, belebungsschicht.ts, toenung.ts,
 * teilchen.ts (nur Typen).
 */
import type { Standbildindex } from "./figurzustand";
import type { Weltposition } from "../schnittstelle/spielstand";
import type { Belebungsbilder } from "./belebungsbilder";
import type { Heldhaelfte } from "./heldhaelfte";
import type { Moebel } from "./moebel";
import type { Jahreszeit } from "./jahreszeitfarben";
import type { Teilchenart } from "./teilchen";
import type { Szenenauftritt } from "./auftrittsschicht";
import type { Licht } from "./toenung";
import type { Radbilder, Statistenraeder } from "./radbogen";

/** Ein Auslöser, auf dem der Held steht oder den er ansieht: Name und Art aus der Tiled-Datei. */
export interface Ausloesertreffer {
  readonly name: string;
  /**
   * „ausloeser“ (Übergang, Gegenstand, Start), „figur“ (Objekt mit type = figur) oder „statist“
   * (ansprechbarer Statist der Belebung, mit `sagt`).
   */
  readonly typ: "ausloeser" | "figur" | "statist";
  /** Der Held steht selbst darauf (true) oder nur davor (false). */
  readonly darauf: boolean;
  /** Er steht darauf und geht in den Durchgang: Erst dann wechselt ein Übergang die Karte. */
  readonly durch: boolean;
}

/** Was die Szene nach oben meldet. */
export interface Melder {
  /** Der Held steht auf einem Auslöser oder vor einer Figur, oder auf nichts (null). */
  readonly beiAusloeser: (treffer: Ausloesertreffer | null) => void;
  /** Der Held hat eine neue Kachel erreicht (für Anzeige und Oberflächentests), nur bei Änderung. */
  readonly beiKachel?: (x: number, y: number) => void;
  /** Der Held wechselt die Bildhälfte (heldhaelfte.ts): Hinweise an den anderen Rand legen. */
  readonly beiHeldhaelfte?: (haelfte: Heldhaelfte) => void;
}

/** Was die Szene zum Aufbau braucht. */
export interface Szenendaten {
  /** Die Tiled-Karte als Objekt (aus dem Paket gelesen). */
  readonly karte: object;
  /** Adressen der Bilder (Objekt-Adressen aus dem Paket). */
  readonly kachelbild: string;
  readonly heldbild: string;
  /** Spritesheet für alle Figuren ohne eigenes Bild (Platzhalter, 16 × 16). */
  readonly figurbild: string;
  /** Bogen des Helden im Format von LimeZu (figurbilder.ts); ohne gilt heldbild. */
  readonly heldfigur?: string | null;
  /** Bögen der Figuren dieser Karte im Format von LimeZu, nach Objektname. */
  readonly figurenbilder?: Readonly<Record<string, string>>;
  /** Begleiter, die dem Helden folgen (regeln/gefolge.ts); ihr Bogen steht in figurenbilder. */
  readonly begleiter?: readonly string[];
  /** Feld je Begleiter, auf dem er bis eben an seinem Platz stand (gefolgedaten.ts). */
  readonly begleiterStart?: Readonly<Record<string, { readonly x: number; readonly y: number }>>;
  /** Figuren mit geist: true (geistfigur.ts, regeln/geist.ts), nach Objektname. */
  /** Weitere Standbilder je Figur der Karte (Objektname → Index, figurzustand.ts, Editor 1.9). */
  readonly figurstandbilder?: Readonly<Record<string, Standbildindex>>;
  readonly geister?: ReadonlySet<string>;
  /** Möbel und Schmuck der Karte (moebel.ts). */
  readonly moebel?: readonly Moebel[];
  /**
   * Hintergrundbild aus dem Kartenbauer (Boden und Wände der gekauften Grafik); mit ihm werden die
   * Kachelebenen nur noch für die Kollision gebraucht und nicht gezeichnet.
   */
  readonly hintergrund?: string | null;
  readonly kachelsatz: string; // Name des Kachelsatzes in der Tiled-Datei
  readonly start: Weltposition;
  /** Namen der Auslöser, die Übergänge sind: Sie lösen erst beim Gehen in den Durchgang aus. */
  readonly uebergaenge?: readonly string[];
  readonly melder: Melder;
  /** Rennen erlaubt (draußen, auch mit Fahrrad; gangart.ts). */
  readonly rennenErlaubt?: boolean;
  readonly tempofaktor?: number; // Faktor auf dem Rad beim großen Ausschlag (radfahrt.ts)
  /** Radbögen von Held und Begleitern: nur draußen mit Fahrrad (radbogen.ts, heldbild.ts). */
  readonly rad?: Radbilder;
  /** Faktor auf die Größe der Figuren (Innenräume: INNEN_FIGURFAKTOR, weltmassstab.ts; sonst 1). */
  readonly figurfaktor?: number;
  /** Innenraum: Der Lampenschein endet an den Wänden (scheinmaske.ts, toenungsschicht.ts). */
  readonly innen?: boolean;
  /** Bögen der Statisten und Tiere (belebungsschicht.ts), Pfad im Paket → Adresse. */
  readonly belebungsbilder?: Belebungsbilder;
  readonly statistenraeder?: Statistenraeder; // Radbögen der Radfahrer (statistenrad.ts)
  readonly stunde?: number; // Stunde der Spieluhr für die Statisten (`wann`); sonst die Uhr des Geräts
  readonly licht?: Licht; // Tönung der Karte und Schleier (toenung.ts, tageslicht.ts)
  readonly laterne?: boolean; // Der Held trägt eine Laterne (Lichtkreis bei „dunkel“)
  /** Jahreszeit (jahreszeitfarben.ts): Möbel umfärben; „winter“ lässt Schnee fallen, sonst Teilchen (T8). */
  readonly jahreszeit?: Jahreszeit | null;
  readonly teilchen?: Teilchenart | null;
  /** Wer beim Aufbau hereinkommt, hinausgeht oder am Übergang wartet (auftrittsschicht.ts). */
  readonly auftritt?: Szenenauftritt;
}
