/**
 * Große Dateien abrufen, ohne für immer zu warten: Bleiben die Daten aus, bricht der Abruf ab.
 *
 * Warum (Befund 23.12.2026): Antwortete der Server auf eine einzige Datei nie, stand die Startkarte
 * des Spiels für immer bei „Lädt …“, und das Nachladen (auch Maia) blieb bei „28 %“ stehen.
 * Das Zeitlimit zählt nur ohne Datenfluss, und zwar über alle Abrufe zusammen: In einem langsamen
 * Netz wartet eine Datei lange, während die anderen laden; das ist kein Stillstand.
 * Rolle im Gesamtbild: gemeinsamer Abruf für das Spielpaket (abenteuer/paket/datenfluss.ts) und das
 * Maia-Paket (app/maiapaket.ts). Abhängigkeiten: keine.
 */

/** So lange dürfen alle Abrufe zusammen ohne ein einziges Byte bleiben. */
export const STILLSTAND_MS = 20_000;

/** Baut den Fehler des Aufrufers: mit dem Status der Antwort, bei Stillstand mit null. */
export type Abruffehler = (status: number | null) => Error;

/** Wann zuletzt irgendein Abruf Daten bekam. */
let letzterFluss = 0;

/** Offene Abrufe dieser Seite; beim Verlassen bricht die Seite sie selbst ab. */
const offen = new Set<AbortController>();
let achtetAufsEnde = false;

/**
 * Bricht offene Abrufe ab, wenn die Seite geht (Neuladen mitten im Laden). Warum (CI 23.12.2026):
 * Überließ die Seite das dem Browser, meldete WebKit den Abruf von maia.json als Fehler („due to
 * access control checks“). Fertiges bleibt im Speicher, die nächste Seite lädt weiter.
 */
function achteAufsEnde(): void {
  if (achtetAufsEnde || typeof document === "undefined") return;
  achtetAufsEnde = true;
  window.addEventListener("pagehide", () => {
    for (const abruf of offen) abruf.abort();
  });
}

/** Meldet das Gerät, dass das Netz aus ist? (Unbekannt gilt als an.) */
export function netzAus(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/** Ist der Speicher des Geräts voll? Dann hilft kein neuer Versuch, er kostet nur Daten. */
export function speicherVoll(fehler: unknown): boolean {
  return fehler instanceof Error && fehler.name === "QuotaExceededError";
}

/** Wartet auf `versprechen`, höchstens bis 20 s lang nirgends Daten kamen; dann Fehler. */
function ohneStillstand<T>(versprechen: Promise<T>, fehler: Abruffehler): Promise<T> {
  const beginn = Date.now();
  return new Promise<T>((erfuellt, abgelehnt) => {
    let uhr: ReturnType<typeof setTimeout>;
    const pruefe = () => {
      const still = Date.now() - Math.max(beginn, letzterFluss);
      if (still >= STILLSTAND_MS) abgelehnt(fehler(null));
      else uhr = setTimeout(pruefe, STILLSTAND_MS - still);
    };
    uhr = setTimeout(pruefe, STILLSTAND_MS);
    versprechen.then(erfuellt, abgelehnt).finally(() => clearTimeout(uhr));
  });
}

/**
 * Ruft eine Adresse ab und liest sie ganz; wirft bei Netzfehler, falschem Status und Stillstand.
 * Eingaben: Adresse, Meldung je Datenstück, Fehler des Aufrufers. Ausgabe: Inhalt und Dateityp.
 * Beispiel: „bilder/zeugnis.webp“ → Blob, „image/webp“.
 */
export async function ladeInhalt(
  adresse: string,
  weiter: (bytes: number) => void,
  fehler: Abruffehler,
): Promise<{ readonly blob: Blob; readonly typ: string }> {
  const abbruch = new AbortController();
  achteAufsEnde();
  offen.add(abbruch);
  try {
    const antwort = await ohneStillstand(
      fetch(adresse, { cache: "no-cache", signal: abbruch.signal }),
      fehler,
    );
    letzterFluss = Date.now();
    if (!antwort.ok || !antwort.body) throw fehler(antwort.status);
    const teile: Uint8Array<ArrayBuffer>[] = [];
    const leser = antwort.body.getReader();
    for (;;) {
      const { done, value } = await ohneStillstand(leser.read(), fehler);
      letzterFluss = Date.now();
      if (done) break;
      teile.push(value);
      weiter(value.byteLength);
    }
    const typ = antwort.headers.get("content-type") ?? "application/octet-stream";
    return { blob: new Blob(teile), typ };
  } catch (grund) {
    // Der hängende Abruf belegt sonst weiter eine Verbindung.
    abbruch.abort();
    throw grund;
  } finally {
    offen.delete(abbruch);
  }
}
