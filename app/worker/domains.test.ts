// Tests der Weiche nach Domain (worker/domains.ts, 8.12.2026).
import { describe, expect, it } from "vitest";
import worker from "./index";
import { alsEnglischeAppseite, alsEnglischesManifest, umleitungsziel } from "./domains";
import { testausfuehrung, testumgebung } from "./testhilfe";

const ziel = (adresse: string) => umleitungsziel(new URL(adresse));

describe("umleitungsziel", () => {
  it("leitet www. auf die Domain ohne www mit gleichem Pfad", () => {
    expect(ziel("https://www.chessfare.com/en/?x=1")).toBe("https://chessfare.com/en/?x=1");
    expect(ziel("https://www.chess-from-the-ground-up.com/")).toBe(
      "https://chess-from-the-ground-up.com/",
    );
  });

  it("leitet die Startseite der alten Spieladresse um, die App dort nicht", () => {
    expect(ziel("https://chessfare.schach-von-grund-auf.com/")).toBe("https://chessfare.com/");
    expect(ziel("https://chessfare.schach-von-grund-auf.com/app/")).toBeNull();
  });

  it("lässt die eigentlichen Domains in Ruhe", () => {
    expect(ziel("https://schach-von-grund-auf.com/")).toBeNull();
    expect(ziel("https://chessfare.com/")).toBeNull();
  });
});

describe("englische Namen", () => {
  it("benennt die App-Seite englisch", () => {
    const html =
      '<html lang="de"><title>Schach von Grund auf</title>' +
      '<meta name="apple-mobile-web-app-title" content="Schach" />';
    const englisch = alsEnglischeAppseite(html);
    expect(englisch).toContain("<title>Chess from the Ground Up</title>");
    expect(englisch).toContain('content="Chess"');
    expect(englisch).toContain('<html lang="en">');
  });

  it("benennt das Manifest englisch und behält die Beta", () => {
    const manifest = JSON.parse(
      alsEnglischesManifest('{"name":"Schach von Grund auf (Beta)","start_url":"/app/"}'),
    ) as Record<string, string>;
    expect(manifest.name).toBe("Chess from the Ground Up (Beta)");
    expect(manifest.short_name).toBe("Chess Beta");
    expect(manifest.lang).toBe("en");
    expect(manifest.start_url).toBe("/app/");
  });
});

describe("Worker", () => {
  it("liefert auf der englischen Buchdomain unter / die Seite /en/", async () => {
    const env = testumgebung();
    const gefragt: string[] = [];
    env.ASSETS = {
      fetch: (anfrage: Request) => {
        gefragt.push(new URL(anfrage.url).pathname);
        return Promise.resolve(new Response("<html>en</html>"));
      },
    };
    const antwort = await worker.fetch(
      new Request("https://chess-from-the-ground-up.com/"),
      env,
      testausfuehrung(),
    );
    expect(await antwort.text()).toBe("<html>en</html>");
    expect(gefragt).toEqual(["/en/"]);
  });

  it("leitet www. dauerhaft um", async () => {
    const antwort = await worker.fetch(
      new Request("https://www.chessfare.com/"),
      testumgebung(),
      testausfuehrung(),
    );
    expect(antwort.status).toBe(301);
    expect(antwort.headers.get("Location")).toBe("https://chessfare.com/");
  });
});
