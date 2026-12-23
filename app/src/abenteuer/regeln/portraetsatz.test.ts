/** Porträtsatz je Sprecher nach Spielvariable (portraetsatz.ts, Nova im Pullover). */
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { andererBogenFuer } from "../oberwelt/andererbogen";
import saetze from "../../../../inhalte/abenteuer/portraetsaetze.json";
import { portraetsatz, portraetsatzJetzt, satzbogen, verbindePortraetsaetze } from "./portraetsatz";

const DIALOGE = new URL("../../../../inhalte/abenteuer/dialoge/de/", import.meta.url);

describe("portraetsatz", () => {
  afterEach(() => verbindePortraetsaetze(() => ({})));

  it("Nova trägt ab dem Fund im Serverraum den Pullover, sonst niemand", () => {
    const danach = { ohrempfaengerGefunden: true };
    expect(portraetsatz("nova", {})).toBeNull();
    expect(portraetsatz("nova", { ohrempfaengerGefunden: false })).toBeNull();
    expect(portraetsatz("nova", danach)).toBe("novaPullover");
    expect(portraetsatz("juno", danach)).toBeNull();
    // Der Serverraum gehört zu einer Nebenquest: Wer sie auslässt, sieht ihn ab dem Ende von Akt 3.
    expect(portraetsatz("nova", { endeAkt3Gesehen: true })).toBe("novaPullover");
  });

  it("der letzte gültige Satz zählt, auch bei der Schreibweise der Dateien", () => {
    const regeln = {
      coachDelgado: [
        { wenn: "akt >= 2", satz: "delgadoJacke" },
        { wenn: "akt >= 3", satz: "delgadoMantel" },
      ],
    };
    expect(portraetsatz("coach-delgado", { akt: 2 }, regeln)).toBe("delgadoJacke");
    expect(portraetsatz("coachDelgado", { akt: 4 }, regeln)).toBe("delgadoMantel");
  });

  it("Figur auf der Karte: Nova wechselt mit, novaServer trägt ihn schon beim Aufbau", () => {
    const danach = { ohrempfaengerGefunden: true };
    expect(satzbogen("nova", "figuren/nova.png", {})).toBeNull();
    expect(satzbogen("nova", "figuren/nova.png", danach)).toBe("figuren/nova-pullover.png");
    expect(satzbogen("novaServer", "figuren/nova.png", {})).toBe("figuren/nova-pullover.png");
    expect(satzbogen("novaKeller", "figuren/nova.png", {})).toBeNull();
    expect(satzbogen("juno", "figuren/juno.png", danach)).toBeNull();
  });

  it("jede Figur unter `immer` steht mit dem Bild der Person in orte.json", () => {
    const orte = readFileSync(new URL("../../orte.json", DIALOGE), "utf8");
    const { orte: liste } = JSON.parse(orte) as {
      orte: { figuren: { kennung: string; sprite?: string }[] }[];
    };
    const figuren = liste.flatMap((o) => o.figuren);
    for (const [person, regeln] of Object.entries(saetze))
      for (const name of regeln.flatMap((r) => r.immer))
        expect(figuren.find((f) => f.kennung.endsWith(`.${name}`))?.sprite).toBe(
          `figuren/${person}.png`,
        );
  });

  it("das offene Gespräch gilt vor dem Spielstand", () => {
    verbindePortraetsaetze(() => ({ ohrempfaengerGefunden: false }));
    expect(portraetsatzJetzt("nova")).toBeNull();
    expect(portraetsatzJetzt("nova", { ohrempfaengerGefunden: true })).toBe("novaPullover");
  });

  it("jede Bedingung nutzt Variablen, die es in den Dialogen gibt, jeder Sprecher spricht", () => {
    const ink = readdirSync(DIALOGE)
      .map((d) => readFileSync(new URL(d, DIALOGE), "utf8"))
      .join("\n");
    for (const [sprecher, regeln] of Object.entries(saetze)) {
      expect(ink).toMatch(new RegExp(`#sprecher:${sprecher}\\b`));
      for (const { wenn } of regeln)
        for (const name of wenn.match(/[A-Za-z_]\w*/g) ?? [])
          if (!["und", "oder", "nicht", "true", "false"].includes(name))
            expect(ink).toMatch(new RegExp(`^VAR ${name} =`, "m"));
    }
  });
});

describe("andererBogenFuer", () => {
  it("Kleidung und Rivalin auf der Karte, in Erinnerungen keine andere Kleidung", () => {
    const vars = { endeAkt3Gesehen: true, rivalin: true };
    const heute = andererBogenFuer(vars, false);
    expect(heute("nova", "figuren/nova.png")).toBe("figuren/nova-pullover.png");
    expect(heute("victor", "figuren/victor.png")).toBe("figuren/victoria.png");
    expect(heute("juno", "figuren/juno.png")).toBeNull();
    const damals = andererBogenFuer(vars, true);
    expect(damals("nova", "figuren/nova.png")).toBeNull();
    expect(damals("victor", "figuren/victor.png")).toBe("figuren/victoria.png");
  });
});

describe("Suche der Bilder", () => {
  const da = new Set<string>();
  beforeEach(() => {
    vi.resetModules();
    vi.doMock("../paket/paketlader", () => ({
      beiPaketAenderung: () => () => undefined,
      liesPaketJson: () => Promise.resolve({ spalten: 3, zeilen: 2 }),
      paketdateiAlsAdresse: (p: string) => Promise.reject(new Error(p)),
      paketdateiAlsAdresseOderNull: (p: string) => Promise.resolve(da.has(p) ? p : null),
    }));
  });
  afterEach(() => vi.doUnmock("../paket/paketlader"));

  const adresse = async (satz: string | null) =>
    (await (await import("../dialog/portraetsuche")).suchePortraet("nova", "bitter", satz))
      ?.adresse;

  it("ohne Bild des Satzes bleibt das heutige Porträt, mit Bild gilt der Satz", async () => {
    da.add("portraets/blatt/nova.png");
    expect(await adresse("novaPullover")).toBe("portraets/blatt/nova.png");
    vi.resetModules();
    da.add("portraets/blatt/nova-pullover.png");
    expect(await adresse("novaPullover")).toBe("portraets/blatt/nova-pullover.png");
    expect(await adresse(null)).toBe("portraets/blatt/nova.png");
  });
});
