/**
 * Versetzen aus dem Dialog (`#stelle`, gefuehrterweg.ts): stehend, liegend im Bett oder sitzend.
 * Sitzen kam mit der strengen Prüfung von Akt 4 (Spieltest S5, 9.12.2026): {rivale} und Ward
 * spielen in der Hütte siebzig Züge im Stehen, Ambrose „sitzt zum vierten Mal“ auf der
 * Gehsteigkante, Lily am Tisch, Gideon am Bett. `#stelle:lily>6,4>sitzt:links` setzt eine Figur auf
 * das Sitzmöbel des Felds (sitzplatz.ts, wie die Sitzenden der Szene, figurenaufstellung.ts), ohne
 * Möbel am Boden (BODENSITZ, Schneidersitz aus der Bodenreihe, wenn der Bogen sie hat).
 * Der Held sitzt oder liegt ohne Körper (sonst schöbe ihn das Möbel hinaus) und ohne Laufbild
 * (szene.ts fragt den Merker); der nächste Weg oder das Dialogende stellt ihn wieder auf, auf ein
 * freies Nachbarfeld. Figuren stehen beim nächsten Weg auf (stelleAufKachel, figurbilder.ts).
 * Abhängigkeiten: Phaser, fuehrungsschicht.ts (Zugang, figurNamens), begleiterweg.ts,
 * figurbilder.ts, figurensitz.ts, liegen.ts, sitzplatz.ts, standlage.ts, stehtiefe.ts.
 */
import Phaser from "phaser";
import { rueckeAusloeser } from "./auftrittsziele";
import { gibBegleiterFrei, stelleBegleiter } from "./begleiterweg";
import { stelleAufKachel } from "./figurbilder";
import { pruefeRuecken } from "./figurkoerper";
import { setzeSitzend } from "./figurensitz";
import { figurNamens, type Fuehrungszugang } from "./fuehrungsschicht";
import { endfelder, type Stellauftrag } from "./gefuehrterweg";
import { fusskachel } from "./heldkoerper";
import { legeHin, MITTE } from "./liegen";
import { BODENSITZ, sitzlageAuf } from "./sitzplatz";
import { LIEGT } from "./sitzrichtung";
import { punktAuf, stelleAuf } from "./standlage";
import { stellfeld } from "./feldfrei";
import { tiefeIn } from "./stehtiefe";
import { nimmDeckeWeg } from "./vordergrund";
import { SITZT } from "./zuwendungsschicht";

/** Sitzt oder liegt der Held (`#stelle`)? Dann zeigt szene.ts kein Laufbild und lässt die Tiefe. */
export function heldRuht(held: Phaser.GameObjects.Sprite): boolean {
  return held.getData(LIEGT) === true || held.getData(SITZT) === true;
}

/** Der Held steht auf: Standbild, Ursprung auf den Füßen, Körper wieder an. */
export function aufstehen(z: Fuehrungszugang): void {
  nimmDeckeWeg(z.held);
  z.held.setData(LIEGT, false).setRotation(0);
  stelleAufKachel(z.held, z.kachel); // nimmt auch das Sitzen weg (figurensitz.ts)
  z.blicke("unten");
  if (z.held.body instanceof Phaser.Physics.Arcade.Body) z.held.body.enable = true;
}

/**
 * Setzt eine Figur auf das Feld, sitzend mit Blick `richtung`: auf dem Sitzmöbel (Lage, Tiefe und
 * Vordergrund wie in der Szene), ohne Möbel am Boden. Beispiel: `#stelle:held>10,4>sitzt:oben` →
 * der Held sitzt am Turniertisch, Blick zum Brett.
 */
