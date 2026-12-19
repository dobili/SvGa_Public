/**
 * Persönliches Wasserzeichen im E-Book (weicher Kopierschutz, Wunsch des Autors 19.12.2026).
 *
 * Rolle im Gesamtbild: Wer das E-Book über Payhip kauft, holt es auf der Abholseite ab
 * (worker/ebook.ts). Dabei setzt der Worker einen sichtbaren Vermerk „Diese Ausgabe ist
 * lizenziert für …“ mit E-Mail-Adresse und Bestellnummer ins Buch und dieselbe Angabe in die
 * Metadaten (dc:rights). Die Datei bleibt frei lesbar, auf jedem Gerät, ohne Konto. Wer sie
 * weitergibt, gibt seinen Namen mit: Das hält die meisten davon ab.
 * Ort des Vermerks: Enthält eine Seite des Buches den Kommentar `<!-- lizenzvermerk -->`, steht
 * er dort (der Autor setzt ihn beim Erzeugen des EPUB auf die Impressumsseite). Sonst steht er
 * am Anfang der ersten Seite der Lesereihenfolge.
 * Dazu die Probedatei für die Beta (probeEpub): ein winziges, gültiges EPUB, damit der Autor den
 * ganzen Ablauf ausprobieren kann, bevor das Buch hochgeladen ist und der Verlag zugestimmt hat.
 * Abhängigkeiten: worker/epubzip.ts.
 */
import { gespeicherterEintrag, inhaltVon, liesZip, schreibeZip, type ZipEintrag } from "./epubzip";

/** Wer das Buch gekauft hat; steht im Vermerk. */
export interface Lizenz {
  mail: string;
  bestellung: string;
  /** Kaufdatum als JJJJ-MM-TT. */
  datum: string;
}

export const MARKE = "<!-- lizenzvermerk -->";
const CONTAINER = "META-INF/container.xml";
/** So viele Seiten vom Anfang her sucht der Worker nach der Marke. */
const VORNE_SEITEN = 15;

function maskiere(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Satz des Vermerks. Beispiel: „Diese Ausgabe ist lizenziert für a@b.de (Bestellung X, …).“ */
export function vermerktext(l: Lizenz): string {
  return `Diese Ausgabe ist lizenziert für ${l.mail} (Bestellung ${l.bestellung}, ${l.datum}). Bitte nicht weitergeben.`;
}

/** Absatz des Vermerks im Buch, klein und unaufdringlich. */
function vermerkabsatz(l: Lizenz): string {
  return `<p class="lizenzvermerk" style="font-size:0.8em">${maskiere(vermerktext(l))}</p>`;
}

const lies = async (e: ZipEintrag) => new TextDecoder().decode(await inhaltVon(e));

/** Pfad der Paketdatei (OPF) aus META-INF/container.xml. */
function opfPfad(container: string): string {
  const treffer = /full-path="([^"]+)"/.exec(container);
  if (!treffer?.[1]) throw new Error("EPUB ohne Paketdatei");
  return treffer[1];
}

/** Pfade der Seiten in Lesereihenfolge (spine), relativ zum Archiv. */
function seitenDerReihe(opf: string, opfOrt: string): string[] {
  const ordner = opfOrt.includes("/") ? opfOrt.slice(0, opfOrt.lastIndexOf("/") + 1) : "";
  const pfade: string[] = [];
  for (const [, id] of opf.matchAll(/<itemref[^>]*idref="([^"]+)"/g)) {
    const item = new RegExp(
      `<item\\b[^>]*\\bid="${id?.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`,
    ).exec(opf)?.[0];
    const href = item ? /href="([^"]+)"/.exec(item)?.[1] : undefined;
    if (href) pfade.push(decodeURIComponent(ordner + href));
  }
  return pfade;
}

/** Paketdatei mit dc:rights; ohne Namensraum-Präfix „dc“ bleibt sie unverändert. */
function opfMitRechten(opf: string, l: Lizenz): string {
  if (!opf.includes("</metadata>")) return opf;
  const zeile = `<dc:rights>${maskiere(vermerktext(l))}</dc:rights>`;
  return opf.replace("</metadata>", `${zeile}</metadata>`);
}

