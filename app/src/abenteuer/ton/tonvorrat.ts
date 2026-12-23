/**
 * Tondateien laden, dekodieren und vorhalten (ausgelagert aus tonspieler.ts, 23.12.2026).
 *
 * Warum mit eigenem Gedächtnis für Fehlschläge (Befund des Autors, 23.12.2026: „Die Musik setzt aus,
 * ich muss die Karte wechseln, damit sie wiederkommt“): Scheiterte das Laden oder Dekodieren einmal
 * (Netz, abgebrochener Abruf, knapper Speicher neben Engine und Grafik), merkte sich der Spieler das
 * leere Ergebnis. Jeder weitere Wunsch nach demselben Stück bekam wieder nichts, die Karte blieb
 * still, bis ein anderes Stück verlangt wurde. Jetzt gilt:
 * - Eine Datei, die es im Paket nicht gibt, fehlt, bis der Ton nachgeladen ist (`vergissFehlende`).
 * - Ein Fehlschlag gilt nur kurz: Nach WARTEN_MS darf der nächste Wunsch es neu versuchen.
 * - Scheitert das Dekodieren, gibt der Vorrat erst seinen Speicher frei und versucht es gleich noch
 *   einmal. Bleibt es hängen (iPhone, Ton unterbrochen), gilt es nach DEKODIERFRIST_MS als gescheitert.
 * Rolle im Gesamtbild: tonspieler.ts und musikspuren.ts holen hier ihre Puffer; neu verlangt der
 * Wächter (tonwache.ts). Abhängigkeiten: puffervorrat.ts, tonangaben.ts, tonprotokoll.ts,
 * paket/ladehilfen.ts.
 */
import { mitZeitlimit } from "../paket/ladehilfen";
import { Puffervorrat } from "./puffervorrat";
import { stammVon } from "./tonangaben";
import { vermerke } from "./tonprotokoll";

/** Liest eine Paketdatei als Bytes; null, wenn es sie nicht gibt; wirft, wenn das Laden scheitert. */
export type Laden = (pfad: string) => Promise<ArrayBuffer | null>;

/** Ein dekodierter Puffer und der Stamm seiner Datei (für die Tabellen, ton/tonangaben.ts). */
export interface Geladen {
  readonly puffer: AudioBuffer;
  readonly stamm: string;
}

/** So lange (ms) gilt ein Fehlschlag, bevor derselbe Wunsch neu lädt. */
export const WARTEN_MS = 2000;
/** Länger (ms) darf das Dekodieren eines Stücks nicht dauern. */
export const DEKODIERFRIST_MS = 10_000;

export class Tonvorrat {
  /** Dekodierte Puffer mit Budget (ton/puffervorrat.ts). */
  private readonly puffer = new Puffervorrat<Geladen | null>((g) => g?.puffer ?? null);
  /** Schlüssel ohne Datei im Paket (Ton lädt im Hintergrund nach, paket/aktton.ts). */
  private readonly fehlend = new Set<string>();
  /** Gescheiterte Schlüssel und ab wann (ms) ein neuer Versuch gilt. */
  private readonly gescheitert = new Map<string, number>();

  constructor(
    private readonly ctx: Pick<BaseAudioContext, "decodeAudioData">,
    private readonly lade: Laden,
    private readonly uhr: () => number = Date.now,
  ) {}

  /** Der dekodierte Puffer unter einem Schlüssel: erste Datei der Liste, die es gibt, sonst null. */
  hole(schluessel: string, pfade: readonly string[]): Promise<Geladen | null> {
    const da = this.puffer.hole(schluessel);
    if (da) return da;
    if (this.fehlend.has(schluessel)) return Promise.resolve(null);
    if ((this.gescheitert.get(schluessel) ?? 0) > this.uhr()) return Promise.resolve(null);
    const versprechen = this.ladeErste(schluessel, pfade);
    this.puffer.lege(schluessel, versprechen);
    void versprechen.then((geladen) => {
      if (!geladen) this.puffer.vergiss(schluessel);
    });
    return versprechen;
  }

  /** Gibt es die Datei im Paket nicht? Dann ist Stille richtig, und der Wächter greift nicht ein. */
  fehlt(schluessel: string): boolean {
    return this.fehlend.has(schluessel);
  }

  /** Ist eine Datei gescheitert, deren Schlüssel so beginnt (eine Spur des Stücks)? */
  scheiterte(anfang: string): boolean {
    return [...this.gescheitert.keys()].some((schluessel) => schluessel.startsWith(anfang));
  }

  /** Vergisst einen Puffer (Spuren eines verklungenen Stücks). */
  vergiss(schluessel: string): void {
    this.puffer.vergiss(schluessel);
  }

  /** Alle Fehlschläge vergessen: Der nächste Wunsch versucht jedes Stück gleich neu. */
  vergissFehlende(): void {
    this.fehlend.clear();
    this.gescheitert.clear();
  }

  /** Belegter Speicher der dekodierten Puffer (Bytes), für Messungen. */
  belegt(): number {
    return this.puffer.belegt();
  }

  private async ladeErste(schluessel: string, pfade: readonly string[]): Promise<Geladen | null> {
    let fehler = false;
    for (const pfad of pfade) {
      const ergebnis = await this.ladeEine(pfad);
      if (ergebnis === "gescheitert") fehler = true;
      else if (ergebnis) {
        this.gescheitert.delete(schluessel);
        return ergebnis;
      }
    }
    if (fehler) this.gescheitert.set(schluessel, this.uhr() + WARTEN_MS);
    else this.fehlend.add(schluessel);
    return null;
  }

  /** Lädt und dekodiert eine Datei; beim Dekodieren ein zweiter Versuch mit freiem Speicher. */
  private async ladeEine(pfad: string): Promise<Geladen | "gescheitert" | null> {
    for (const versuch of [1, 2]) {
      try {
        const bytes = await this.lade(pfad);
        if (!bytes) return null;
        const puffer = await mitZeitlimit(this.ctx.decodeAudioData(bytes), DEKODIERFRIST_MS);
        return { puffer, stamm: stammVon(pfad) };
      } catch (fehler: unknown) {
        // Kein Grund, das Spiel anzuhalten; der Wächter verlangt das Stück bald neu.
        console.warn(`Tondatei nicht geladen (Versuch ${versuch}): ${pfad}`, fehler);
        vermerke(`Laden gescheitert (${versuch}): ${pfad}, ${String(fehler)}`);
        this.puffer.leere();
      }
    }
    return "gescheitert";
  }
}
