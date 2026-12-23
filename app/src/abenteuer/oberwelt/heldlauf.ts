/**
 * Laufbewegung des Helden in der Szene: Tippschritt bis zur Mitte der Nachbarkachel und die
 * Laufhilfe, die ihn quer zur Richtung zur Kachelmitte rückt.
 *
 * Rolle im Gesamtbild: ausgelagert aus szene.ts (Größengrenze, 20.11.2026, geführte Wege); die
 * Regeln selbst stehen in tippschritt.ts und laufhilfe.ts.
 * Seit dem 26.11.2026 auch die Bewegung in acht Richtungen (bewegeHeld, schraeglauf.ts), seit dem
 * 30.11.2026 der Halt vor Lagen ohne Körpertiefe (koerpertiefe.ts; die Physik kennt nur den
 * Fußstreifen).
 * Abhängigkeiten: phaser, achtrichtung.ts, koerpertiefe.ts, tippschritt.ts, laufhilfe.ts,
 * schraeglauf.ts.
 */
import type Phaser from "phaser";
import { geschwindigkeit, istSchraege, type Achtrichtung } from "./achtrichtung";
import { tiefeReicht } from "./koerpertiefe";
import { KOERPER_MITTE } from "./heldkoerper";
import { koerperFrei, querziel } from "./laufhilfe";
import { schraegschritt } from "./schraeglauf";
import type { Punktabfrage } from "./standlage";
import { zielErreicht, type Tippschritt } from "./tippschritt";

type Richtung = Tippschritt["richtung"];

/** Höchstens so viele Kachelpixel je Bild rückt die Laufhilfe den Helden zur Kachelmitte. */
const MITTENSCHRITT = 1;

/**
 * Richtung des laufenden Tippschritts; am Ziel (oder an einer Wand) endet er genau dort. Ausgabe:
 * Richtung (null: steht) und der Tippschritt, der weiterläuft (null: beendet).
 */
export function tippRichtung(
  held: Phaser.Physics.Arcade.Sprite,
  tipp: Tippschritt | null,
): { richtung: Richtung | null; tipp: Tippschritt | null } {
  if (!tipp) return { richtung: null, tipp: null };
  const koerper = held.body as Phaser.Physics.Arcade.Body;
  const seite = { oben: "up", unten: "down", links: "left", rechts: "right" } as const;
  const steht = koerper.blocked[seite[tipp.richtung]];
  if (!zielErreicht(tipp, held) && !steht) return { richtung: tipp.richtung, tipp };
  if (!steht) held.setPosition(tipp.ziel.x, tipp.ziel.y);
  return { richtung: null, tipp: null };
}

/**
 * Laufhilfe: Beim Gehen rückt der Held quer zur Richtung sanft zur Mitte seiner Kachel, damit er
 * an Ecken von Möbeln und Wänden nicht hängen bleibt (auf dem Handy trifft man selten genau);
 * vor einer schmalen Lücke neben der Mitte bis zu 4 Pixel daneben (laufhilfe.ts, Editor 1.6).
 * Mit `punkt` (Standpunkt, standlage.ts) ist die Mitte der Standpunkt der Kachel: auf Stegen
 * zwischen den Geländern statt mit dem Fuß im vorderen Geländer (Befund Eisenbrücke, 3.12.2026).
 */
export function rueckeZurMitte(
  held: Phaser.Physics.Arcade.Sprite,
  richtung: Richtung,
  kachel: number,
  zellfrei: (x: number, y: number) => boolean,
  punkt?: Punktabfrage,
): void {
  const quer = richtung === "oben" || richtung === "unten" ? "x" : "y";
  const koerper = (held.body as Phaser.Physics.Arcade.Body).center;
  const abstand = querziel(koerper, richtung, kachel, zellfrei, punkt) - koerper[quer];
  const schritt = Math.sign(abstand) * Math.min(Math.abs(abstand), MITTENSCHRITT);
  rueckeFrei(held, koerper, quer, schritt, zellfrei);
}

/**
 * Rückt den Helden auf einer Achse um `schritt` Pixel, aber nur, wenn sein Fußstreifen danach ganz
 * frei steht (koerperFrei, laufhilfe.ts): Die Lage wird an der Physik vorbei gesetzt, und in einer
 * Sperre trennt sie ihn nicht mehr heraus (Befund des Autors, 4.12.2026: durch den Zaun gelaufen).
 */
function rueckeFrei(
  held: Phaser.Physics.Arcade.Sprite,
  koerper: { readonly x: number; readonly y: number },
  achse: "x" | "y",
  schritt: number,
  zellfrei: (x: number, y: number) => boolean,
): void {
  if (schritt === 0) return;
  const ziel = { x: koerper.x, y: koerper.y, [achse]: koerper[achse] + schritt };
  if (koerperFrei(ziel, zellfrei)) held[achse] += schritt;
}

const MS_JE_SEKUNDE = 1000;

/**
 * Setzt die Geschwindigkeit des Helden für ein Bild in einer der acht Richtungen.
 * Geradeaus mit Laufhilfe (rueckeZurMitte); schräg normiert, an Wänden rutschend und in Durchlässe
 * von Körperbreite einrastend (schraeglauf.ts). Eingaben: Held, Richtung, Tempo in Kartenpixeln je
 * Sekunde, Dauer des Bildes in Millisekunden, Kachelgröße, Abfrage „Zelle frei?“ (4 Pixel),
 * optional der Standpunkt der Kacheln (standlage.ts) als Ziel der Laufhilfe.
 * Beispiel: rechtsOben bei 56 im Freien → (39,6; −39,6); an einer Wand oben → (56, 0).
 */
