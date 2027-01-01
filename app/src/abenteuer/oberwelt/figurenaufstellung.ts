/**
 * Figuren der Karte aufstellen: feste Sprites mit Kollision auf ihren Kacheln, sitzend oder als
 * Geist, wer weiter unten steht, wird davor gezeichnet.
 *
 * Rolle im Gesamtbild: ausgelagert aus oberwelt/szene.ts (Größengrenze 400 Zeilen, Spieltest
 * „einstieg“: Zielhinweis und Tippschritt kamen dazu). Abhängigkeiten: Phaser, ausloeserebene.ts,
 * figurbilder.ts, figurensitz.ts, geistfigur.ts, stehtiefe.ts, sitzplatz.ts, szenentypen.ts.
 */
import type Phaser from "phaser";
import type { Ausloeser } from "./ausloeserebene";
import { erzeugeLaufanimationen, standbild, stelleAufKachel } from "./figurbilder";
import { rahmenzahl, setzeSitzend, verschiebeFigurbild } from "./figurensitz";
import { haltungAus, standbildrahmen } from "./figurzustand";
import { rueckeAnsKopfende } from "./liegelage";
import { kippwinkel, liegebild, STANDBILD_VORN } from "./sitzrichtung";
import { deckeZu, kopfseiteUnter } from "./vordergrund";
import { zeigeAlsGeist } from "./geistfigur";
import { BLICK } from "./zuwendungsschicht";
import {
  blickDesSitzes,
  BODENSITZ,
  sitzlageAuf,
  type Sitzlage,
  type Sitzmoebel,
} from "./sitzplatz";
import type { Szenendaten } from "./szenentypen";
import type { Tiefenmoebel } from "./heldtiefe";
import { stehtiefe } from "./stehtiefe";
import { kachelpunkt, type Punktabfrage } from "./standlage";

/** Liegend zwei Kacheln tiefer gezeichnet (wie fuehrungsschicht.ts). */
const LIEGETIEFE_KACHELN = 2;
/** Ursprung des Liegebilds in seiner Mitte (wie fuehrungsschicht.ts). */
const MITTE = 0.5;

/**
 * Was die Aufstellung von der Karte braucht: Sitzmöbel (sitzplatz.ts), Bildteile (heldtiefe.ts) und
 * den Standpunkt auf einer Kachel (standlage.ts, Sperrkarte `stand.punkt`; fehlt er, die Mitte).
 */
export interface Aufstellungslagen {
  readonly sitze: readonly Sitzmoebel[];
  readonly tiefen: readonly Tiefenmoebel[];
  readonly punkt?: Punktabfrage;
}

/**
 * Stellt alle Figuren (Auslöser mit typ „figur“) auf und lässt den Helden mit ihnen kollidieren.
 * Eingaben: Szene, Held, Auslöser der Karte, Szenendaten (Bögen, Geister), Kachelgröße und das
 * Bild „Blick nach unten“ im Platzhalterbogen. Beispiel: Mama im Wohnzimmer auf Kachel 16,7.
 * Sonderfall: Figur ohne eigenen Bogen → Platzhalterbild „figur“. Eine stehende Figur mit `blick`
 * (R008, etwa „links“ zur Kundschaft am Tresen) zeigt das Standbild dieser Richtung. Eine
 * Sitzende rückt auf ihr Sitzmöbel aus `lagen.sitze` (sitzplatz.ts, sitzmoebelAus) und liegt in der
 * Tiefe knapp darüber (Spieltest Variante B, F2: Sam saß neben dem Stuhl unter der Lehne). Ein
 * feiner `versatz` (figurversatz.ts, Editor) rückt danach nur das Bild, stehend wie sitzend.
 * `zustand` und `standbild` (Karteneditor 1.9, figurzustand.ts) wählen an dieser Stelle Haltung
 * und Standbild statt der Regel. Stehende bekommen ihre Tiefe nach der Regel des Helden
 * (stehtiefe, `lagen.tiefen` aus heldtiefe.ts, tiefenmoebelAus) und stehen auf dem Standpunkt
 * der Kachel (`lagen.punkt`, standlage.ts): auf einem Steg zwischen den Geländern.
 */
