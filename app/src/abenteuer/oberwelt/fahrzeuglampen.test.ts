/**
 * Tests zu den Lampen der Fahrzeuge (fahrzeuglampen.ts): Jedes Bild, das auf einer Karte fährt, hat
 * einen Eintrag, das Spiegelbild stimmt, und mit dem privaten Paket sitzt jede Lampe auf dem Wagen.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SPALTEN, teileVon, VORGABEBILDER } from "./fahrzeugbogen";
import { fahrzeugordner, ladeBoegen, PIXEL, schluessel } from "./fahrzeugbogenpixel.testhilfe";
import { kenntLampen, lampenVon } from "./fahrzeuglampen";

const SZENEN = join(import.meta.dirname, "../../../../inhalte/abenteuer/szenen");

/** Alle Wagenbilder der Routen aller Szenen und der Vorgabe. */
function fahrendeBilder(): string[] {
  const dateien = readdirSync(SZENEN, { recursive: true, encoding: "utf8" });
  const ausSzenen = dateien
    .filter((d) => d.endsWith(".json"))
    .flatMap((d) => {
      const szene = JSON.parse(readFileSync(join(SZENEN, d), "utf8")) as {
        verkehr?: { bilder?: string[] }[];
      };
      return (szene.verkehr ?? []).flatMap((r) => r.bilder ?? []);
    });
  return [...new Set([...ausSzenen, ...Object.values(VORGABEBILDER).flat()].flatMap(teileVon))];
}

describe("Lampen der Fahrzeuge", () => {
  it("jedes fahrende Bild hat einen Eintrag", () => {
    const bilder = fahrendeBilder();
    expect(bilder.length).toBeGreaterThan(10);
    expect(bilder.filter((b) => !kenntLampen(b))).toEqual([]);
  });

  it("nach links ist das Spiegelbild von rechts", () => {
    expect(lampenVon("pkw_blue", "O", 80).vorn).toEqual([[69, 49]]);
    expect(lampenVon("pkw_blue", "W", 80).vorn).toEqual([[10, 49]]);
    expect(lampenVon("unbekannt", "O", 80)).toEqual({ vorn: [], hinten: [] });
  });

  const ordner = fahrzeugordner();
  it.skipIf(!ordner)("jede Lampe sitzt auf dem Wagen (Paket)", async () => {
    const boegen = await ladeBoegen(ordner);
    const ALPHA = 3;
    const daneben = fahrendeBilder().flatMap((teil) => {
      const zelle = boegen[teil]?.angabe.zelle;
      if (!zelle) return [`${teil}: kein Bogen`];
      return SPALTEN.flatMap((himmel, spalte) => {
        const pixel = PIXEL.get(`${schluessel(teil)}|${spalte}`);
        const { vorn, hinten } = lampenVon(teil, himmel, zelle);
        return [...vorn, ...hinten]
          .filter(([x, y]) => !pixel?.[(y * zelle + x) * 4 + ALPHA])
          .map((p) => `${teil} ${himmel} ${p.join(",")}`);
      });
    });
    expect(daneben).toEqual([]);
  });
});
