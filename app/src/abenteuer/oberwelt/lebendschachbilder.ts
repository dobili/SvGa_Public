/**
 * Bilder fürs Lebendschach (Befund 14 des Autors, 14.12.2026; Bögen von S3): Jede Brettfigur hat ihr
 * eigenes Kind in Weste und Papphaube (figuren32/lebendschach-<weiss|schwarz>-<rolle>.png, Bauern
 * reihum a, b, c), der Held trägt als schwarzer König eine Überlagerung mit Weste und Krone
 * (figuren32/lebendschach-<held|heldin>-schwarz.png, gleicher Rahmenaufbau wie sein Bogen).
 *
 * Rolle im Gesamtbild: lädt die Bögen in die laufende Szene, bevor useLebendschach.tsx den Ablauf
 * baut; fehlt ein Bogen (älteres Paket), tragen die Kinder-Statisten der Karte die Figur
 * (lebendschachschicht.ts), und der Held bleibt ohne Überlagerung.
 * Abhängigkeiten: Phaser, figurbogen.ts, figurbilder.ts, regeln/lebendschach.ts.
 * Beispiel: weiße Dame → Schlüssel „lebendschach:lebendschach-weiss-dame“; dritter weißer Bauer →
 * „…-weiss-bauer-c“, vierter wieder „…-bauer-a“.
 */
import type Phaser from "phaser";
import type { Role } from "chessops";
import type { Heldfigur } from "../schnittstelle/spielstand";
import type { Steinfigur } from "../regeln/lebendschach";
import { ladeFigurbogen } from "./figurbilder";
import { figurenbildAdresse } from "./figurbogen";

/** Rollen in den Namen der Bögen. */
const ROLLENNAMEN: Readonly<Record<Role, string>> = {
  king: "koenig",
  queen: "dame",
  rook: "turm",
  bishop: "laeufer",
  knight: "springer",
  pawn: "bauer",
};
/** Bauern reihum. */
const BAUERNBUCHSTABEN = ["a", "b", "c"] as const;
/** Vorsilbe der Texturschlüssel. */
const SCHLUESSEL = "lebendschach:";

/** Was der Ablauf bekommt: Bogen je Figur (oder null: Ersatz) und die Überlagerung des Helden. */
export interface Lebendbilder {
  readonly bogen: ReadonlyMap<number, string>;
  readonly ueberlagerung: string | null;
}

/** Bogenname je Figur (ohne Held). Beispiel siehe Dateikopf. */
export function bogennamen(figuren: readonly Steinfigur[]): Map<number, string> {
  const bauern = { w: 0, b: 0 };
  const namen = new Map<number, string>();
  for (const f of figuren) {
    if (f.held) continue;
    const farbe = f.farbe === "w" ? "weiss" : "schwarz";
    const rolle = ROLLENNAMEN[f.rolle];
    const zusatz =
      f.rolle === "pawn" ? `-${BAUERNBUCHSTABEN[bauern[f.farbe]++ % BAUERNBUCHSTABEN.length]}` : "";
    namen.set(f.id, `lebendschach-${farbe}-${rolle}${zusatz}`);
  }
  return namen;
}

/** Name der Überlagerung des Helden. Beispiel: „heldin-0“, Schwarz → „lebendschach-heldin-schwarz“. */
export function ueberlagerungsname(figur: Heldfigur, farbe: "w" | "b"): string {
  const wer = figur.startsWith("heldin") ? "heldin" : "held";
  return `lebendschach-${wer}-${farbe === "w" ? "weiss" : "schwarz"}`;
}

/** Lädt einen Bogen aus dem Paket in die Szene; Ausgabe: sein Schlüssel oder null ohne Datei. */
async function vormerken(szene: Phaser.Scene, name: string): Promise<string | null> {
  const schluessel = `${SCHLUESSEL}${name}`;
  if (szene.textures.exists(schluessel)) return schluessel;
  const adresse = await figurenbildAdresse(`figuren/${name}.png`).catch(() => null);
  if (!adresse) return null;
  ladeFigurbogen(szene, schluessel, adresse);
  return schluessel;
}

/**
 * Lädt die Bögen aller Figuren (Aufstellung vor dem ersten Zug) und die Überlagerung des Helden.
 * Ausgabe, sobald Phaser sie geladen hat; ohne Paketbilder leere Angaben (Ersatz).
 */
export async function ladeLebendbilder(
  szene: Phaser.Scene,
  figuren: readonly Steinfigur[],
  heldfigur: Heldfigur,
): Promise<Lebendbilder> {
  const namen = bogennamen(figuren);
  const eindeutig = [...new Set(namen.values())];
  const held = figuren.find((f) => f.held);
  const ueber = held ? ueberlagerungsname(heldfigur, held.farbe) : null;
  const [schluessel, ueberlagerung] = await Promise.all([
    Promise.all(eindeutig.map((n) => vormerken(szene, n))),
    ueber ? vormerken(szene, ueber) : Promise.resolve(null),
  ]);
  if (szene.load.list.size > 0)
    await new Promise<void>((fertig) => {
      szene.load.once("complete", () => fertig());
      szene.load.start();
    });
  const jeName = new Map(eindeutig.map((n, i) => [n, schluessel[i] ?? null]));
  const bogen = new Map<number, string>();
  for (const [id, name] of namen) {
    const s = jeName.get(name);
    if (s && szene.textures.exists(s)) bogen.set(id, s);
  }
  const ueberDa = ueberlagerung && szene.textures.exists(ueberlagerung) ? ueberlagerung : null;
  return { bogen, ueberlagerung: ueberDa };
}