/** Seite mit dem Vermerk an der Marke oder direkt nach dem öffnenden body. */
function seiteMitVermerk(seite: string, l: Lizenz): string {
  if (seite.includes(MARKE)) return seite.replace(MARKE, vermerkabsatz(l));
  return seite.replace(/<body[^>]*>/, (body) => `${body}${vermerkabsatz(l)}`);
}

/**
 * Wählt die Seite für den Vermerk: unter den ersten Seiten der Lesereihenfolge die mit der Marke,
 * sonst die erste. Nur die ersten wenigen werden entpackt (Rechenzeit; das Impressum steht vorn).
 */
async function seiteFuerVermerk(
  eintraege: readonly ZipEintrag[],
  opf: string,
  opfOrt: string,
): Promise<string | null> {
  const reihe = seitenDerReihe(opf, opfOrt);
  for (const pfad of reihe.slice(0, VORNE_SEITEN)) {
    const e = eintraege.find((x) => x.name === pfad);
    if (e && (await lies(e)).includes(MARKE)) return pfad;
  }
  return reihe[0] ?? null;
}

/**
 * Das gekaufte Buch mit persönlichem Vermerk. Eingaben: Bytes des EPUB und die Lizenz.
 * Ausgabe: neues EPUB, nur Paketdatei und Vermerkseite geändert. Wirft, wenn die Datei kein EPUB
 * ist (das fällt beim ersten Probekauf auf, nicht erst beim Leser).
 */
export async function stempleEpub(
  epub: Uint8Array<ArrayBuffer>,
  l: Lizenz,
): Promise<Uint8Array<ArrayBuffer>> {
  const eintraege = liesZip(epub);
  const container = eintraege.find((e) => e.name === CONTAINER);
  if (!container) throw new Error("EPUB ohne META-INF/container.xml");
  const opfOrt = opfPfad(await lies(container));
  const opfEintrag = eintraege.find((e) => e.name === opfOrt);
  if (!opfEintrag) throw new Error(`EPUB ohne ${opfOrt}`);
  const opf = await lies(opfEintrag);
  const seitenname = await seiteFuerVermerk(eintraege, opf, opfOrt);
  const neu = await Promise.all(
    eintraege.map(async (e) => {
      if (e.name === opfOrt) return gespeicherterEintrag(e.name, opfMitRechten(opf, l));
      if (e.name === seitenname)
        return gespeicherterEintrag(e.name, seiteMitVermerk(await lies(e), l));
      return e;
    }),
  );
  return schreibeZip(neu);
}

const PROBE_OPF = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id">urn:uuid:5c1b0f6e-0b6e-4f3a-9a52-2f0f0e5d7a10</dc:identifier>
<dc:title>Probedatei – Schach von Grund auf</dc:title>
<dc:language>de</dc:language>
<meta property="dcterms:modified">2026-12-19T00:00:00Z</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="seite" href="seite.xhtml" media-type="application/xhtml+xml"/>
</manifest>
<spine><itemref idref="seite"/></spine>
</package>`;

function probeseite(titel: string, inhalt: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="de">
<head><title>${titel}</title></head>
<body>${inhalt}</body>
</html>`;
}

/**
 * Probedatei für die Beta: ein gültiges EPUB 3 mit einer Seite und der Marke für den Vermerk.
 * Beispiel: Probekauf auf der Beta → diese Datei mit dem Vermerk des Probekäufers.
 */
export function probeEpub(): Uint8Array<ArrayBuffer> {
  const nav = `<nav epub:type="toc"><ol><li><a href="seite.xhtml">Probe</a></li></ol></nav>`;
  const text = `<h1>Probedatei</h1><p>Dies ist nicht das Buch, sondern eine Probe für den Ablauf von Kauf, Wasserzeichen und Abholung.</p>${MARKE}`;
  return schreibeZip([
    gespeicherterEintrag("mimetype", "application/epub+zip"),
    gespeicherterEintrag(
      CONTAINER,
      `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/paket.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`,
    ),
    gespeicherterEintrag("OEBPS/paket.opf", PROBE_OPF),
    gespeicherterEintrag("OEBPS/nav.xhtml", probeseite("Inhalt", nav)),
    gespeicherterEintrag("OEBPS/seite.xhtml", probeseite("Probe", text)),
  ]);
}
