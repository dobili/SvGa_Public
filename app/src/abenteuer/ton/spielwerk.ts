/**
 * Der Spieler des Abenteuers über dem gemeinsamen Tonerzeuger: anlegen und verwerfen
 * (ausgelagert aus tonregie.ts, 23.12.2026, Regel 4: Dateien unter 400 Zeilen).
 *
 * Rolle im Gesamtbild: tonregie.ts sagt, was klingen soll; diese Datei hält das eine Spielwerk
 * dafür.
 * Abhängigkeiten: app/ton.ts (Tonerzeuger), ton/tonspieler.ts, paket/paketlader.ts (Dateien).
 */
import { istGestoppterTon, mitTon, verwirfTonerzeuger } from "../../app/ton";
import { liesPaketdatei } from "../paket/paketlader";
import type { Einmalklang } from "./einmalklang";
import type { Musikmessung } from "./musikspuren";
import type { Mischlage } from "./spurenmischung";
import type { Musikzustand } from "./tonwaechter";
import { vermerke } from "./tonprotokoll";
import { Spielfehler } from "../schnittstelle/spielfehler";
import { Tonspieler } from "./tonspieler";
import type { Laden } from "./tonvorrat";

/** Was die Regie vom Spieler braucht (im Test ein Mitschreiber). */
export interface Spielwerk {
  setzePegel(musik: number, geraeusche: number): void;
  /** `ausblenden`: Sekunden für das Ausblenden bei null (sonst die Vorgabe des Spielers). */
  spieleSchleife(
    spur: "musik" | "geraeusch" | "quelle",
    angabe: string | null,
    ausblenden?: number,
    /** Musik mit der kürzeren Blende vom Kampfthema zur Karte (ton/musikblende.ts). */
    rueckkehr?: boolean,
  ): Promise<void>;
  setzeNaehe(anteil: number): void;
  /** `wie`: später in der Datei beginnen, leiser spielen. */
  spieleEinmal(angabe: string, wie?: Einmalklang): Promise<void>;
  stoppeAlles(): void;
  /** Fehlende Stücke vergessen (nach dem Nachladen des Tons); im Test entbehrlich. */
  vergissFehlende?(): void;
  /** Pegel des Dauergeräuschs nach Ort und Ankunft (ton/raumregie.ts); im Test entbehrlich. */
  setzeRaum?(faktor: number): void;
  /** Lage der Spurenmischung (ton/mischregie.ts); im Test entbehrlich. */
  setzeMischlage?(lage: Mischlage): void;
  /** Neue Karte: Ausdünnen zählt neu; im Test entbehrlich. */
  neueKarte?(): void;
  /** Musik unter einer Dialogzeile 3 dB leiser; im Test entbehrlich. */
  setzeDialog?(aktiv: boolean): void;
  /** Was an Musikspuren klingt (Tonmesser); im Test entbehrlich. */
  musikmessung?(): Musikmessung | null;
  /** Was die Musik gerade tut, für den Wächter (ton/tonwache.ts); im Test entbehrlich. */
  musikzustand?(soll: string | null): Musikzustand;
  /** Beginnt das verlangte Stück neu, auch wenn es zu laufen scheint. */
  vergissMusik?(): void;
}

/** Status, mit dem der Paketlader „gibt es nicht“ meldet. */
const KEINE_DATEI = 404;

/**
 * Liest eine Paketdatei als Bytes. Gibt es sie nicht, null (Paket ohne Ton); scheitert das Laden
 * aus einem anderen Grund, geht der Fehler weiter, damit der Vorrat es neu versucht.
 */
const ausDemPaket: Laden = async (pfad) => {
  try {
    return await (await liesPaketdatei(pfad)).arrayBuffer();
  } catch (fehler: unknown) {
    if (fehler instanceof Spielfehler && fehler.werte.status === KEINE_DATEI) return null;
    throw fehler;
  }
};

let spieler: { readonly werk: Tonspieler; readonly ctx: AudioContext } | null = null;

/**
 * Der Spieler über dem gemeinsamen Tonerzeuger; null ohne Web Audio oder bei gestopptem Erzeuger.
 * Wechselt der Erzeuger (der alte war gestoppt), entsteht ein neuer Spieler.
 */
export function spielwerk(): Spielwerk | null {
  return (
    mitTon((ctx) => {
      if (spieler?.ctx !== ctx) {
        spieler = { werk: new Tonspieler(ctx, ausDemPaket), ctx };
        ctx.addEventListener?.("statechange", () => vermerke(`Tonerzeuger: ${ctx.state}`));
      }
      return spieler.werk;
    }) ?? null
  );
}

/** Der Spieler, wenn es schon einen gibt; legt keinen an (Beobachter, ton/tonwache.ts). */
export function vorhandenesSpielwerk(): Spielwerk | null {
  return spieler?.werk ?? null;
}

/**
 * Ein Ton, der nicht spielt, ist kein Fehler für den Leser: Safari wirft etwa „Context is stopped“,
 * wenn der Tonerzeuger beim Seitenwechsel oder im Hintergrund angehalten ist. Vermerkt für die
 * Fehlersuche, statt als unbehandelte Ausnahme die Seite zu stören (Affentest in WebKit). Ist der
 * Erzeuger von `werk` gestoppt, wird er samt Spieler verworfen; der nächste Ton legt beide neu an.
 * Sonderfall: Meldet sich ein schon ersetzter Spieler (sein Stück lud noch), bleibt der neue.
 */
export function tonfehler(fehler: unknown, werk: Spielwerk): void {
  if (istGestoppterTon(fehler) && spieler?.werk === werk) {
    verwirfTonerzeuger();
    spieler = null;
  }
  console.warn("Ton nicht gespielt:", fehler);
}
