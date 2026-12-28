/**
 * Kleine Hilfen zum Laden des Abenteuerpakets (paket/paketlader.ts): Zeitlimit, Prüfsumme und
 * begrenzt gleichzeitige Abrufe (wie viele, je nach HTTP-Protokoll). Ausgelagert, damit der Paketlader unter 400 Zeilen bleibt.
 * Abhängigkeiten: Browser-Schnittstelle crypto.subtle.
 */

/** Ein Versprechen mit Zeitlimit: Nach `ms` Millisekunden wird es mit einem Fehler abgelehnt. */
export function mitZeitlimit<T>(versprechen: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((erfuellt, abgelehnt) => {
    const uhr = setTimeout(() => abgelehnt(new Error(`Zeitlimit ${ms} ms`)), ms);
    versprechen.then(
      (wert) => {
        clearTimeout(uhr);
        erfuellt(wert);
      },
      (fehler: unknown) => {
        clearTimeout(uhr);
        abgelehnt(fehler instanceof Error ? fehler : new Error(String(fehler)));
      },
    );
  });
}

/** SHA-256 eines Blobs als Hexzahl. */
export async function pruefsumme(bytes: ArrayBuffer): Promise<string> {
  const summe = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return [...summe].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Führt `aufgabe` für alle Einträge aus, höchstens `anzahl` zugleich; der erste Fehler bricht ab
 * (die übrigen laufenden Aufgaben enden noch, ihr Ergebnis bleibt im Cache).
 * Beispiel: 2000 Dateien, anzahl 6 → sechs Arbeiter nehmen sich der Reihe nach die nächste Datei.
 */
export async function jeGleichzeitig<T>(
  eintraege: readonly T[],
  anzahl: number,
  aufgabe: (eintrag: T) => Promise<void>,
): Promise<void> {
  let naechster = 0;
  // Nach dem ersten Fehler nimmt kein Arbeiter mehr eine neue Datei (Befund 23.11.2026: Die
  // übrigen luden weiter und meldeten Fortschritt, nachdem der Fehler längst gemeldet war).
  let gescheitert = false;
  const arbeiter = async (): Promise<void> => {
    for (let i = naechster++; i < eintraege.length && !gescheitert; i = naechster++) {
      try {
        await aufgabe(eintraege[i] as T);
      } catch (fehler) {
        gescheitert = true;
        throw fehler;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(anzahl, eintraege.length) }, arbeiter));
}

/**
 * Fortschritt, der nach einem Fehler schweigt. Warum (Befund 23.11.2026): Scheiterte eine Datei
 * (etwa an der Prüfsumme), zeigte die Startkarte den Fehler, doch noch laufende Abrufe meldeten
 * danach weiter Fortschritt und stellten „Lädt …“ wieder her; die Karte blieb für immer beim Laden.
 * Ausgabe: `melde` (wie der Fortschritt, solange nichts schiefging) und `stoppe` (ab jetzt still).
 * Beispiel: const f = bisZumFehler(fortschritt); … catch (e) { f.stoppe(); throw e; }
 */
export function bisZumFehler(fortschritt: (geladen: number, gesamt: number) => void): {
  readonly melde: (geladen: number, gesamt: number) => void;
  readonly stoppe: () => void;
} {
  let still = false;
  return {
    melde: (geladen, gesamt) => {
      if (!still) fortschritt(geladen, gesamt);
    },
    stoppe: () => {
      still = true;
    },
  };
}

/**
 * Fortschritt eines Ladevorgangs für mehrere Zuhörer. Warum (Befund des Autors, 28.12.2026, „0 %“
 * blieb stehen): Das Spiel startet das Nachladen kurz nacheinander zweimal (erst ohne, dann mit
 * Spielstand). Der zweite Lauf hängte sich an den laufenden Vorgang, bekam dessen Fortschritt aber
 * nie, und die Anzeige stand bei 0 %, bis alles geladen war. Wer später zuhört, bekommt gleich den
 * letzten Stand. Beispiel: melde(10, 100); hoere(f) → f(10, 100); melde(20, 100) → f(20, 100).
 */
export class Fortschrittsverteiler {
  private readonly hoerer = new Set<(geladen: number, gesamt: number) => void>();
  private letzter: readonly [number, number] | null = null;

  readonly melde = (geladen: number, gesamt: number): void => {
    this.letzter = [geladen, gesamt];
    for (const h of this.hoerer) h(geladen, gesamt);
  };

  hoere(h: (geladen: number, gesamt: number) => void): void {
    this.hoerer.add(h);
    if (this.letzter) h(...this.letzter);
  }
}

/** So oft sieht die Wache nach (ms). Gezählt werden Takte: Zeit im Hintergrund zählt nicht mit. */
const WACHTAKT_MS = 5_000;

/**
 * Wartet auf `arbeit`, höchstens bis sich `stand` für `fristMs` nicht mehr ändert. Ausgabe: true,
 * wenn sie fertig wurde, false bei Stillstand (sie läuft weiter, ihr Ergebnis zählt nur noch für sie).
 * Warum: Abrufe haben ein Zeitlimit (app/datenfluss.ts), der Speicher des Browsers nicht; auf dem
 * iPhone kommt nach einer Pause im Hintergrund manchmal keine Antwort mehr.
 */
export async function bisStillstand(
  arbeit: Promise<void>,
  stand: () => number,
  fristMs: number,
): Promise<boolean> {
  let uhr: ReturnType<typeof setInterval> | undefined;
  const stillstand = new Promise<false>((haengt) => {
    let zuletzt = stand();
    let stillMs = 0;
    uhr = setInterval(() => {
      const jetzt = stand();
      stillMs = jetzt === zuletzt ? stillMs + WACHTAKT_MS : 0;
      zuletzt = jetzt;
      if (stillMs >= fristMs) haengt(false);
    }, WACHTAKT_MS);
  });
  try {
    return await Promise.race([arbeit.then(() => true as const), stillstand]);
  } finally {
    clearInterval(uhr);
  }
}

/**
 * So viele Dateien lädt das Paket gleichzeitig, je nach Protokoll des Servers.
 * Warum (Auftrag „Größe und Startzeit“, 20.11.2026): Das Grundpaket hat rund 900 Dateien, die
 * Hälfte unter 2 KB; bei Mobilfunk-Laufzeit von 60 bis 100 ms kosteten sechs zugleich allein 9 bis
 * 15 s Warten. Die Live-Seite spricht HTTP/2 (Cloudflare): Dort laufen viele Anfragen über eine
 * Verbindung, 16 zugleich nutzen die Leitung, ohne den Server zu überfahren. Unter HTTP/1.1 öffnet
 * ein Browser nur sechs Verbindungen je Server; mehr stünden nur in seiner Warteschlange.
 * Eingabe: `nextHopProtocol` der Ressource („h2“, „h3“, „http/1.1“, leer, wenn unbekannt).
 * Ausgabe: 6 bei HTTP/1.x, sonst 16. Beispiel: „h2“ → 16, „http/1.1“ → 6, „“ → 16.
 */
export function gleichzeitigFuer(protokoll: string): number {
  return protokoll.startsWith("http/1") ? GLEICHZEITIG_HTTP1 : GLEICHZEITIG_HTTP2;
}

/** Gleichzeitige Verbindungen eines Browsers je Server unter HTTP/1.1. */
const GLEICHZEITIG_HTTP1 = 6;
/** Gleichzeitige Anfragen unter HTTP/2 und HTTP/3 (eine Verbindung, viele Ströme). */
const GLEICHZEITIG_HTTP2 = 16;

/**
 * Das Protokoll, mit dem eine schon geladene Adresse kam (Resource Timing), sonst leer.
 * Beispiel: die Adresse von paketverzeichnis.json nach dem Abruf → „h2“ auf der Live-Seite.
 */
export function protokollVon(adresse: string): string {
  if (typeof performance === "undefined") return "";
  const eintraege = performance.getEntriesByName(adresse, "resource");
  const letzter = eintraege.at(-1) as PerformanceResourceTiming | undefined;
  return letzter?.nextHopProtocol ?? "";
}
