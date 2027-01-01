/**
 * Statisten mit Fahrrad (Wunsch des Autors, 28.12.2026): Radfahrer fahren oder schieben ihr Rad mit
 * eigenen Bildern, statt daneben herzugehen.
 *
 * Eigenschaft `rad` am Statisten der Szene: „faehrt“ (Tretbilder, zügig) oder „schiebt“ (geht im
 * Gehtempo neben dem Rad). Die Bilder kommen wie beim Helden aus dem Radbogen (radbogen.ts): Spalte 0
 * steht, danach die Fahrbilder; die Reihen „Aufsteigen“ sind bei Statisten das Schieben, als
 * Schleife. Das Rad liegt längs: Von der Seite sperrt es seine ganze Länge, und der Fahrer hält
 * früher vor Helden, Figuren und Fahrzeugen an. Spricht der Held ihn an, hält er, dreht das Rad aber
 * nicht auf der Stelle.
 * Sonderfall: Ohne Radbogen (Paket ohne gekaufte Grafik) geht er wie bisher zu Fuß.
 * Rolle im Gesamtbild: Regeln in statistenradgang.ts; belebung.ts liest die Eigenschaft,
 * belebungsbewegung.ts bewegt, belebungsschicht.ts zeichnet über zeigeStatistRad.
 * Abhängigkeiten: Phaser (Typen), radbild.ts, radbogen.ts, figurbilder.ts, statistenradgang.ts.
 */
import type Phaser from "phaser";
import type { Bewegung } from "./belebungsbewegung";
import { fussUrsprungY } from "./figurbilder";
import { aufname, erzeugeRadanimationen, radschluessel, zeigeAufRad } from "./radbild";
import { radaufbeginn, type Radindex } from "./radbogen";
import { radbildzeit } from "./radfahrt";
import { FAHRTEMPO, type Statistenrad } from "./statistenradgang";

/** Tempo des Helden zu Fuß in Kacheln je Sekunde (szene.ts, TEMPO 56): Maß der Tretbilder. */
const GEHTEMPO = 3.5;
const MITTE = 0.5;

/**
 * Legt die Radanimationen eines Statisten an, wenn sein Radbogen geladen ist. Ausgabe: der Index des
 * Bogens, sonst null (dann geht er zu Fuß).
 */
export function richteStatistRadEin(
  szene: Phaser.Scene,
  bogen: string,
  index: Radindex | undefined,
): Radindex | null {
  if (!index || !szene.textures.exists(radschluessel(bogen))) return null;
  erzeugeRadanimationen(szene, bogen, index);
  return index;
}

/**
 * Zeigt einen Statisten mit Rad: fahrend, schiebend oder stehend. Eingaben: Sprite, Schlüssel seines
 * Gehbogens, Index des Radbogens, was er tut, seine Bewegung, ob er steht, Kachelgröße.
 */
export function zeigeStatistRad(
  sprite: Phaser.GameObjects.Sprite,
  bogen: string,
  rad: { readonly art: Statistenrad; readonly index: Radindex },
  b: Pick<Bewegung, "richtung">,
  steht: boolean,
  kachel: number,
): void {
  const richteAus = (s: Phaser.GameObjects.Sprite) => s.setOrigin(MITTE, fussUrsprungY(s, kachel));
  // Schieben: Läuft die Schleife schon, bleibt sie ungestört. zeigeAufRad hielte sie in jedem Bild an,
  // und er glitte mit dem ersten Bild über die Karte (Befund 6 des Autors, 1.1.2027: Radlerin).
  const schieben = aufname(bogen, b.richtung);
  const laeuft = sprite.anims.isPlaying && sprite.anims.currentAnim?.key === schieben;
  if (rad.art === "schiebt" && !steht && laeuft) return;
  const zeige = {
    richtung: rad.art === "faehrt" && !steht ? b.richtung : null,
    blick: b.richtung,
    zeitmass: radbildzeit(FAHRTEMPO / GEHTEMPO),
  };
  zeigeAufRad(sprite, bogen, rad.index, zeige, richteAus);
  if (rad.art === "faehrt") return;
  // Schieben: Er steht oder geht neben dem Rad (Reihen „Aufsteigen“), nie darauf.
  if (steht) return void sprite.setFrame(radaufbeginn(rad.index, b.richtung));
  sprite.anims.play({ key: schieben, repeat: -1 }, true);
}
