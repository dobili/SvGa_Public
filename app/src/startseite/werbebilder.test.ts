// Tests der Sprache statischer Seiten und der Bilderreihen (src/startseite/werbebilder.ts).
import { describe, expect, it } from "vitest";
import { bilderreiheHtml, seitensprache, spielbildHtml, werbebildPfad } from "./werbebilder";

const text = (schluessel: string) => `Text ${schluessel}`;

describe("seitensprache", () => {
  it("nimmt für /en/ Englisch, sonst Deutsch", () => {
    expect(seitensprache("/en/index.html")).toBe("en");
    expect(seitensprache("/index.html")).toBe("de");
    expect(seitensprache("/app/index.html")).toBe("de");
  });
});

describe("werbebildPfad", () => {
  it("nimmt das deutsche Foto, wenn das englische fehlt", () => {
    const vorhanden = (pfad: string) => pfad === "werbung/spiel/de/welt.webp";
    expect(werbebildPfad("spiel", "welt", "en", vorhanden)).toBe("werbung/spiel/de/welt.webp");
    expect(werbebildPfad("spiel", "karte", "en", vorhanden)).toBeNull();
  });
});

describe("bilderreiheHtml", () => {
  it("entfällt ohne Fotos", () => {
    expect(bilderreiheHtml("app", "de", () => false, text)).toBe("");
  });

  it("zeigt die vorhandenen Fotos in fester Reihenfolge mit Unterschrift", () => {
    const html = bilderreiheHtml("app", "en", (p) => !p.includes("fortschritt"), text);
    const bilder = [...html.matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
    expect(bilder).toEqual([
      "/werbung/app/en/kurs.webp",
      "/werbung/app/en/abbildung.webp",
      "/werbung/app/en/training.webp",
      "/werbung/app/en/partie.webp",
    ]);
    expect(html).toContain("<figcaption>Text werbung.app.abbildung</figcaption>");
    expect(html).toContain('loading="lazy"');
  });

  it("maskiert die Unterschrift", () => {
    const html = bilderreiheHtml(
      "spiel",
      "de",
      () => true,
      () => 'A "B" <C>',
    );
    expect(html).toContain('alt="A &quot;B&quot; &lt;C&gt;"');
  });
});

describe("spielbildHtml", () => {
  it("nimmt das eigene Bild der Stelle, sonst den vorhandenen Eindruck, sonst nichts", () => {
    expect(spielbildHtml("hilf", "de", () => true)).toContain('src="/werbung/spiel/de/hilf.webp"');
    const ohneEigenes = (pfad: string) => !pfad.includes("hilf");
    expect(spielbildHtml("hilf", "de", ohneEigenes)).toContain('data-bild="gespraech"');
    expect(spielbildHtml("hilf", "de", () => false)).toBe("");
  });

  it("lädt nur das Bild im Kopf sofort", () => {
    expect(spielbildHtml("kopf", "de", () => true)).not.toContain('loading="lazy"');
    expect(spielbildHtml("reise", "de", () => true)).toContain('loading="lazy"');
  });

  it("bricht bei einer unbekannten Stelle ab", () => {
    expect(() => spielbildHtml("nirgends", "de", () => true)).toThrow(/Unbekanntes Spielbild/);
  });
});
