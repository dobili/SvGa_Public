/** Tests des Tischgesprächs (docs/spiel/29_Tischgespraech.md): Ereignisse, Plan, Zufall, Rätsel. */
import { describe, expect, it } from "vitest";
import { leserzug, neuePartie, stellungen, ziehe, type Partie } from "../../spiel/partie";
import type { Partieverlauf } from "./partiemomente";
import { kenntSchach, tischereignis, trifftZu } from "./tischereignisse";
import {
  festerZufall,
  raetselsprecher,
  temperamentVon,
  TISCHREGELN,
  tischplan,
  zeilennummer,
} from "./tischgespraech";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Eine Partie aus SAN-Zügen; der Held spielt Weiß (oder `held`), die Züge wechseln sich ab. */
function verlaufAus(zuege: readonly string[], held: "white" | "black" = "white"): Partieverlauf {
  let partie: Partie | null = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: held,
      stufe: 3,
      uhr: null,
      ruecknahmeErlaubt: false,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 3, mittelspiel: 3, endspiel: 3 },
      gegner: "engine",
      bot: null,
      hilfen: { symbole: true, werkzeuge: true },
      gewertet: false,
    },
    "p",
    "2026-11-14T08:00:00.000Z",
  );
  zuege.forEach((san, i) => {
    const zug =
      (i % 2 === 0) === (held === "white")
        ? leserzug(san)
        : { ...leserzug(san), von: "engine" as const };
    partie = partie && ziehe(partie, zug);
  });
  if (!partie) throw new Error("Partie fehlt");
  const fertig: Partie = partie;
  return {
    fens: stellungen(fertig),
    vomHelden: fertig.zuege.map((z) => z.von === "leser"),
    held,
  };
}