export function bewegeHeld(
  held: Phaser.Physics.Arcade.Sprite,
  richtung: Achtrichtung,
  tempo: number,
  delta: number,
  kachel: number,
  zellfrei: (x: number, y: number) => boolean,
  punkt?: Punktabfrage,
): void {
  const koerper = held.body as Phaser.Physics.Arcade.Body;
  if (!istSchraege(richtung)) {
    rueckeZurMitte(held, richtung, kachel, zellfrei, punkt);
    const v = geschwindigkeit(richtung, tempo);
    koerper.setVelocity(v.x, v.y);
  } else {
    const weg = (tempo * delta) / MS_JE_SEKUNDE;
    const schritt = schraegschritt(koerper.center, richtung, tempo, weg, zellfrei);
    if (schritt.einrasten) {
      const { achse, wert } = schritt.einrasten;
      rueckeFrei(held, koerper.center, achse, wert - koerper.center[achse], zellfrei);
    }
    if (schritt.rutscht) rueckeZurMitte(held, schritt.rutscht, kachel, zellfrei, punkt);
    koerper.setVelocity(schritt.vx, schritt.vy);
  }
  halteVorEngstelle(held, koerper, delta, zellfrei);
}

/** Letzte Lage mit Körpertiefe, je Held. */
const letzteGuteLage = new WeakMap<object, { readonly x: number; readonly y: number }>();
/** Weiter trägt ihn auch das längste Bild (200 ms, auf dem Rad) nicht (Pixel): sonst versetzt. */
const SCHRITT_HOECHSTENS = 32;

/**
 * Holt den Helden an den Rand einer Engstelle zurück, in die ihn ein zu großer Schritt trug.
 *
 * Warum: halteVorEngstelle rechnet mit der Dauer des letzten Bildes, die Physik bewegt ihn aber mit
 * der des nächsten. Auf einem langsamen Gerät war der Schritt größer, und danach durfte er im Spalt
 * überallhin (Befund von S3, 23.12.2026: Angelladen hinter dem Kühlschrank, Plattenladen hinter den
 * Regalen). Ausgabe: nichts; der Held steht auf der letzten Lage mit Körpertiefe zwischen seiner
 * letzten guten Lage und der jetzigen.
 * Sonderfall: Liegt die gute Lage weiter weg als ein Schritt (Versetzen, neue Karte), bleibt er.
 */
function holeAusEngstelle(
  held: Phaser.Physics.Arcade.Sprite,
  frei: (x: number, y: number) => boolean,
): void {
  const gut = letzteGuteLage.get(held);
  if (!gut || tiefeReicht(frei, held.x, held.y)) return;
  const [dx, dy] = [held.x - gut.x, held.y - gut.y];
  const weite = Math.hypot(dx, dy);
  if (weite > SCHRITT_HOECHSTENS) return;
  let rand = gut;
  for (let weg = 1; weg < weite; weg++) {
    const lage = { x: gut.x + (dx * weg) / weite, y: gut.y + (dy * weg) / weite };
    const mitte = { x: lage.x, y: lage.y + KOERPER_MITTE };
    if (!koerperFrei(mitte, frei) || !tiefeReicht(frei, lage.x, lage.y)) break;
    rand = lage;
  }
  held.x = rand.x;
  held.y = rand.y;
}

/**
 * Hält den Helden an, bevor er eine Lage ohne Körpertiefe betritt (koerpertiefe.ts): Die Physik
 * kennt nur den flachen Fußstreifen, der durch Ritzen zwischen zwei Bildern passte. Geht es schräg
 * nicht weiter, bleibt die Achse, auf der die Tiefe reicht (Rutschen an der Engstelle).
 * Trug ihn ein langes Bild trotzdem hinein, kommt er zuerst an den Rand zurück (holeAusEngstelle).
 * Sonderfall: Steht er sonst ohne Tiefe (Ankunft, Versetzen), darf er überallhin hinaus.
 * Beispiel: Ritze zwischen Seilrad und Gondel (Bergstation) → Geschwindigkeit nach rechts 0.
 */
function halteVorEngstelle(
  held: Phaser.Physics.Arcade.Sprite,
  koerper: Phaser.Physics.Arcade.Body,
  delta: number,
  frei: (x: number, y: number) => boolean,
): void {
  holeAusEngstelle(held, frei);
  const { x, y } = held;
  if (!tiefeReicht(frei, x, y)) return;
  letzteGuteLage.set(held, { x, y });
  const dt = delta / MS_JE_SEKUNDE;
  const { x: vx, y: vy } = koerper.velocity;
  if (tiefeReicht(frei, x + vx * dt, y + vy * dt)) return;
  if (vx !== 0 && tiefeReicht(frei, x + vx * dt, y)) koerper.setVelocity(vx, 0);
  else if (vy !== 0 && tiefeReicht(frei, x, y + vy * dt)) koerper.setVelocity(0, vy);
  else koerper.setVelocity(0, 0);
}
