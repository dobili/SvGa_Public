/**
 * Tests für buchstelle.ts („Im Buch nachlesen“, Auftrag H): Fassung mit Buch, Buchstelle eines
 * Brettbeispiels, Abbildung und Kapitel. Dazu ein Datentest mit den echten Dateien: Jede Abbildung,
 * die ein Beispiel nennt, gibt es im Buch, und jedes Konzept außer „Springer“ und den Karten der
 * Kartenlehre ist ein Glossarbegriff.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { BrettbeispieleDesSchachAbenteuers } from "../../daten/generiert/abenteuer-brettbeispiele";
import type { Glossar, Glossareintrag, Kapitel } from "../../daten/laden";
import { abbildungDerStelle, buchstelle, buchVorhanden, kapitelDerAbbildung } from "./buchstelle";

function lies<T>(pfad: string): T {
  return JSON.parse(readFileSync(new URL(pfad, import.meta.url), "utf8")) as T;
}

const BEISPIELE = lies<BrettbeispieleDesSchachAbenteuers>(
  "../../../../inhalte/abenteuer/brettbeispiele.json",
);
const GLOSSAR = lies<Glossar>("../../../public/daten/de/a1/glossar.json");
const BEGRIFFE = new Set(GLOSSAR.eintraege.map((e) => e.begriff));
/** Beispiele, zu denen das Buch nichts hat (kein Glossareintrag, keine Abbildung): kein Knopf. */
// Ohne Buchstelle: Springerfarbe (Merkregel), Gästebuch (Gedächtnisstellung im Nachspiel),
// Königsrennen und Räuberschach (Schachvarianten, die das Buch nicht behandelt; Jo in Akt 1, Priya
// in Akt 2, 12.12.2026).
// Gangarten der Figuren aus Ambroses Regelerklärung (16.12.2026): Das Glossar hat keinen Eintrag
// für König, Dame usw., und die Abbildungen 0.4 bis 0.9 zeigen sie ohne Könige (keine legale
// Stellung für die Prüfung „gleiche Stellung“); Schach, Matt, Patt, Rochade, en passant und
// Umwandlung führen über ihren Glossarbegriff ins Buch.
const OHNE_BUCH = [
  "springerfarbe",
  "gaestebuch",
  "koenigsrennen",
  "raeuberschach",
  "regelKoenig",
  "regelDame",
  "regelTurm",
  "regelLaeufer",
  "regelSpringer",
  "regelBauer",
  "regelBauerSchlagen",
  // Die losen Seiten des Wanderers (19.12.2026): je eine Abbildung eines Kapitels, aber ohne Weg ins
  // Buch (Entscheidung vom 10.11.2026: kein Buchverweis); die Abbildung steht nur in funde.json.
  ...Array.from({ length: 13 }, (_, i) => `seite${String(i).padStart(2, "0")}`),
];

/**
 * Beispiele der Kartenlehre (anbindung/Kartenlehre.tsx, 6.12.2026) heißen wie ihre Karte, nicht wie
 * ein Glossarbegriff: Sie führen nur an ihre Abbildung (oder, wie die Vorgaben aus der
 * Grundstellung, nirgendwohin). Prüft, ob das Beispiel so eines ist.
 */
function kartenbeispielOhneBegriff(
  kennung: string,
  begriff: string,
  begriffe: Set<string>,
): boolean {
  return kennung.startsWith("karte") && !begriffe.has(begriff);
}

/** Ein Kartenbeispiel ohne Glossarbegriff führt genau an seine Abbildung. */
function pruefeKartenbeispiel(stelle: ReturnType<typeof buchstelle>, buch?: string): void {
  if (buch) expect(stelle).toEqual({ begriff: null, abbildung: buch });
  else expect(stelle).toBeNull();
}

function kapitel(nummer: number): Kapitel {
  return lies<Kapitel>(`../../../public/daten/de/a1/kap${String(nummer).padStart(2, "0")}.json`);
}

