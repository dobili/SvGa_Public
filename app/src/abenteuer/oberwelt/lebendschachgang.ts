/**
 * Gehen auf dem Rasenbrett (Wunsch des Autors, 28.12.2026: „die Geschwindigkeit reduziert werden,
 * damit man die Felder besser trifft“). Solange eine Aufführung läuft, gilt auf dem Brett:
 * - langsamer (BRETT_TEMPO), ohne Rennen (gangart.ts, `bremse`), auch noch ein Feld neben dem Brett:
 *   Sonst rannte er mit vollem Ausschlag sofort los, wenn er am Rand (h7) knapp zu weit ging.
 * - Lässt der Spieler los, rückt der Held sanft auf die Feldmitte: Man sieht, wo er steht.
 * - Das Feld unter ihm hat einen dünnen hellen Rahmen (lebendschachschicht.ts, zeigeStandfeld).
 * - Betritt er sein Zielfeld, geht er bis zur Mitte und hält an (Feldhalt), bis der Daumen loslässt,
 *   mindestens aber HALT_MS (Fund N139: Wer länger drückte, stand ein Feld weiter). Vorher lief er oft ein Feld zu weit und bekam beim nächsten Zug die Korrektur.
 * Rolle im Gesamtbild: lebendschachlauf.ts legt den Gang an und räumt ihn ab.
 * Abhängigkeiten: Phaser, fuehrungsschicht.ts, gehalteneeingabe.ts, heldfuehrung.ts, heldkoerper.ts, standlage.ts,
 * regeln/lebendschachwarten.ts (aufDemBrett).
 */
import Phaser from "phaser";
import type { Auffuehrung, Kartenfeld } from "../regeln/lebendschach";
import { aufDemBrett } from "../regeln/lebendschachwarten";
import { blickZu } from "./gefuehrterweg";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { Heldfuehrung, type Fuehrungsschritt, type Gefuehrter } from "./heldfuehrung";
import { richtungGedrueckt } from "./gehalteneeingabe";
import { fusskachel } from "./heldkoerper";
import { punktAuf } from "./standlage";

/** Tempo auf dem Brett, Anteil am normalen Gehen. */
export const BRETT_TEMPO = 0.6;
/** So viele Felder neben dem Brett gilt das Tempo noch. */
const BREMSRAND = 1;
/** So schnell rückt er nach dem Loslassen zur Feldmitte (Kartenpixel je Sekunde). */
const EINRAST_TEMPO = 40;
/** So lange hält er auf seinem Zielfeld mindestens an (ms); danach, bis der Spieler loslässt. */
export const HALT_MS = 450;
const MS_JE_SEKUNDE = 1000;

/** Die Bremse der Szene (gangart.ts); szene.ts hat sie als `gangart`. */
export interface Bremse {
  bremse: () => number;
}

/** Ein Schritt von `ist` nach `soll`, höchstens `weite`. Beispiel: (5, 8, 1) → 6. */
export function rueckeZu(ist: number, soll: number, weite: number): number {
  return ist + Math.sign(soll - ist) * Math.min(Math.abs(soll - ist), weite);
}

/** Führung auf die Mitte eines Felds mit Halt danach, bis der Spieler loslässt. */
export class Feldhalt extends Heldfuehrung {
  private rest = HALT_MS;
  private da = false;

  /** Eingaben: Punkt und Feld des Ziels, Blick des letzten Schritts, `los` am Ende des Halts. */
  constructor(
    punkt: { readonly x: number; readonly y: number },
    feld: Kartenfeld,
    blick: Fuehrungsschritt["blick"],
    private readonly los: () => void,
    private readonly gedrueckt: () => boolean = richtungGedrueckt,
  ) {
    super([{ ...punkt, blick }], { ...feld, blick }, () => undefined);
  }

  override schritt(held: Gefuehrter, tempo: number, deltaMs: number): Fuehrungsschritt | null {
    if (!this.da) {
      const schritt = super.schritt(held, tempo, deltaMs);
      this.da = schritt === null;
      return schritt;
    }
    this.rest -= deltaMs;
    if (this.rest <= 0 && !this.gedrueckt()) this.los();
    return null;
  }
}

/** Der Gang des Helden während einer Aufführung. */
export class Brettgang {
  constructor(
    private readonly z: Fuehrungszugang,
    private readonly a: Auffuehrung,
    private readonly gangart: Bremse,
    private readonly zeigeStandfeld: (f: Kartenfeld | null) => void,
  ) {
    gangart.bremse = () => (aufDemBrett(this.a, this.feld(), BREMSRAND) ? BRETT_TEMPO : 1);
    z.szene.events.on(Phaser.Scenes.Events.UPDATE, this.schritt);
  }

  private feld(): Kartenfeld {
    return fusskachel(this.z.held, this.z.kachel);
  }

  /** Je Bild: Rahmen unter dem Helden; steht er, sanft auf die Feldmitte. */
  private readonly schritt = (_zeit: number, delta: number): void => {
    const feld = this.feld();
    const drauf = aufDemBrett(this.a, feld);
    this.zeigeStandfeld(drauf ? feld : null);
    const { held } = this.z;
    const koerper = held.body;
    if (!drauf || !(koerper instanceof Phaser.Physics.Arcade.Body)) return;
    if (koerper.velocity.lengthSq() > 0) return;
    const mitte = punktAuf(this.z.weg ?? this.z.frei, feld, this.z.kachel);
    const weite = (EINRAST_TEMPO * delta) / MS_JE_SEKUNDE;
    const [x, y] = [rueckeZu(held.x, mitte.x, weite), rueckeZu(held.y, mitte.y, weite)];
    if (x !== held.x || y !== held.y) held.setPosition(x, y);
  };

  /** Der Held hat sein Zielfeld betreten: bis zur Mitte und kurz halten. `von`: Feld davor. */
  halte(ziel: Kartenfeld, von: Kartenfeld): void {
    const punkt = punktAuf(this.z.weg ?? this.z.frei, ziel, this.z.kachel);
    const blick = blickZu(von, ziel) ?? "unten";
    this.z.setzeFuehrung(new Feldhalt(punkt, ziel, blick, () => this.z.setzeFuehrung(null)));
  }

  /** Ende der Aufführung: normales Tempo, kein Rahmen. */
  entferne(): void {
    this.gangart.bremse = () => 1;
    this.z.szene.events.off(Phaser.Scenes.Events.UPDATE, this.schritt);
    this.zeigeStandfeld(null);
  }
}
