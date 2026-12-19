/**
 * Kleines ZIP-Werkzeug für das E-Book (Wasserzeichen, Wunsch des Autors 19.12.2026).
 *
 * Rolle im Gesamtbild: Ein EPUB ist ein ZIP-Archiv. Für das persönliche Wasserzeichen
 * (worker/wasserzeichen.ts) ändert der Worker nur zwei kleine Dateien darin (Paketdatei und die
 * Seite mit dem Lizenzvermerk). Alle anderen Einträge kopiert er Byte für Byte, ohne sie zu
 * entpacken: Das hält die Rechenzeit des Workers bei wenigen Millisekunden, auch bei einem großen
 * Buch mit vielen Diagrammen. Geänderte Einträge schreibt er unkomprimiert („stored“), das ist im
 * EPUB erlaubt und braucht keine Bibliothek. Entpacken nur über DecompressionStream (Workers und
 * Node 22). ZIP64 (Archive über 4 GB) kennt das Werkzeug nicht; ein Buch kommt nie in diese Nähe.
 * Abhängigkeiten: keine.
 */

/** Ein Eintrag des Archivs; `roh` sind die gespeicherten (meist komprimierten) Bytes. */
export interface ZipEintrag {
  name: string;
  /** 0 = gespeichert, 8 = Deflate. */
  methode: number;
  crc: number;
  groesse: number;
  roh: Uint8Array<ArrayBuffer>;
  /** Uhrzeit und Datum im DOS-Format, unverändert übernommen. */
  zeit: number;
  datum: number;
}

const SIG_LOKAL = 0x04034b50;
const SIG_ZENTRAL = 0x02014b50;
const SIG_ENDE = 0x06054b50;
const LOKAL_KOPF = 30;
const ZENTRAL_KOPF = 46;
const ENDE_KOPF = 22;
/** Längster Kommentar am Ende eines ZIP (16 Bit) plus Kopf: so weit sucht liesZip zurück. */
const ENDE_SUCHE = 0xffff + ENDE_KOPF;
const GESPEICHERT = 0;
const DEFLATE = 8;
/** Bit 11 der Kennzeichen: Namen in UTF-8. */
const UTF8_NAMEN = 0x0800;
const ZIP_VERSION = 20;

const CRC_TABELLE = (() => {
  const tabelle = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tabelle[n] = c >>> 0;
  }
  return tabelle;
})();

/** CRC-32 wie im ZIP-Format. Beispiel: crc32(„abc“) = 0x352441c2. */
export function crc32(bytes: Uint8Array<ArrayBuffer>): number {
  let c = 0xffffffff;
  for (const b of bytes) c = (CRC_TABELLE[(c ^ b) & 0xff] ?? 0) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function sucheEnde(daten: DataView): number {
  const tiefste = Math.max(0, daten.byteLength - ENDE_SUCHE);
  for (let i = daten.byteLength - ENDE_KOPF; i >= tiefste; i--) {
    if (daten.getUint32(i, true) === SIG_ENDE) return i;
  }
  throw new Error("Kein ZIP-Archiv: Ende des Inhaltsverzeichnisses fehlt");
}

/**
 * Liest alle Einträge in der Reihenfolge des Inhaltsverzeichnisses, ohne zu entpacken.
 * Größen und Prüfsummen kommen aus dem zentralen Verzeichnis (lokale Köpfe können sie bei
 * nachgestellten Datenblöcken leer lassen). Wirft bei kaputten Archiven.
 */
export function liesZip(bytes: Uint8Array<ArrayBuffer>): ZipEintrag[] {
  const daten = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const ende = sucheEnde(daten);
  const anzahl = daten.getUint16(ende + 10, true);
  let stelle = daten.getUint32(ende + 16, true);
  const eintraege: ZipEintrag[] = [];
  const dekoder = new TextDecoder();
  for (let i = 0; i < anzahl; i++) {
    if (daten.getUint32(stelle, true) !== SIG_ZENTRAL) throw new Error("ZIP-Verzeichnis kaputt");
    const namenslaenge = daten.getUint16(stelle + 28, true);
    const zusatz = daten.getUint16(stelle + 30, true) + daten.getUint16(stelle + 32, true);
    const lokal = daten.getUint32(stelle + 42, true);
    const gepackt = daten.getUint32(stelle + 20, true);
    if (daten.getUint32(lokal, true) !== SIG_LOKAL) throw new Error("ZIP-Eintrag kaputt");
    const anfang =
      lokal + LOKAL_KOPF + daten.getUint16(lokal + 26, true) + daten.getUint16(lokal + 28, true);
    const name = stelle + ZENTRAL_KOPF;
    eintraege.push({
      name: dekoder.decode(bytes.subarray(name, name + namenslaenge)),
      methode: daten.getUint16(stelle + 10, true),
      zeit: daten.getUint16(stelle + 12, true),
      datum: daten.getUint16(stelle + 14, true),
      crc: daten.getUint32(stelle + 16, true),
      groesse: daten.getUint32(stelle + 24, true),
      roh: bytes.subarray(anfang, anfang + gepackt),
    });
    stelle += ZENTRAL_KOPF + namenslaenge + zusatz;
  }
  return eintraege;
}

/** Entpackter Inhalt eines Eintrags (gespeichert oder Deflate). */
export async function inhaltVon(eintrag: ZipEintrag): Promise<Uint8Array<ArrayBuffer>> {
  if (eintrag.methode === GESPEICHERT) return eintrag.roh;
  if (eintrag.methode !== DEFLATE) throw new Error(`ZIP-Methode ${eintrag.methode} unbekannt`);
  const strom = new Blob([eintrag.roh])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(strom).arrayBuffer());
}