describe("buchVorhanden", () => {
  it("nur in der vollen Fassung; Chessfare allein und die Buch-App ohne Spiel nicht", () => {
    expect(buchVorhanden("voll")).toBe(true);
    expect(buchVorhanden("spiel")).toBe(false);
    expect(buchVorhanden("buch")).toBe(false);
  });
});

describe("buchstelle", () => {
  it("Gabel mit Abb. 7.2: Begriff und Abbildung", () => {
    expect(buchstelle({ konzept: "Gabel", buch: "7.2" }, BEGRIFFE)).toEqual({
      begriff: "Gabel",
      abbildung: "7.2",
    });
  });

  it("Spieß ohne Abbildung: nur der Begriff; Springer ohne beides: null", () => {
    expect(buchstelle({ konzept: "Spieß" }, BEGRIFFE)).toEqual({
      begriff: "Spieß",
      abbildung: null,
    });
    expect(buchstelle({ konzept: "Springer" }, BEGRIFFE)).toBeNull();
  });

  it("ohne Glossar (englische App, Laden fehlgeschlagen) bleibt die Abbildung", () => {
    expect(buchstelle({ konzept: "Gabel", buch: "7.2" }, new Set())).toEqual({
      begriff: null,
      abbildung: "7.2",
    });
  });
});

describe("Abbildung und Kapitel", () => {
  const spiess = GLOSSAR.eintraege.find((e) => e.begriff === "Spieß") as Glossareintrag;

  it("die Abbildung des Beispiels geht vor, sonst die erste des Begriffs", () => {
    expect(abbildungDerStelle({ begriff: "Spieß", abbildung: "7.6" }, spiess)).toBe("7.6");
    const erste = spiess.stellen.find((s) => s.abbildung)?.abbildung ?? null;
    expect(abbildungDerStelle({ begriff: "Spieß", abbildung: null }, spiess)).toBe(erste);
    expect(abbildungDerStelle({ begriff: null, abbildung: null }, null)).toBeNull();
  });

  it("Kapitel aus der Nummer", () => {
    expect(kapitelDerAbbildung("7.2")).toBe(7);
    expect(kapitelDerAbbildung("12.10")).toBe(12);
    expect(kapitelDerAbbildung("Abb")).toBeNull();
  });
});

describe("Daten: jedes Brettbeispiel führt an eine Stelle im Buch", () => {
  it.each(BEISPIELE.beispiele.map((b) => [b.kennung, b] as const))("%s", (kennung, b) => {
    const stelle = buchstelle(b, BEGRIFFE);
    if (OHNE_BUCH.includes(kennung)) {
      expect(stelle).toBeNull();
      return;
    }
    if (kartenbeispielOhneBegriff(kennung, b.konzept, BEGRIFFE)) {
      pruefeKartenbeispiel(stelle, b.buch);
      return;
    }
    expect(stelle?.begriff).toBe(b.konzept);
    if (b.buch) {
      const nummer = kapitelDerAbbildung(b.buch);
      expect(nummer).not.toBeNull();
      const ids = kapitel(nummer ?? 0).abbildungen.map((a) => a.id);
      expect(ids).toContain(b.buch);
    }
  });
});

describe("Englisch (Erweiterung H, 6.12.2026): konzeptEn findet den englischen Glossareintrag", () => {
  const englisch = lies<Glossar>("../../../public/daten/en/a1/glossar.json");
  const begriffeEn = new Set(englisch.eintraege.map((e) => e.begriff));
  it.each(BEISPIELE.beispiele.map((b) => [b.kennung, b] as const))("%s", (kennung, b) => {
    const stelle = buchstelle(b, begriffeEn);
    if (OHNE_BUCH.includes(kennung)) {
      expect(stelle).toBeNull();
      return;
    }
    if (kartenbeispielOhneBegriff(kennung, b.konzeptEn, begriffeEn)) {
      pruefeKartenbeispiel(stelle, b.buch);
      return;
    }
    expect(stelle?.begriff).toBe(b.konzeptEn);
  });
});
