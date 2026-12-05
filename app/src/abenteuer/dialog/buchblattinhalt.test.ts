/**
 * Tests für buchblattinhalt.ts („Im Buch nachlesen“, Auftrag H): Das Blatt lädt den Glossareintrag
 * und nur das Kapitel seiner Abbildung, mit den echten Buchdaten aus app/public/daten/de/a1.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { Glossar, Kapitel } from "../../daten/laden";

function lies<T>(pfad: string): T {
  return JSON.parse(readFileSync(new URL(pfad, import.meta.url), "utf8")) as T;
}

const { geladeneKapitel } = vi.hoisted(() => ({ geladeneKapitel: [] as number[] }));

vi.mock("../../daten/laden", () => ({
  ladeGlossar: () => Promise.resolve(lies<Glossar>("../../../public/daten/de/a1/glossar.json")),
  ladeKapitel: (nummer: number) => {
    geladeneKapitel.push(nummer);
    return Promise.resolve(
      lies<Kapitel>(`../../../public/daten/de/a1/kap${String(nummer).padStart(2, "0")}.json`),
    );
  },
}));

const { ladeBlattinhalt } = await import("./buchblattinhalt");

describe("ladeBlattinhalt", () => {
  it("Gabel mit Abb. 7.2: Eintrag, Abbildung, nur Kapitel 7", async () => {
    geladeneKapitel.length = 0;
    const inhalt = await ladeBlattinhalt({ begriff: "Gabel", abbildung: "7.2" });
    expect(inhalt.eintrag?.begriff).toBe("Gabel");
    expect(inhalt.abbildung?.id).toBe("7.2");
    expect(inhalt.kapitel?.kapitel).toBe(7);
    expect(geladeneKapitel).toEqual([7]);
  });

  it("Begriff ohne Abbildung des Beispiels: die erste Abbildung des Glossareintrags", async () => {
    const inhalt = await ladeBlattinhalt({ begriff: "Opposition", abbildung: null });
    expect(inhalt.eintrag?.begriff).toBe("Opposition");
    const erste = inhalt.eintrag?.stellen.find((s) => s.abbildung)?.abbildung;
    expect(inhalt.abbildung?.id).toBe(erste);
  });

  it("unbekannter Begriff und unbekannte Abbildung: leer statt Fehler", async () => {
    const inhalt = await ladeBlattinhalt({ begriff: "Gibtsnicht", abbildung: "7.999" });
    expect(inhalt.eintrag).toBeNull();
    expect(inhalt.abbildung).toBeNull();
  });
});