function setzeHin(
  z: Fuehrungszugang,
  figur: Phaser.Physics.Arcade.Sprite,
  feld: { readonly x: number; readonly y: number },
  richtung: NonNullable<Stellauftrag["sitzt"]>,
): void {
  figur.setPosition((feld.x + MITTE) * z.kachel, (feld.y + MITTE) * z.kachel);
  nimmDeckeWeg(figur.setRotation(0));
  stelleAufKachel(figur, z.kachel);
  const lage = sitzlageAuf(z.sitze ?? [], feld, z.kachel, richtung) ?? BODENSITZ;
  setzeSitzend(figur, richtung, lage);
  figur.setDepth(lage.amBoden ? tiefeIn(z, figur) : lage.tiefe);
  // Figuren behalten ihren Körper (man geht nicht durch sie); der Held sitzt ohne.
  if (figur === z.held && figur.body instanceof Phaser.Physics.Arcade.Body)
    figur.body.enable = false;
}

/**
 * Versetzt eine Figur sofort (`#stelle`): stehend auf den Standpunkt eines freien Felds (Steg,
 * feldfrei.ts), liegend auf die Mitte (Bett; legeHin: Liegebild oder gekippt), sitzend auf den
 * Sitz (setzeHin). Ein liegender Held hat keinen Körper, damit ihn das Bett nicht hinausschiebt;
 * der nächste Weg stellt ihn wieder auf. Begleiter (Juno, Mama, Ambrose) über begleiterweg.ts.
 * Der Auslöser einer Figur rückt mit (Befund des Autors, 19.12.2026, Clubraum Maple Falls: Juno
 * stand nach der Partie gegen Sam wieder beim Coach, wo das Gespräch sie hingeführt hatte, ihr
 * Auslöser aber auf ihrem Platz der Szene; ansprechen ging nur am leeren Feld). Gilt auch für
 * gemerkte Lagen nach dem Neuaufbau der Karte (figurlagenschicht.ts).
 */
export function stelle(z: Fuehrungszugang, auftrag: Stellauftrag): void {
  const figur = figurNamens(z, auftrag.wer);
  if (!figur) return void stelleBegleiter(z, auftrag);
  // Sitz- und Liegebilder liegen im Gehbogen: erst vom Rad (heldbild.ts).
  if (figur === z.held && (auftrag.sitzt || auftrag.liegt)) z.zuFuss?.();
  if (figur !== z.held) rueckeAusloeser(z, auftrag.wer, auftrag.feld);
  if (auftrag.sitzt) return setzeHin(z, figur, auftrag.feld, auftrag.sitzt);
  if (figur === z.held && heldRuht(figur)) aufstehen(z);
  const stand = { feld: auftrag.feld, frei: z.weg ?? z.frei };
  const ort = auftrag.liegt
    ? { x: (auftrag.feld.x + MITTE) * z.kachel, y: (auftrag.feld.y + MITTE) * z.kachel }
    : punktAuf(stand.frei, stellfeld(z.szene, z.held, z.kachel, figur, stand), z.kachel);
  figur.setPosition(ort.x, ort.y);
  if (auftrag.liegt) legeHin(z, figur, auftrag.feld);
  else nimmDeckeWeg(figur.setDepth(tiefeIn(z, figur)));
  if (figur.body instanceof Phaser.Physics.Arcade.Body) figur.body.enable = !auftrag.liegt;
  pruefeRuecken(figur, z.frei, z.kachel); // Fußstreifen oder Kachel (figurkoerper.ts)
  // Stehend kann stellfeld auf ein freies Nachbarfeld ausweichen: dort steht der Auslöser.
  if (figur !== z.held && !auftrag.liegt)
    rueckeAusloeser(z, auftrag.wer, fusskachel(figur, z.kachel));
}

/**
 * Am Ende des Dialogs: Liegt oder sitzt der Held noch (`#stelle`), steht er auf einem freien
 * Nachbarfeld auf, mit Körper; gehaltene Begleiter folgen wieder (begleiterweg.ts).
 */
export function stehAuf(z: Fuehrungszugang): void {
  gibBegleiterFrei(z);
  if (!heldRuht(z.held)) return;
  const hier = fusskachel(z.held, z.kachel);
  const neben = endfelder(hier, true, z.weg ?? z.frei)[0] ?? hier;
  stelleAuf(z.held, z.weg ?? z.frei, neben, z.kachel);
  aufstehen(z);
}
