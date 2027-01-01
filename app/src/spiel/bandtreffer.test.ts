/** Prüft die Namenssuche der Eröffnungen nach Spielstärke an der echten Datei. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { passtZumNamen } from "../daten/namensfilter";
import { bandtreffer } from "./bandtreffer";
import { eroeffnungsbaenderAus, type Eroeffnungsbaender } from "./eroeffnungsbaender";

const daten = eroeffnungsbaenderAus(
  JSON.parse(
    readFileSync(new URL("../../public/daten/eroeffnungsbaender.json", import.meta.url), "utf8"),
  ),
) as Eroeffnungsbaender;

describe("Namenssuche in den Eröffnungen nach Spielstärke", () => {
  it("London: das System und die einzelne Variante einer anderen Eröffnung", () => {
    const { familien, varianten } = bandtreffer(daten, "London");
    expect(familien.map((e) => e.familie.name)).toEqual(["London System"]);
    expect(varianten.map((v) => v.name)).toEqual(["Scotch Game: Scotch Gambit, London Defense"]);
  });
  it("findet Varianten über den deutschen Namen der Eröffnung, keinen Namen doppelt", () => {
    const { familien, varianten } = bandtreffer(daten, "italienisch evans");
    expect(familien).toHaveLength(0);
    expect(varianten.length).toBeGreaterThan(0);
    expect(new Set(varianten.map((v) => v.name)).size).toBe(varianten.length);
    expect(varianten.every((v) => passtZumNamen("evans", v.name))).toBe(true);
  });
  it("ohne passenden Namen leer", () => {
    expect(bandtreffer(daten, "xyzxyz")).toEqual({ familien: [], varianten: [] });
  });
});
