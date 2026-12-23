/**
 * Bild der Auftritte (regeln/auftritt.ts): eine Figur am Übergang einblenden, wenn sie hereinkommt,
 * und ausblenden, wenn sie durch einen Übergang hinausgeht.
 *
 * Warum: Wer neu auf die Karte kommt, soll sichtbar durch die Tür kommen; wer geht, soll durch die
 * Tür verschwinden und nicht davor stehen bleiben (Befunde des Autors, 26.11.2026: Hale und {rivale}
 * standen nach der Partie vor der Tür des Clubraums und versperrten sie).
 * Rolle im Gesamtbild: Werkzeug für fuehrungsschicht.ts (`#gehe`) und auftrittsschicht.ts (Aufbau);
 * ohne Abhängigkeit von der Führung, damit beide es nutzen können.
 * Abhängigkeiten: Phaser, auftrittsziele.ts, standlage.ts, gefuehrterweg.ts und fuehrungsschicht.ts
 * (nur Typen).
 */
import type Phaser from "phaser";
import type { Feld } from "./gefuehrterweg";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { rueckeAusloeser } from "./auftrittsziele";
import { pruefeRuecken } from "./figurkoerper";
import { punktAuf } from "./standlage";
export { istAusgang, rueckeAusloeser, uebergangsfelder } from "./auftrittsziele";

/** Datenschlüssel am Sprite: „wartet“ (unsichtbar am Übergang) oder „kommt“ (geht herein). */
export const AUFTRITT = "auftritt";
/**
 * Datenschlüssel am Sprite: Das Gespräch hat die Figur ausgeblendet. Baut sich die Karte danach neu
 * auf, zählt sie als fort (auftrittsschicht.ts): {rivale} stand an der Stahlbrücke sonst wieder da
 * und ging noch einmal sichtbar weg (Prüfung Akt 2, 23.12.2026).
 */
export const AUSGEBLENDET = "ausgeblendet";

/** Datenschlüssel am Sprite: Die Figur ist durch einen Übergang hinausgegangen. */
export const GEGANGEN = "gegangen";
/** Dauer des Ein- und Ausblendens am Übergang (ms): kurz, wie ein Schritt durch die Tür. */
export const BLENDE_MS = 300;
/** Feld außerhalb jeder Karte: Dort liegt der Auslöser einer Figur, die nicht da ist. */
const NIRGENDS: Feld = { x: -1, y: -1 };

/** Schaltet den festen Körper einer Figur an oder aus und legt ihn an ihre Stelle (figurkoerper.ts). */
function koerper(z: Fuehrungszugang, figur: Phaser.Physics.Arcade.Sprite, an: boolean): void {
  if (!figur.body) return;
  figur.body.enable = an;
  pruefeRuecken(figur, z.frei, z.kachel);
}

/**
 * Stellt eine Figur unsichtbar auf ein Feld am Übergang, ohne Körper und ohne Auslöser (man kann sie
 * nicht ansprechen und läuft nicht gegen sie). Beispiel: Hale wartet in der Tür des Clubraums.
 */
export function lasseWarten(
  z: Fuehrungszugang,
  figur: Phaser.Physics.Arcade.Sprite,
  feld: Feld,
): void {
  const ort = punktAuf(z.weg ?? z.frei, feld, z.kachel); // Steg: zwischen den Geländern
  figur.setPosition(ort.x, ort.y).setDepth(figur.y);
  figur.setVisible(false).setAlpha(0).setData(AUFTRITT, "wartet");
  koerper(z, figur, false);
  rueckeAusloeser(z, figur.name, NIRGENDS);
}

/**
 * Vor einem `#gehe`: Eine wartende Figur tritt am Übergang hervor (blendet ein, bekommt ihren
 * Körper); eine, die gerade von selbst hereingeht, bricht diesen Weg ab und folgt dem Dialog.
 * Sonst nichts (Geister behalten ihr Schweben).
 */
export function trittHervor(z: Fuehrungszugang, figur: Phaser.Physics.Arcade.Sprite): void {
  const art = figur.getData(AUFTRITT) as string | undefined;
  if (art === undefined) return;
  figur.setData(AUFTRITT, undefined);
  z.szene.tweens.killTweensOf(figur);
  if (art === "wartet") {
    figur.setVisible(true).setAlpha(0);
    z.szene.tweens.add({ targets: figur, alpha: 1, duration: BLENDE_MS });
    koerper(z, figur, true);
  } else {
    figur.setAlpha(1);
  }
}

/**
 * Am Übergang angekommen: Die Figur geht hinaus (blendet aus, ohne Körper, ohne Auslöser) und steht
 * nicht mehr im Weg. Beispiel: „Dann sind sie weg.“ mit `#gehe:victorClub>schule`.
 */
export function gehtHinaus(z: Fuehrungszugang, figur: Phaser.Physics.Arcade.Sprite): Promise<void> {
  koerper(z, figur, false);
  rueckeAusloeser(z, figur.name, NIRGENDS);
  figur.setData(GEGANGEN, true);
  return new Promise((fertig) => {
    z.szene.tweens.add({
      targets: figur,
      alpha: 0,
      duration: BLENDE_MS,
      onComplete: () => {
        figur.setVisible(false);
        fertig();
      },
    });
  });
}
