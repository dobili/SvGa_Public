/**
 * Prüft „Erste Schritte“: Jede Aufgabe ist lösbar, die Gangarten stimmen, der Stand wird gemerkt.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import de from "../../i18n/de.json";
import en from "../../i18n/en.json";
import { LEKTIONEN, type Lektionsaufgabe } from "./lektionen";
import {
  beweglicheFelder,
  kuerzesterWeg,
  lektionsziele,
  lektionszug,
  sterneVon,
} from "./lektionszug";
import { geschaffteLektionen, merkeLektion, naechsteLektion } from "./kursstand";

/** Alle Züge einer Zugaufgabe, die sie lösen, als „von-nach“. */
function loesungen(aufgabe: Lektionsaufgabe): string[] {
  const stand = { fen: aufgabe.fen, offen: sterneVon(aufgabe) };
  return beweglicheFelder(aufgabe.fen).flatMap((von) =>
    lektionsziele(aufgabe.fen, von)
      .filter((nach) => lektionszug(aufgabe, stand, von, nach)?.geloest)
      .map((nach) => `${von}-${nach}`),
  );
}

describe("Erste Schritte: Aufgaben", () => {
  for (const { kennung, aufgaben } of LEKTIONEN) {
    aufgaben.forEach((aufgabe, i) => {
      it(`${kennung} ${i + 1} ist lösbar`, () => {
        if (aufgabe.art === "sammeln") expect(kuerzesterWeg(aufgabe)).not.toBeNull();
        else expect(loesungen(aufgabe).length).toBeGreaterThan(0);
      });
    });
  }

  it("jede genannte Lösung einer Liste ist ein erlaubter Zug", () => {
    const listen = LEKTIONEN.flatMap((l) => l.aufgaben).flatMap((a) =>
      a.art === "zug" && a.zuege ? [{ a, anzahl: a.zuege.length }] : [],
    );
    for (const { a, anzahl } of listen) expect(loesungen(a), a.fen).toHaveLength(anzahl);
  });

  it("jede Aufgabe hat ihren Text auf Deutsch und Englisch", () => {
    for (const { kennung, aufgaben } of LEKTIONEN) {
      const schluessel = [
        `ersteschritte.${kennung}`,
        `ersteschritte.${kennung}.regel`,
        ...aufgaben.map((_, i) => `ersteschritte.${kennung}.${i + 1}`),
        // Wo ein erlaubter Zug falsch sein kann, sagt ein Satz, woran es liegt.
        ...aufgaben.flatMap((a, i) =>
          a.art === "zug" && a.ziel !== "ausSchach"
            ? [`ersteschritte.${kennung}.${i + 1}.falsch`]
            : [],
        ),
      ];
      for (const s of schluessel) {
        expect(de, s).toHaveProperty([s]);
        expect(en, s).toHaveProperty([s]);
      }
    }
  });
});

describe("Erste Schritte: Züge", () => {
  it("ein Bauer, der am Stern vorbeizieht, meldet es statt stumm hängen zu bleiben", () => {
    const aufgabe = LEKTIONEN.find((l) => l.kennung === "bauer")?.aufgaben[1];
    if (aufgabe?.art !== "sammeln") throw new Error("Bauer, Aufgabe 2 fehlt");
    const stand = { fen: aufgabe.fen, offen: aufgabe.sterne };
    expect(lektionszug(aufgabe, stand, "e2", "e3")?.fehler).toBe("vorbei");
    expect(lektionszug(aufgabe, stand, "e2", "f3")?.fehler).toBe("vorbei");
    expect(lektionszug(aufgabe, stand, "e2", "d3")?.geloest).toBe(true);
  });

  it("in der zweiten Rochadestellung ist die kurze Rochade verboten, wie es der Text sagt", () => {
    const aufgabe = LEKTIONEN.find((l) => l.kennung === "rochade")?.aufgaben[1];
    if (!aufgabe) throw new Error("Rochadestellung fehlt");
    const ziele = lektionsziele(aufgabe.fen, "e1");
    expect(ziele).not.toContain("g1");
    expect(loesungen(aufgabe)).toEqual(["e1-c1"]);
  });

  it("der König meidet angegriffene Felder (Abb. 0.4)", () => {
    const ziele = lektionsziele("4r3/8/8/8/3K4/8/8/8 w - - 0 1", "d4");
    expect([...ziele].sort()).toEqual(["c3", "c4", "c5", "d3", "d5"]);
  });

  it("der Bauer zieht vom Startfeld zwei Felder und schlägt schräg (Abb. 0.9)", () => {
    const ziele = lektionsziele("8/8/8/8/8/3p1p2/4P3/8 w - - 0 1", "e2");
    expect([...ziele].sort()).toEqual(["d3", "e3", "e4", "f3"]);
  });

  it("Df7 in der dritten Mattaufgabe ist patt, Df8 matt", () => {
    const aufgabe = LEKTIONEN.find((l) => l.kennung === "matt")?.aufgaben[2];
    if (!aufgabe) throw new Error("Aufgabe fehlt");
    const stand = { fen: aufgabe.fen, offen: [] };
    expect(lektionszug(aufgabe, stand, "f2", "f7")?.fehler).toBe("patt");
    expect(lektionszug(aufgabe, stand, "f2", "f8")?.geloest).toBe(true);
  });

  it("der Bauer auf a8 wird zur Dame", () => {
    const aufgabe = LEKTIONEN.find((l) => l.kennung === "bauer")?.aufgaben[2];
    if (!aufgabe) throw new Error("Aufgabe fehlt");
    const ergebnis = lektionszug(aufgabe, { fen: aufgabe.fen, offen: ["a8"] }, "a7", "a8");
    expect(ergebnis?.fen.startsWith("Q3k3/")).toBe(true);
    expect(ergebnis?.geloest).toBe(true);
  });

  it("ein Zug gegen die Gangart zählt nicht", () => {
    const aufgabe = LEKTIONEN[0]?.aufgaben[0];
    if (!aufgabe) throw new Error("Aufgabe fehlt");
    expect(lektionszug(aufgabe, { fen: aufgabe.fen, offen: ["a7"] }, "a2", "b3")).toBeNull();
  });
});

describe("Erste Schritte: Stand", () => {
  beforeEach(() => {
    const ablage = new Map<string, string>();
    const localStorage = {
      getItem: (k: string) => ablage.get(k) ?? null,
      setItem: (k: string, w: string) => ablage.set(k, w),
    };
    vi.stubGlobal("window", { localStorage });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("merkt Lektionen in Kursreihenfolge und nennt die nächste", () => {
    expect(naechsteLektion()).toBe("turm");
    merkeLektion("dame");
    merkeLektion("turm");
    expect(geschaffteLektionen()).toEqual(["turm", "dame"]);
    expect(naechsteLektion()).toBe("laeufer");
  });

  it("nach der letzten Lektion ist nichts mehr offen", () => {
    for (const { kennung } of LEKTIONEN) merkeLektion(kennung);
    expect(naechsteLektion()).toBeNull();
  });
});
