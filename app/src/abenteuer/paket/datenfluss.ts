/**
 * Dateien des Abenteuerpakets abrufen, ohne für immer zu warten: Bleiben die Daten aus, bricht der
 * Abruf ab; ein gescheiterter Abruf bekommt weitere Versuche.
 *
 * Warum (Befund 23.12.2026): Antwortete der Server auf eine einzige Datei nie, stand die Startkarte
 * für immer bei „Lädt …“ mit gesperrtem Knopf, und das Nachladen im Spiel blieb bei „28 %“ stehen.
 * Das Zeitlimit zählt nur ohne Datenfluss, und zwar über alle Abrufe zusammen: In einem langsamen
 * Netz wartet eine Datei lange, während die anderen laden; das ist kein Stillstand.
 * Rolle im Gesamtbild: dateiladen.ts (eine Datei in den Cache), paketlader.ts (Grundpaket mit
 * Versuchen), nachversuch.ts (spätere Versuche im Hintergrund).
 * Abhängigkeiten: schnittstelle/spielfehler.ts.
 */
import { Spielfehler } from "../schnittstelle/spielfehler";

/** So lange dürfen alle Abrufe zusammen ohne ein einziges Byte bleiben. */
export const STILLSTAND_MS = 20_000;
/** Pausen vor dem zweiten und dritten Versuch einer nötigen Datei. */
export const VERSUCHSPAUSEN_MS: readonly number[] = [1000, 3000];
/** Statuswerte „die Anfrage selbst ist falsch“ (etwa 404): Ein neuer Versuch ändert nichts. */
const ANFRAGEFEHLER_AB = 400;
const SERVERFEHLER_AB = 500;

/** Wann zuletzt irgendein Abruf Daten bekam. */
let letzterFluss = 0;

/** Meldet das Gerät, dass das Netz aus ist? (Unbekannt gilt als an.) */
export function netzAus(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/** Ist der Speicher des Geräts voll? Dann hilft kein neuer Versuch, er kostet nur Daten. */
export function speicherVoll(fehler: unknown): boolean {
  return fehler instanceof Error && fehler.name === "QuotaExceededError";
}

/** Wartet auf `versprechen`, höchstens bis 20 s lang nirgends Daten kamen; dann Fehler. */
function ohneStillstand<T>(versprechen: Promise<T>, pfad: string): Promise<T> {
  const beginn = Date.now();
  return new Promise<T>((erfuellt, abgelehnt) => {
    let uhr: ReturnType<typeof setTimeout>;
    const pruefe = () => {
      const still = Date.now() - Math.max(beginn, letzterFluss);
      if (still >= STILLSTAND_MS) abgelehnt(new Spielfehler("fehler.paket.stillstand", { pfad }));
      else uhr = setTimeout(pruefe, STILLSTAND_MS - still);
    };
    uhr = setTimeout(pruefe, STILLSTAND_MS);
    versprechen.then(erfuellt, abgelehnt).finally(() => clearTimeout(uhr));
  });
}

/**
 * Ruft eine Adresse ab und liest sie ganz; wirft bei Netzfehler, falschem Status (`schluessel`)
 * und Stillstand. Eingaben: Adresse, Pfad für die Meldung, Fehlerschlüssel, Meldung je Datenstück.
 * Ausgabe: Inhalt und Dateityp. Beispiel: „bilder/zeugnis.webp“ → Blob, „image/webp“.
 */
export async function ladeInhalt(
  adresse: string,
  pfad: string,
  schluessel: string,
  weiter: (bytes: number) => void,
): Promise<{ readonly blob: Blob; readonly typ: string }> {
  const abbruch = new AbortController();
  try {
    const antwort = await ohneStillstand(
      fetch(adresse, { cache: "no-cache", signal: abbruch.signal }),
      pfad,
    );
    letzterFluss = Date.now();
    if (!antwort.ok || !antwort.body)
      throw new Spielfehler(schluessel, { pfad, status: antwort.status });
    const teile: Uint8Array<ArrayBuffer>[] = [];
    const leser = antwort.body.getReader();
    for (;;) {
      const { done, value } = await ohneStillstand(leser.read(), pfad);
      letzterFluss = Date.now();
      if (done) break;
      teile.push(value);
      weiter(value.byteLength);
    }
    const typ = antwort.headers.get("content-type") ?? "application/octet-stream";
    return { blob: new Blob(teile), typ };
  } catch (fehler) {
    // Der hängende Abruf belegt sonst weiter eine Verbindung.
    abbruch.abort();
    throw fehler;
  }
}

/** Lohnt ein neuer Versuch? Nicht ohne Netz, bei vollem Speicher oder bei 404 und Ähnlichem. */
function lohnt(fehler: unknown): boolean {
  if (netzAus() || speicherVoll(fehler)) return false;
  const status = fehler instanceof Spielfehler ? Number(fehler.werte.status ?? 0) : 0;
  return !(status >= ANFRAGEFEHLER_AB && status < SERVERFEHLER_AB);
}

/**
 * Führt `aufgabe` aus und versucht es nach einem Fehler bis zu zweimal neu (nach 1 und 3 s).
 * `weiter` bekommt die Bytes; was ein gescheiterter Versuch gemeldet hatte, zieht sie wieder ab.
 */
export async function mitVersuchen(
  aufgabe: (weiter: (bytes: number) => void) => Promise<void>,
  weiter: (bytes: number) => void,
): Promise<void> {
  for (let versuch = 0; ; versuch++) {
    let gemeldet = 0;
    try {
      await aufgabe((bytes) => {
        gemeldet += bytes;
        weiter(bytes);
      });
      return;
    } catch (fehler) {
      const pause = VERSUCHSPAUSEN_MS[versuch];
      if (pause === undefined || !lohnt(fehler)) throw fehler;
      weiter(-gemeldet);
      await new Promise((fertig) => setTimeout(fertig, pause));
    }
  }
}