/** Neuer, unkomprimierter Eintrag mit Text oder Bytes. Beispiel: „mimetype“ des EPUB. */
export function gespeicherterEintrag(
  name: string,
  inhalt: Uint8Array<ArrayBuffer> | string,
): ZipEintrag {
  const roh = typeof inhalt === "string" ? new TextEncoder().encode(inhalt) : inhalt;
  // 1.1.2026, 00:00 im DOS-Format; das genaue Datum ist für das Buch ohne Bedeutung.
  const datum = ((2026 - 1980) << 9) | (1 << 5) | 1;
  return { name, methode: GESPEICHERT, crc: crc32(roh), groesse: roh.length, roh, zeit: 0, datum };
}

function kopf(
  e: ZipEintrag,
  name: Uint8Array<ArrayBuffer>,
  zentral: boolean,
  stelle: number,
): Uint8Array<ArrayBuffer> {
  const laenge = zentral ? ZENTRAL_KOPF : LOKAL_KOPF;
  const k = new DataView(new ArrayBuffer(laenge));
  const kennzeichen = /[^\x20-\x7e]/.test(e.name) ? UTF8_NAMEN : 0;
  let i = 0;
  k.setUint32(i, zentral ? SIG_ZENTRAL : SIG_LOKAL, true);
  i += 4;
  if (zentral) {
    k.setUint16(i, ZIP_VERSION, true);
    i += 2;
  }
  for (const wert of [ZIP_VERSION, kennzeichen, e.methode, e.zeit, e.datum]) {
    k.setUint16(i, wert, true);
    i += 2;
  }
  k.setUint32(i, e.crc, true);
  k.setUint32(i + 4, e.roh.length, true);
  k.setUint32(i + 8, e.groesse, true);
  k.setUint16(i + 12, name.length, true);
  if (zentral) k.setUint32(i + 26, stelle, true);
  return new Uint8Array(k.buffer);
}

/**
 * Schreibt ein Archiv aus den Einträgen in ihrer Reihenfolge (beim EPUB steht „mimetype“ zuerst
 * und gespeichert; das übernimmt liesZip aus dem Original). Ohne Datenblöcke und Zusatzfelder.
 */
export function schreibeZip(eintraege: readonly ZipEintrag[]): Uint8Array<ArrayBuffer> {
  const kodierer = new TextEncoder();
  const teile: Uint8Array<ArrayBuffer>[] = [];
  const verzeichnis: Uint8Array<ArrayBuffer>[] = [];
  let stelle = 0;
  for (const e of eintraege) {
    const name = kodierer.encode(e.name);
    verzeichnis.push(kopf(e, name, true, stelle), name);
    const lokal = kopf(e, name, false, stelle);
    teile.push(lokal, name, e.roh);
    stelle += lokal.length + name.length + e.roh.length;
  }
  const groesse = verzeichnis.reduce((summe, t) => summe + t.length, 0);
  const ende = new DataView(new ArrayBuffer(ENDE_KOPF));
  ende.setUint32(0, SIG_ENDE, true);
  ende.setUint16(8, eintraege.length, true);
  ende.setUint16(10, eintraege.length, true);
  ende.setUint32(12, groesse, true);
  ende.setUint32(16, stelle, true);
  const alle = [...teile, ...verzeichnis, new Uint8Array(ende.buffer)];
  const ergebnis = new Uint8Array(alle.reduce((summe, t) => summe + t.length, 0));
  let i = 0;
  for (const t of alle) {
    ergebnis.set(t, i);
    i += t.length;
  }
  return ergebnis;
}
