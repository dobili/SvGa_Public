// Tests der Startpfad-Prüfung (bau/startpfad.ts) an einem kleinen erfundenen Bündel.
import { describe, expect, it } from "vitest";
import { importweg, pruefeStartpfad, relativZuSrc, statischGeladen } from "./startpfad";
import type { Bausteinbeschreibung } from "./startpfad";
import { STARTPFAD_AUSNAHMEN } from "./startpfadAusnahmen";

const SRC = "/x/app/src/";
const BAUSTEINE: Bausteinbeschreibung[] = [
  {
    datei: "app.js",
    einstieg: "/x/app/app/index.html",
    importe: ["geteilt.js"],
    module: { [`${SRC}main.tsx`]: 100, [`${SRC}abenteuer/schnittstelle/modul.ts`]: 30 },
  },
  {
    datei: "geteilt.js",
    einstieg: null,
    importe: [],
    module: {
      [`${SRC}spiel/varianten/alle.ts`]: 50,
      [`${SRC}abenteuer/varianten/sonderformen.ts`]: 400,
      [`${SRC}abenteuer/schnittstelle/partie.ts`]: 0,
    },
  },
  {
    datei: "abenteuer.js",
    einstieg: null,
    importe: ["geteilt.js"],
    module: { [`${SRC}abenteuer/modul/abenteuer.tsx`]: 9000 },
  },
];
const AUSNAHME = { muster: "abenteuer/schnittstelle/", grund: "Vertrag" };

describe("Startpfad der Buch-Fassung", () => {
  it("folgt nur statischen Importen ab dem Einstieg", () => {
    expect([...statischGeladen(BAUSTEINE, "/app/index.html")].sort()).toEqual([
      "app.js",
      "geteilt.js",
    ]);
  });

  it("meldet Spielcode im Startpfad mit Weg, nicht aber Ausnahmen und leere Module", () => {
    const ergebnis = pruefeStartpfad(BAUSTEINE, "/app/index.html", [AUSNAHME], () => [
      `${SRC}main.tsx`,
      `${SRC}spiel/varianten/alle.ts`,
      `${SRC}abenteuer/varianten/sonderformen.ts`,
    ]);
    expect(ergebnis.verstoesse).toEqual([
      {
        modul: "abenteuer/varianten/sonderformen.ts",
        bytes: 400,
        weg: ["main.tsx", "spiel/varianten/alle.ts", "abenteuer/varianten/sonderformen.ts"],
      },
    ]);
    expect(ergebnis.veralteteAusnahmen).toEqual([]);
  });

  it("meldet Ausnahmen, auf die kein Modul mehr passt", () => {
    const ohneSchnittstelle = BAUSTEINE.map((b) => ({ ...b, module: {} }));
    const ergebnis = pruefeStartpfad(ohneSchnittstelle, "/app/index.html", [AUSNAHME], () => []);
    expect(ergebnis.veralteteAusnahmen).toEqual([AUSNAHME]);
  });

  it("scheitert ohne Einstieg, statt still nichts zu prüfen", () => {
    expect(() => statischGeladen(BAUSTEINE, "/fehlt.html")).toThrow(/kein Einstieg/);
  });

  it("findet den kürzesten Importweg", () => {
    const graph: Record<string, string[]> = { a: ["b", "c"], b: ["d"], c: ["d"], d: [] };
    expect(importweg("a", "d", (id) => graph[id] ?? [])).toEqual(["a", "b", "d"]);
    expect(importweg("a", "z", (id) => graph[id] ?? [])).toEqual(["z"]);
  });

  it("kürzt Modulpfade auf src/ und lässt Pakete außen vor", () => {
    expect(relativZuSrc(`${SRC}abenteuer/x.ts?used`)).toBe("abenteuer/x.ts");
    expect(relativZuSrc("/x/app/node_modules/react/index.js")).toBeNull();
  });

  it("begründet jede Ausnahme", () => {
    for (const a of STARTPFAD_AUSNAHMEN) expect(a.grund.length).toBeGreaterThan(20);
  });
});
