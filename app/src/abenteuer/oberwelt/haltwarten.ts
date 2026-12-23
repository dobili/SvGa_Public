/**
 * Warten auf ein Story-Fahrzeug (fahrzeugregie.ts): Bild für Bild mit Frist, und wann es als
 * angekommen gilt.
 *
 * Rolle im Gesamtbild: ausgelagert aus fahrzeugregie.ts; wer im Weg steht, tritt vorher zur Seite
 * (haltweg.ts). Abhängigkeiten: Phaser (Typ), haltweg.ts (Typ), verkehr.ts.
 */
import type Phaser from "phaser";
import type { Halteweg } from "./haltweg";
import type { Fahrzeug, Sicht, Verkehr } from "./verkehr";

/** Länger wartet kein Dialog auf ein Fahrzeug (ms): danach geht es ohne weiter. */
const FRIST_MS = 20_000;
/**
 * So lange (ms) muss ein Fahrzeug ohne Unterbrechung vor jemandem stehen, damit dort sein Halt ist:
 * länger, als jemand zum Zur-Seite-Treten braucht.
 */
const VOR_JEMANDEM_MS = 2500;

/** Was die Regie von der Szene braucht (szene.ts). */
export interface Fahrzeugbuehne {
  readonly verkehr: {
    readonly bereit: boolean;
    ankunft(route: string, amHalt?: boolean): Fahrzeug | null;
    abfahrt(route: string): Fahrzeug | null;
    fahrzeuge(): readonly Fahrzeug[];
    /** Stünde eine Figur auf dem Feld im Fahrzeug (verkehrsschicht.ts)? */
    imFahrzeug?(f: Fahrzeug, x: number, y: number): boolean;
    /** Der Weg des Fahrzeugs bis zu seinem Halt (haltweg.ts). */
    halteweg?(f: Fahrzeug): Halteweg;
    /** Steht das Fahrzeug vor jemandem (Held, Figur, Begleiter, Tier), nicht vor einem anderen Wagen? */
    stehtVorJemandem?(f: Fahrzeug): boolean;
    /** Zustand und Kameraausschnitt für Vorbeifahrten (vorbeifahrt.ts). */
    readonly verkehr?: Verkehr;
    sicht?(): Sicht;
  } | null;
  readonly events: Phaser.Events.EventEmitter;
}

/** Wartet Bild für Bild, bis `fertig` gilt; Ausgabe false nach der Frist (ms). */
export function warte(
  buehne: Fahrzeugbuehne,
  fertig: () => boolean,
  frist = FRIST_MS,
): Promise<boolean> {
  if (fertig()) return Promise.resolve(true);
  return new Promise((loese) => {
    const beginn = Date.now();
    const pruefe = () => {
      const zeitUm = Date.now() - beginn > frist;
      if (!fertig() && !zeitUm) return;
      buehne.events.off("update", pruefe);
      loese(!zeitUm);
    };
    buehne.events.on("update", pruefe);
  });
}

/**
 * Prüfung je Bild: Steht das Fahrzeug an seinem Halt? Auch davor, wenn es dort VOR_JEMANDEM_MS vor
 * jemandem steht, der nicht zur Seite tritt: Der Dialog wartet auf das Fahrzeug und das Fahrzeug auf
 * den Dialog. Dann ist dort sein Halt, sonst rollte es nach dem Einsteigen nach. Es zählt der Grund,
 * keine Entfernung (Verifizierer 22.12.2026: Ironwood 8,5 Felder davor, die Grenze war 8).
 */
export function stehtAmHalt(
  f: Fahrzeug,
  verkehr: Pick<NonNullable<Fahrzeugbuehne["verkehr"]>, "stehtVorJemandem">,
): () => boolean {
  let seit: number | null = null;
  return () => {
    if (f.haltBei !== null && f.tempo === 0 && f.strecke >= f.haltBei) return true;
    if (f.haltBei === null || f.tempo > 0 || verkehr.stehtVorJemandem?.(f) !== true) {
      seit = null;
      return false;
    }
    seit ??= Date.now();
    if (Date.now() - seit < VOR_JEMANDEM_MS) return false;
    f.haltBei = f.strecke;
    return true;
  };
}
