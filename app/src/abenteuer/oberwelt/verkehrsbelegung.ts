/**
 * Wer steht wo im Verkehr: Felder, auf die Fahrzeuge Rücksicht nehmen (Held, Figuren, Statisten,
 * Tiere), und die Routen einer Karte mit ihren Gegenspuren. Die Felder unter den Fahrzeugen rechnet
 * verkehr.ts (fahrzeugfelder).
 *
 * Warum eine eigene Datei: Seit dem Befund des Autors vom 19.12.2026 („eine Figur läuft durch einen
 * Pkw“) sperren Fahrzeuge auch die Figuren, nicht nur den Helden. Dafür braucht die Belebung die
 * Fahrzeugfelder (belebungsbewegung.ts, tierweg.ts: Statisten und Tiere warten davor und kehren
 * nach einer Weile um), die Wegfindung von `#gehe` ebenso (szene.ts, fuehrungszugang). Fährt ein
 * Fahrzeug auf eine Figur zu, wartet es (verkehr.ts, wegFrei); so bleibt nichts hängen: Die Figur
 * kehrt um oder geht weiter, und das Fahrzeug fährt an, sobald das Feld frei ist.
 * Rolle im Gesamtbild: Hilfe für verkehrsschicht.ts. Abhängigkeiten: Phaser, heldkoerper.ts,
 * verkehr.ts, verkehrsroute.ts, verkehrsbogen.ts, fahrzeugbogen.ts.
 */
import Phaser from "phaser";
import type { Feld } from "./belebung";
import { VORGABEBILDER } from "./fahrzeugbogen";
import { fusskoerper, type Rechteck } from "./fahrzeuggrundriss";
import { fusskachel } from "./heldkoerper";
import type { Belegt } from "./verkehr";
import { geglaettet } from "./verkehrsbogen";
import { gegenspur, liesRouten, type Route } from "./verkehrsroute";

/**
 * Alle Routen der Karte mit ihren Gegenspuren (Gegenverkehr, `gegen`); Routen ohne `bilder`
 * bekommen die Vorgabebilder ihrer Art (fahrzeugbogen.ts); Ecken mit Halbmesser werden Bögen
 * (verkehrsbogen.ts).
 */
export function routenMitGegenverkehr(karte: object): Route[] {
  return liesRouten(karte)
    .map((r) => (r.bilder.length ? r : { ...r, bilder: VORGABEBILDER[r.art] ?? [] }))
    .flatMap((r) => (r.gegen > 0 ? [r, gegenspur(r)] : [r]))
    .map(geglaettet);
}

/**
 * Belegte Felder für den Verkehr: der Held, alle benannten Figuren (auch Begleiter `gefolge:…`)
 * und was die Belebung meldet (Statisten, Tiere am Boden; tierweg.ts). Eingabe: Szene, Feld des
 * Helden, Belegung der Belebung, ob der Held in einem Fahrzeug sitzt (dann zählt sein Feld nicht).
 * Ausgabe: Abfrage je Feld.
 */
export function verkehrsbelegung(
  szene: Phaser.Scene,
  held: Feld,
  kachel: number,
  belebung: Belegt | null,
  eingestiegen = false,
): Belegt {
  const heldfeld = `${Math.round(held.x)},${Math.round(held.y)}`;
  const felder = new Set(eingestiegen ? [] : [heldfeld]);
  for (const kind of szene.children.list) {
    // Begleiter (`gefolge:juno`) sind einfache Sprites, keine Arcade-Figuren; der Geist zählt nicht.
    if (!(kind instanceof Phaser.GameObjects.Sprite) || !kind.name || !kind.visible) continue;
    if (kind.alpha <= 0 || kind.name.startsWith("begleiter:")) continue;
    const f = fusskachel(kind, kachel);
    felder.add(`${f.x},${f.y}`);
  }
  return (x, y) => {
    const feld = `${x},${y}`;
    if (eingestiegen && feld === heldfeld) return false; // die Belebung meldet ihn dort noch
    return felder.has(feld) || belebung?.(x, y) === true;
  };
}

/**
 * Fußstreifen aller benannten, sichtbaren Figuren der Szene (auch Begleiter `gefolge:…`, ohne den
 * Geist), wie in `verkehrsbelegung`: Kein Fahrzeug fährt mit seinem Grundriss in sie hinein
 * (fahrzeugkoerper.ts, Befund des Autors 21.12.2026: Juno stand im fahrenden Bus). Der Held zählt
 * mit seinem Körper selbst (fahrzeugkoerper.ts, heldkoerper).
 */
export function geschuetzteKoerper(szene: Phaser.Scene): Rechteck[] {
  const aus: Rechteck[] = [];
  for (const kind of szene.children.list) {
    if (!(kind instanceof Phaser.GameObjects.Sprite) || !kind.name || !kind.visible) continue;
    if (kind.alpha <= 0 || kind.name.startsWith("begleiter:")) continue;
    aus.push(fusskoerper(kind));
  }
  return aus;
}
