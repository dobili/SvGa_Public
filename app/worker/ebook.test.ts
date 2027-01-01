/**
 * Tests des E-Book-Verkaufs (worker/ebook.ts, wasserzeichen.ts, epubzip.ts, 19.12.2026):
 * ZIP lesen und schreiben, Vermerk im EPUB, Kaufmeldung von Payhip, Abholen mit Grenzen,
 * Probekauf nur auf der Beta, Aufräumen.
 */
import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import worker from "./index";
import { AUFBEWAHRUNG_KAUF_MS, DOWNLOADS_HOECHSTENS, raeumeKaeufeAuf } from "./ebook";
import {
  crc32,
  gespeicherterEintrag,
  inhaltVon,
  liesZip,
  schreibeZip,
  type ZipEintrag,
} from "./epubzip";
import { hash } from "./meldungen";
import { testausfuehrung, testumgebung } from "./testhilfe";
import type { Umgebung } from "./umgebung";
import { MARKE, probeEpub, stempleEpub } from "./wasserzeichen";

const SEITE = "https://schach-von-grund-auf.com";
const SCHLUESSEL = "payhip-testschluessel";
const LIZENZ = { mail: "leser@example.com", bestellung: "ZGjVj5x4GN", datum: "2026-12-19" };

const rufe = (env: Umgebung, pfad: string, init: RequestInit) =>
  worker.fetch(new Request(`${SEITE}${pfad}`, init), env, testausfuehrung());

function formular(felder: Record<string, string>): RequestInit {
  return {
    method: "POST",
    body: new URLSearchParams(felder),
    headers: { "CF-Connecting-IP": "9.9.9.9" },
  };
}

async function texte(epub: Uint8Array<ArrayBuffer>): Promise<Map<string, string>> {
  const ergebnis = new Map<string, string>();
  for (const e of liesZip(epub)) ergebnis.set(e.name, new TextDecoder().decode(await inhaltVon(e)));
  return ergebnis;
}

/** Ein „echtes“ Buch mit komprimierten Einträgen, wie es ein EPUB-Werkzeug schreibt. */
function komprimiertesBuch(): Uint8Array<ArrayBuffer> {
  const gepackt = (name: string, text: string): ZipEintrag => {
    const roh = new TextEncoder().encode(text);
    return {
      ...gespeicherterEintrag(name, roh),
      methode: 8,
      roh: new Uint8Array(deflateRawSync(roh)),
      crc: crc32(roh),
    };
  };
  const probe = liesZip(probeEpub());
  return schreibeZip(
    probe.map((e) => {
      const text = new TextDecoder().decode(e.roh);
      if (e.name === "OEBPS/seite.xhtml") return gepackt(e.name, text.replace(MARKE, ""));
      return e.name === "mimetype" ? e : gepackt(e.name, text);
    }),
  );
}

const payhip = (env: Umgebung, daten: Record<string, unknown>) =>
  rufe(env, "/api/ebook/payhip", { method: "POST", body: JSON.stringify(daten) });

async function kaufmeldung(art = "paid"): Promise<Record<string, unknown>> {
  return {
    id: LIZENZ.bestellung,
    email: "Leser@Example.com",
    price: 900,
    amount_refunded: 900,
    items: [{ product_key: "RGsF" }],
    type: art,
    signature: await hash(SCHLUESSEL),
  };
}

describe("ZIP und Wasserzeichen", () => {
  it("CRC-32 wie im ZIP-Format", () => {
    expect(crc32(new TextEncoder().encode("abc"))).toBe(0x352441c2);
  });

  it("die Probedatei ist ein EPUB mit mimetype zuerst und gespeichert", () => {
    const [erster] = liesZip(probeEpub());
    expect(erster?.name).toBe("mimetype");
    expect(erster?.methode).toBe(0);
  });

  it("setzt den Vermerk an die Marke und in die Metadaten", async () => {
    const inhalt = await texte(await stempleEpub(probeEpub(), LIZENZ));
    expect(inhalt.get("OEBPS/seite.xhtml")).toContain("lizenziert für leser@example.com");
    expect(inhalt.get("OEBPS/seite.xhtml")).not.toContain(MARKE);
    expect(inhalt.get("OEBPS/paket.opf")).toContain("<dc:rights>Diese Ausgabe ist lizenziert");
    expect(inhalt.get("OEBPS/nav.xhtml")).not.toContain("lizenziert");
  });

  it("ohne Marke an den Anfang der ersten Seite; komprimierte Einträge bleiben unberührt", async () => {
    const buch = komprimiertesBuch();
    const gestempelt = await stempleEpub(buch, LIZENZ);
    const inhalt = await texte(gestempelt);
    expect(inhalt.get("OEBPS/seite.xhtml")).toMatch(/<body><p class="lizenzvermerk"/);
    const nav = liesZip(gestempelt).find((e) => e.name === "OEBPS/nav.xhtml");
    expect(nav?.methode).toBe(8);
    expect(nav?.roh).toEqual(liesZip(buch).find((e) => e.name === "OEBPS/nav.xhtml")?.roh);
  });

  it("maskiert Sonderzeichen im Vermerk", async () => {
    const lizenz = { ...LIZENZ, mail: "a<b>&c@example.com" };
    const inhalt = await texte(await stempleEpub(probeEpub(), lizenz));
    expect(inhalt.get("OEBPS/seite.xhtml")).toContain("a&lt;b&gt;&amp;c@example.com");
  });
});

