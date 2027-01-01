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
import { decksUeber, feldAufDeck, type Brueckenflaeche } from "./bruecke";
import { VORGABEBILDER } from "./fahrzeugbogen";
import { fusskoerper, type Rechteck } from "./fahrzeuggrundriss";
import { fusskachel } from "./heldkoerper";
import { lageVon, type Belegt, type Fahrzeug, type Sicht } from "./verkehr";
import { geglaettet } from "./verkehrsbogen";
import { gegenspur, liesRouten, type Route } from "./verkehrsroute";
import { unbeachtet } from "./verkehrsruecksicht";

/** Namensanfang der Begleiter (gefolgeschicht.ts): Sie zählen wie der Held immer. */
const GEFOLGE = "gefolge:";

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
 * Ausgabe: Abfrage je Feld; mit Fahrzeug ohne die, die es außer Sicht übergeht (`sicht`,
 * verkehrsruecksicht.ts), nie ohne Held und Begleiter.
 */
export function verkehrsbelegung(
  szene: Phaser.Scene,
  held: Feld,
  kachel: number,
  belebung: Belegt | null,
  eingestiegen: boolean,
  sicht: Sicht,
  decks: readonly Brueckenflaeche[],
): Belegt {
  const heldfeld = `${Math.round(held.x)},${Math.round(held.y)}`;
  const immer = new Set(eingestiegen ? [] : [heldfeld]);
  const felder = new Set<string>();
  for (const kind of szene.children.list) {
    // Begleiter (`gefolge:juno`) sind einfache Sprites, keine Arcade-Figuren; der Geist zählt nicht.
    if (!(kind instanceof Phaser.GameObjects.Sprite) || !kind.name || !kind.visible) continue;
    if (kind.alpha <= 0 || kind.name.startsWith("begleiter:")) continue;
    const f = fusskachel(kind, kachel);
    (kind.name.startsWith(GEFOLGE) ? immer : felder).add(`${f.x},${f.y}`);
  }
  return (x, y, f) => {
    const feld = `${x},${y}`;
    if (eingestiegen && feld === heldfeld) return false; // die Belebung meldet ihn dort noch
    // Wer auf der Brücke steht, zählt für Fahrzeuge darunter nicht (bruecke.ts).
    if (f && feldAufDeck(x, y, decksUeber(lageVon(f).winkel, decks), kachel)) return false;
    if (immer.has(feld)) return true;
    if (!felder.has(feld) && belebung?.(x, y) !== true) return false;
    return !f || !unbeachtet(f, { x, y }, sicht);
  };
}

/**
 * Die Felder der sichtbaren Begleiter (`gefolge:…`) in Kacheln, wie das des Helden (die Mitte ist
 * ganzzahlig). Radfahrer halten vor ihnen (statistenradgang.ts, radlage).
 */
export function gefolgefelder(szene: Phaser.Scene, kachel: number): Feld[] {
  return szene.children.list.flatMap((kind) =>
    kind instanceof Phaser.GameObjects.Sprite && kind.name.startsWith(GEFOLGE) && kind.visible
      ? [{ x: kind.x / kachel - 1 / 2, y: kind.y / kachel - 1 / 2 }]
      : [],
  );
}

/**
 * Fußstreifen aller benannten, sichtbaren Figuren der Szene (auch Begleiter `gefolge:…`, ohne den
 * Geist), wie in `verkehrsbelegung`: Kein Fahrzeug fährt mit seinem Grundriss in sie hinein
 * (fahrzeugkoerper.ts, Befund des Autors 21.12.2026: Juno stand im fahrenden Bus). Der Held zählt
 * mit seinem Körper selbst (fahrzeugkoerper.ts, heldkoerper). Ausgabe: je Fahrzeug die Körper, auf
 * die es achten muss, ohne die, die es außer Sicht übergeht (Begleiter zählen immer).
 */
export function koerperFuer(
  szene: Phaser.Scene,
  kachel: number,
  sicht: Sicht,
): (f: Fahrzeug) => Rechteck[] {
  const alle: { readonly koerper: Rechteck; readonly feld: Feld; readonly immer: boolean }[] = [];
  for (const kind of szene.children.list) {
    if (!(kind instanceof Phaser.GameObjects.Sprite) || !kind.name || !kind.visible) continue;
    if (kind.alpha <= 0 || kind.name.startsWith("begleiter:")) continue;
    const immer = kind.name.startsWith(GEFOLGE);
    alle.push({ koerper: fusskoerper(kind), feld: fusskachel(kind, kachel), immer });
  }
  return (f) => alle.filter((a) => a.immer || !unbeachtet(f, a.feld, sicht)).map((a) => a.koerper);
}