export function stelleFigurenAuf(
  szene: Phaser.Scene,
  held: Phaser.Physics.Arcade.Sprite,
  ausloeser: readonly Ausloeser[],
  daten: Pick<Szenendaten, "figurenbilder" | "geister" | "figurstandbilder">,
  kachel: number,
  platzhalterUnten: number,
  lagen: Aufstellungslagen = { sitze: [], tiefen: [] },
): void {
  const { sitze, tiefen } = lagen;
  const gruppe = szene.physics.add.staticGroup();
  for (const a of ausloeser) {
    if (a.typ !== "figur") continue;
    const eigenes = daten.figurenbilder?.[a.name] !== undefined;
    // Zustand an dieser Stelle (Editor 1.9, figurzustand.ts); ohne ihn die Regel wie bisher.
    // Tagesablauf: Blick wie das Sitzmöbel (Ward im Ohrensessel BlickLinks sah sonst nach unten).
    const sitzblick = a.sitztWieMoebel ? blickDesSitzes(sitze, a, kachel) : null;
    const haltung = haltungAus(a.zustand, sitzblick ?? a.sitzt, a.blick);
    const richtung = haltung.sitzt ?? a.blick ?? a.sitzt ?? "unten";
    const weiteres = standbildrahmen(daten.figurstandbilder?.[a.name], a.standbild, richtung);
    // Stehende auf ihrem Standpunkt (auf einem Steg zwischen den Geländern wie der Held, Befund
    // 3.12.2026); Sitzende und Liegende rücken von der Mitte aus auf ihr Möbel.
    const steht = !haltung.sitzt && !a.liegt && !haltung.liegt;
    const ort = kachelpunkt(steht ? lagen.punkt : undefined, a, kachel);
    const figur = gruppe.create(
      ort.x,
      ort.y,
      eigenes ? `figur:${a.name}` : "figur",
      // Stehende schauen nach `blick` (R008), sonst nach unten; der Platzhalter immer nach unten.
      eigenes ? (weiteres ?? standbild(richtung)) : platzhalterUnten,
    ) as Phaser.Physics.Arcade.Sprite;
    figur.setName(a.name);
    figur.setData(BLICK, richtung); // für das Ansprechen (ansprechschicht.ts)
    // Lauf- und Rennanimation für geführte Wege (fuehrungsschicht.ts, `#gehe`).
    if (eigenes) erzeugeLaufanimationen(szene, `figur:${a.name}`);
    if (eigenes) stelleAufKachel(figur, kachel);
    const sitz = haltung.sitzt ? sitzlageAuf(sitze, a, kachel, haltung.sitzt) : null;
    const gesessen =
      eigenes && haltung.sitzt
        ? setzeSitzend(figur, haltung.sitzt, sitzlageMitZustand(sitz, haltung.amBoden))
        : undefined;
    // Feiner Versatz aus dem Editor (figurversatz.ts): nur das Bild, nach dem Sitzen.
    if (eigenes && a.versatz) verschiebeFigurbild(figur, a.versatz, gesessen);
    if (daten.geister?.has(a.name)) zeigeAlsGeist(szene, figur);
    figur.setDepth(sitz?.tiefe ?? stehtiefe(figur, tiefen, kachel));
    // Liegen (Schlaf im Bett aus dem Tagesablauf oder Zustand der Szene): Liegebild aus dem Bogen,
    // sonst das gekippte Standbild, über dem Bett und unter seiner Decke (vordergrund.ts).
    if (a.liegt || haltung.liegt) legeHin(figur, eigenes, kachel);
  }
  szene.physics.add.collider(held, gruppe);
}

/**
 * Lage einer Sitzenden nach dem Zustand: auf dem Stuhl auch ohne Sitzmöbel (mit Hub, ohne
 * Verschiebung), am Boden auch auf einem Stuhl (Schneidersitz auf dessen Lage), sonst die Regel
 * (Sitzmöbel, ohne es am Boden). Beispiel: (null, false) → Stuhl ohne Möbel; (null, null) → BODENSITZ.
 */
export function sitzlageMitZustand(sitz: Sitzlage | null, amBoden: boolean | null): Sitzlage {
  if (amBoden === true) return { ...(sitz ?? BODENSITZ), amBoden: true };
  if (amBoden === false) return { ...(sitz ?? OHNE_MOEBEL), amBoden: false };
  return sitz ?? BODENSITZ;
}

/** Stuhl ohne Möbel: nicht verschoben, mit Hub (figurensitz.ts). */
const OHNE_MOEBEL: Sitzlage = { dx: 0, dy: 0, tiefe: 0, amBoden: false };

/**
 * Legt eine Figur hin: Liegebild mit dem Kopf auf der Kopfseite des Betts darunter (sonst rechts),
 * wenn der Bogen es hat, sonst gekippt; tiefer gezeichnet, damit sie über dem Bett liegt. Auch für
 * liegende Statisten (belebungsschicht.ts).
 * Warum Kopfseite und Mitte: Oma Ruth lag nachts mit dem Kopf am Fußende ihres Betts (iw5BettLila,
 * „ende: west“) und eine Kachel darüber, weil das Liegebild an den Füßen hing statt an der Mitte
 * der Kachel wie beim `#stelle … >liegt` (Verdeckungsfotos, 23.11.2026).
 */
export function legeHin(figur: Phaser.GameObjects.Sprite, eigenes: boolean, kachel: number): void {
  const kopf = (figur.scene ? kopfseiteUnter(figur.scene, figur.x, figur.y) : null) ?? "rechts";
  const bild = eigenes ? liegebild(rahmenzahl(figur), kopf) : null;
  if (bild !== null) figur.setFrame(bild);
  else figur.setFrame(STANDBILD_VORN).setRotation(kippwinkel(kopf));
  figur.setOrigin(MITTE, MITTE);
  const [x, y] = [figur.x, figur.y];
  rueckeAnsKopfende(figur, x, y, kopf);
  figur.setDepth(figur.y + LIEGETIEFE_KACHELN * kachel);
  // Unter die Decke (vordergrund.ts), wie beim `#stelle … >liegt` (fuehrungsschicht.ts).
  deckeZu(figur, x, y, kopf);
}