describe("Ereignisse der Partie", () => {
  it("erkennt den ersten Zug des Gegners", () => {
    const v = verlaufAus(["e4", "e5"]);
    expect(tischereignis(v, 1)).toBeNull();
    expect(tischereignis(v, 2)).toBe("beginn");
  });

  it("erkennt Schach des Helden und Schlag einer Figur", () => {
    // 1. e4 e5 2. Sf3 Sc6 3. Lb5 a6 4. Lxc6 dxc6: Der Gegner schlägt den Läufer.
    const v = verlaufAus(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6"]);
    // Mitten im Abtausch zählt nur der Schlag: Der Vorsprung hält nicht (Befund 27.12.2026).
    expect(tischereignis(v, 7)).toBe("verliertFigur");
    expect(tischereignis(v, 8)).toBe("schlaegtFigur");
    const schach = verlaufAus(["e4", "f5", "Qh5+"]);
    expect(tischereignis(schach, 3)).toBe("schach");
  });

  it("schweigt zum Schach in Varianten ohne Schach (Räuberschach)", () => {
    const schach = verlaufAus(["e4", "f5", "Qh5+"]);
    expect(tischereignis({ ...schach, ohneSchach: true }, 3)).toBeNull();
    expect(kenntSchach("raeuberschach")).toBe(false);
    expect(kenntSchach("atomschach")).toBe(true);
    expect(kenntSchach(undefined)).toBe(true);
  });

  it("erkennt den Schlag einer Figur durch den Helden", () => {
    // Weiß liegt schon vorn (Dame gegen Springer) und schlägt den Springer: kein „vorne“ mehr.
    const v: Partieverlauf = {
      fens: ["4k3/8/8/3n4/8/8/8/3QK3 w - - 0 1", "4k3/8/8/3Q4/8/8/8/4K3 b - - 0 1"],
      vomHelden: [true],
      held: "white",
    };
    expect(tischereignis(v, 1)).toBe("verliertFigur");
  });

  it("erkennt die Rochade des Helden", () => {
    const v = verlaufAus(["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "O-O"]);
    expect(tischereignis(v, 7)).toBe("rochade");
  });

  it("wertet Rückstand und Vorsprung erst, wenn sie zwei Halbzüge später noch bestehen", () => {
    // Weiß stellt den Springer ein (Sg5? Dxg5); danach bleibt der Rückstand ohne neues Ereignis.
    const zuege = ["e4", "e5", "Nf3", "Qf6", "Ng5", "Qxg5", "d3", "Qf6", "Nc3", "a6"];
    const v = verlaufAus(zuege);
    expect(tischereignis(v, 6)).toBe("schlaegtFigur");
    expect(tischereignis(v, 7)).toBeNull();
    expect(tischereignis(v, 8)).toBe("hinten");
    expect(tischereignis(v, 10)).toBeNull();
    expect(tischereignis(verlaufAus(zuege, "black"), 8)).toBe("vorne");
  });

  it("schweigt mitten im Abtausch, der echte Rückstand danach zählt (Befund 27.12.2026)", () => {
    // Der Held hat Schwarz: 4. Lxc6 dxc6 ist ein Tausch, erst 6. Dxd8+ und 7. Sxe5 nehmen wirklich.
    const tausch = ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6"];
    const nachTausch = verlaufAus([...tausch, "dxc6", "O-O", "Bd6"], "black");
    for (let h = 1; h <= 10; h++) expect(tischereignis(nachTausch, h), `${h}`).not.toBe("hinten");
    // 5. 0-0 Lg4 6. h3 Dg5? 7. Sxg5 kostet die Dame für nichts: jetzt ist er da.
    const verlust = [...tausch, "dxc6", "O-O", "Bg4", "h3", "Qg5", "Nxg5", "h6", "hxg4", "a5"];
    const v = verlaufAus(verlust, "black");
    expect(tischereignis(v, 13)).toBe("schlaegtFigur");
    expect(tischereignis(v, 15)).toBe("hinten");
  });
});

describe("Ereignisse der Bullies", () => {
  it("„flaggt“ nur beim ersten Flaggzug einer Folge", () => {
    const v = verlaufAus(["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"]);
    const merkmale = [undefined, undefined, undefined, "flaggt", undefined, "flaggt"] as const;
    const mit = { ...v, merkmale };
    expect(trifftZu("flaggt", mit, 4)).toBe(true);
    expect(trifftZu("flaggt", mit, 6)).toBe(false);
    expect(trifftZu("flaggt", v, 4)).toBe(false);
  });

  it("„falle“ statt „hinten“, wenn ein Fallensteller früh eine Figur gewinnt", () => {
    // Weiß stellt den Springer ein (Sg5? Dxg5) im dritten Zug.
    const v = verlaufAus(["e4", "e5", "Nf3", "Qf6", "Ng5", "Qxg5", "d3", "Qf6"]);
    expect(tischereignis({ ...v, fallensteller: true }, 8)).toBe("falle");
    expect(tischereignis(v, 8)).toBe("hinten");
  });

  it("„falle“ nicht mehr nach dem zehnten Zug", () => {
    // Zehn ruhige Züge je Seite ohne Wiederholung, dann dieselbe Springerpanne.
    const ruhig = "a3 a6 h3 h6 b3 b6 g3 g6 c3 c6 d3 d6 Bb2 Bb7 Bg2 Bg7 Nd2 Nd7 Rb1 Rb8".split(" ");
    const v = verlaufAus([...ruhig, "e4", "e5", "Ngf3", "Qf6", "Ng5", "Qxg5", "d4", "Qf6"]);
    expect(v.fens).toHaveLength(29);
    expect(tischereignis({ ...v, fallensteller: true }, 28)).toBe("hinten");
  });

  it("„premove“ beim Vorauszug des Helden", () => {
    const v = verlaufAus(["e4", "e5", "Nf3"]);
    const mit = { ...v, merkmale: [undefined, undefined, "premove"] as const };
    expect(tischereignis(mit, 3)).toBe("premove");
    expect(tischereignis(v, 3)).toBeNull();
  });
});

describe("Plan des Tischgesprächs", () => {
  it("ist fest je Partie und hält Pause und Höchstzahl ein", () => {
    const zuege = ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6", "O-O", "f6"];
    const v = verlaufAus(zuege);
    const a = tischplan(v, "partie-1");
    expect(tischplan(v, "partie-1")).toEqual(a);
    const halbzuege = a.filter((z) => z.sprecher === "gegner").map((z) => z.halbzug);
    halbzuege.slice(1).forEach((h, i) => {
      expect(h - (halbzuege[i] ?? 0)).toBeGreaterThan(TISCHREGELN.pauseHalbzuege);
    });
    expect(halbzuege.length).toBeLessThanOrEqual(TISCHREGELN.hoechstens);
  });

  it("spricht beim Rückstand immer, nur nicht gleich nach einer anderen Zeile", () => {
    const v = verlaufAus(["e4", "e5", "Nf3", "Qf6", "Ng5", "Qxg5", "d3", "Qf6"]);
    for (let i = 0; i < 40; i++) {
      const plan = tischplan(v, `p${i}`);
      const pause = plan.some((z) => z.halbzug >= 4 && z.halbzug < 8);
      const hinten = plan.filter((z) => z.halbzug === 8).map((z) => z.ereignis);
      expect(hinten, `p${i}`).toEqual(pause ? [] : ["hinten"]);
    }
  });
});

describe("Zufall und Zeilenwahl", () => {
  it("gibt für gleiche Eingaben gleiche Zahlen in [0, 1)", () => {
    const z = festerZufall("p", "3:schach");
    expect(festerZufall("p", "3:schach")).toBe(z);
    expect(z).toBeGreaterThanOrEqual(0);
    expect(z).toBeLessThan(1);
  });

  it("trifft etwa die Wahrscheinlichkeit des Tischs", () => {
    const anzahl = 2000;
    const treffer = Array.from({ length: anzahl }, (_, i) => festerZufall("k", `${i}`)).filter(
      (z) => z < TISCHREGELN.chance,
    ).length;
    expect(treffer / anzahl).toBeGreaterThan(0.3);
    expect(treffer / anzahl).toBeLessThan(0.4);
  });

  it("zieht ohne Wiederholung, bis alle dran waren", () => {
    const nummern = [0, 1, 2, 3].map((n) => zeilennummer(4, n, "p", "g"));
    expect(new Set(nummern).size).toBe(4);
    expect(zeilennummer(4, 4, "p", "g")).toBe(nummern[0]);
    expect(zeilennummer(0, 0, "p", "g")).toBe(0);
  });
});

describe("Temperament", () => {
  it("nimmt die Angabe, sonst die Vorgabe der Rolle", () => {
    expect(temperamentVon({ rolle: "strasse" })).toBe("frech");
    expect(temperamentVon({ rolle: "clubchef" })).toBe("trocken");
    expect(temperamentVon({ rolle: "clubchef", temperament: "herzlich" })).toBe("herzlich");
  });
});

describe("Rätsel", () => {
  const lage = { kennung: "r", aufgabe: 2, falschInFolge: 1, gesprochenBei: null, ambroseDa: true };

  it("Ambrose spricht beim Hinweis und beim zweiten Fehler in Folge", () => {
    expect(raetselsprecher("hinweis", lage)).toBe("ambrose");
    expect(raetselsprecher("falsch", { ...lage, falschInFolge: 2 })).toBe("ambrose");
    expect(raetselsprecher("hinweis", { ...lage, ambroseDa: false })).toBeNull();
  });

  it("höchstens eine Zeile je Aufgabe, die Serie spricht immer", () => {
    expect(raetselsprecher("serie", lage)).toBe("steller");
    expect(raetselsprecher("serie", { ...lage, gesprochenBei: 2 })).toBeNull();
  });
});