describe("Kauf und Abholung", () => {
  it("ist ohne Einrichtung aus (main bis zur Freigabe)", async () => {
    const env = testumgebung();
    expect((await payhip(env, await kaufmeldung())).status).toBe(404);
    const abholen = await rufe(env, "/api/ebook/abholen", formular({ mail: "x", bestellung: "y" }));
    expect(abholen.status).toBe(404);
  });

  it("lehnt eine falsche Signatur ab", async () => {
    const env = testumgebung({ PAYHIP_SCHLUESSEL: SCHLUESSEL });
    const meldung = { ...(await kaufmeldung()), signature: await hash("falsch") };
    expect((await payhip(env, meldung)).status).toBe(403);
  });

  it("speichert den Kauf und liefert das gestempelte Buch, höchstens fünfmal", async () => {
    const buch = probeEpub();
    const env = testumgebung({
      PAYHIP_SCHLUESSEL: SCHLUESSEL,
      EBOOK_PRODUKT: "RGsF",
      EBOOK_DATEIEN: { get: async () => ({ arrayBuffer: async () => buch.slice().buffer }) },
    });
    expect((await payhip(env, await kaufmeldung())).status).toBe(200);
    const angaben = { mail: "leser@EXAMPLE.com", bestellung: "zgjvj5x4gn" };
    for (let i = 0; i < DOWNLOADS_HOECHSTENS; i++) {
      const antwort = await rufe(env, "/api/ebook/abholen", formular(angaben));
      expect(antwort.headers.get("Content-Type")).toBe("application/epub+zip");
      const inhalt = await texte(new Uint8Array(await antwort.arrayBuffer()));
      // Der Stempel trägt das Datum des Abholens: Monat von heute, kein festes Jahr.
      const monat = new Date().toISOString().slice(0, 8);
      expect(inhalt.get("OEBPS/seite.xhtml")).toContain(`Bestellung ZGjVj5x4GN, ${monat}`);
    }
    const danach = await rufe(env, "/api/ebook/abholen", formular(angaben));
    expect(danach.status).toBe(303);
    expect(danach.headers.get("Location")).toContain("fehler=aufgebraucht");
  });

  it("zählt fremde Produkte nicht und sperrt nach voller Erstattung", async () => {
    const env = testumgebung({ PAYHIP_SCHLUESSEL: SCHLUESSEL, EBOOK_PRODUKT: "ANDERS" });
    await payhip(env, await kaufmeldung());
    const angaben = { mail: "leser@example.com", bestellung: LIZENZ.bestellung };
    const fremd = await rufe(env, "/api/ebook/abholen", formular(angaben));
    expect(fremd.headers.get("Location")).toContain("fehler=unbekannt");
    const eigen = testumgebung({ PAYHIP_SCHLUESSEL: SCHLUESSEL });
    await payhip(eigen, await kaufmeldung());
    await payhip(eigen, await kaufmeldung("refunded"));
    const gesperrt = await rufe(eigen, "/api/ebook/abholen", formular(angaben));
    expect(gesperrt.headers.get("Location")).toContain("fehler=erstattet");
  });

  it("meldet ein fehlendes Buch statt abzustürzen", async () => {
    const env = testumgebung({ PAYHIP_SCHLUESSEL: SCHLUESSEL });
    await payhip(env, await kaufmeldung());
    const angaben = { mail: "leser@example.com", bestellung: LIZENZ.bestellung };
    const antwort = await rufe(env, "/api/ebook/abholen", formular(angaben));
    expect(antwort.headers.get("Location")).toContain("fehler=datei");
  });

  it("Probekauf nur auf der Beta, immer mit Probedatei, nach zwei Tagen gelöscht", async () => {
    const buch = { get: async () => ({ arrayBuffer: async () => new ArrayBuffer(0) }) };
    const aus = testumgebung({ PAYHIP_SCHLUESSEL: SCHLUESSEL });
    expect(
      (await rufe(aus, "/api/ebook/probekauf", formular({ mail: "p@example.com" }))).status,
    ).toBe(404);
    const env = testumgebung({ EBOOK_PROBE: "1", EBOOK_DATEIEN: buch });
    const angelegt = await rufe(env, "/api/ebook/probekauf", formular({ mail: "p@example.com" }));
    const ziel = new URL(angelegt.headers.get("Location") ?? "");
    const bestellung = ziel.searchParams.get("bestellung") ?? "";
    expect(bestellung).toMatch(/^PROBE-/);
    const antwort = await rufe(
      env,
      "/api/ebook/abholen",
      formular({ mail: "p@example.com", bestellung }),
    );
    const inhalt = await texte(new Uint8Array(await antwort.arrayBuffer()));
    expect(inhalt.get("OEBPS/seite.xhtml")).toContain("Probedatei");
    await raeumeKaeufeAuf(env, new Date(Date.now() + 3 * 24 * 3600 * 1000));
    const weg = await rufe(
      env,
      "/api/ebook/abholen",
      formular({ mail: "p@example.com", bestellung }),
    );
    expect(weg.headers.get("Location")).toContain("fehler=unbekannt");
  });

  it("löscht echte Käufe nach einem Jahr", async () => {
    const env = testumgebung({ PAYHIP_SCHLUESSEL: SCHLUESSEL });
    await payhip(env, await kaufmeldung());
    await raeumeKaeufeAuf(env, new Date(Date.now() + AUFBEWAHRUNG_KAUF_MS + 1000));
    const zeile = await env.ADMIN_DB.prepare("SELECT COUNT(*) AS n FROM ebookkaeufe").first<{
      n: number;
    }>();
    expect(zeile?.n).toBe(0);
  });
});
