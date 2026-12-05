/**
 * Der Dialog des Gegners des Tages am echten Ink (inhalte/abenteuer/dialoge/de/gegner-des-tages.ink,
 * Knoten herausforderung; Regeln in regeln/tagesgegner.ts): Jeder Kandidat fordert in eigener
 * Stimme heraus, „Gern.“ startet die Tagespartie, „Erst etwas anderes.“ vertagt bis zum nächsten
 * Ansprechen, nach der Partie nennt der Dialog den Preis oder bietet die nächste Partie an.
 * Wie in der App beginnt jedes Gespräch mit einer neuen Geschichte, nur die Variablen bleiben.
 * Regel: Kapitel 12, Trainingsmethodik (gegen stärkere Gegner spielen, aus Niederlagen lernen).
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { TAGESGEGNER_KANDIDATEN, TAGESVARIABLEN, figurDesGegners } from "../regeln/tagesgegner";
import { Geschichte, type Dialogvariablen, type Wirkungen } from "./geschichte";

const JSON_DER_DATEI =
  new Compiler(
    readFileSync(
      new URL("../../../../inhalte/abenteuer/dialoge/de/gegner-des-tages.ink", import.meta.url),
      "utf8",
    ),
    new CompilerOptions(null, [], true),
  )
    .Compile()
    .ToJson() ?? "";

const KNOTEN = "herausforderung";
const MAX_SCHRITTE = 40;
const GERN = "„Gern.“";
const SPAETER = "„Erst etwas anderes.“";
const NOCH_EINMAL = "„Noch einmal.“";
const TAG = "2026-12-05";

/** Ein Gespräch: Zeilen, Sprecher, Variablen danach, ob die Tagespartie begann, letzte Wahlen. */
interface Gespraech {
  readonly text: string;
  readonly sprecher: readonly string[];
  readonly variablen: Dialogvariablen;
  readonly partie: boolean;
  readonly wahlen: readonly string[];
}

/** Führt ein Gespräch; bei einer Auswahl die gewünschte Antwort, sonst die letzte. */
function spreche(variablen: Dialogvariablen, wahl: string | null): Gespraech {
  let partie = false;
  const wirkungen = new Proxy<Wirkungen>({} as Wirkungen, {
    get: (_ziel, name) => () => {
      if (name === "beginneTagespartie") partie = true;
    },
  });
  const geschichte = new Geschichte(JSON_DER_DATEI, wirkungen, variablen, "Kim");
  geschichte.starte(KNOTEN);
  const zeilen: string[] = [];
  const sprecher: string[] = [];
  let wahlen: readonly string[] = [];
  for (let i = 0; i < MAX_SCHRITTE; i++) {
    const schritt = geschichte.weiter();
    if (schritt.art === "ende") break;
    if (schritt.art === "zeile") {
      zeilen.push(schritt.zeile.text);
      sprecher.push(schritt.zeile.tags.sprecher ?? "");
      continue;
    }
    wahlen = schritt.wahlen;
    const index = wahl ? schritt.wahlen.indexOf(wahl) : -1;
    geschichte.waehle(index >= 0 ? index : schritt.wahlen.length - 1);
  }
  return { text: zeilen.join(" | "), sprecher, variablen: geschichte.variablen(), partie, wahlen };
}

/** Variablen wie beim Ansprechen des Gegners (useAusloeser.ts). */
function angesprochen(gegner: string): Dialogvariablen {
  return {
    abschiedGesehen: true,
    [TAGESVARIABLEN.figur]: figurDesGegners(gegner),
    [TAGESVARIABLEN.heute]: TAG,
  };
}

describe("Gegner des Tages: Dialog", () => {
  it.each(TAGESGEGNER_KANDIDATEN)("%s fordert in eigener Stimme heraus", (gegner) => {
    const g = spreche(angesprochen(gegner), GERN);
    expect(g.sprecher[0]).toBe(figurDesGegners(gegner));
    expect(g.partie).toBe(true);
    expect(g.wahlen).toEqual([GERN, SPAETER]);
    for (const art of ["sieg", "remis", "niederlage"]) {
      const danach = spreche(
        { ...angesprochen(gegner), [TAGESVARIABLEN.ausgang]: art, [TAGESVARIABLEN.muenzen]: 40 },
        null,
      );
      expect(danach.sprecher[0]).toBe(figurDesGegners(gegner));
    }
  });

  it("„Erst etwas anderes.“ vertagt bis zum nächsten Ansprechen", () => {
    const g = spreche(angesprochen(TAGESGEGNER_KANDIDATEN[0] ?? ""), SPAETER);
    expect(g.partie).toBe(false);
    expect(g.variablen[TAGESVARIABLEN.vertagt]).toBe(TAG);
  });

  it("nach dem Sieg nennt der Dialog den Preis und vergisst den Ausgang", () => {
    const gegner = TAGESGEGNER_KANDIDATEN[0] ?? "";
    const muenzen = spreche(
      { ...angesprochen(gegner), [TAGESVARIABLEN.ausgang]: "sieg", [TAGESVARIABLEN.muenzen]: 40 },
      null,
    );
    expect(muenzen.text).toContain("Dein Preis: 40 Münzen.");
    expect(muenzen.variablen[TAGESVARIABLEN.ausgang]).toBe("");
    expect(muenzen.partie).toBe(false);
    const karte = spreche(
      {
        ...angesprochen(gegner),
        [TAGESVARIABLEN.ausgang]: "sieg",
        [TAGESVARIABLEN.karte]: "kuehlerKopf",
      },
      null,
    );
    expect(karte.text).toContain("Dein Preis: die Karte „Kühler Kopf“.");
  });

  it("nach Niederlage oder Remis bietet der Dialog die nächste Partie an", () => {
    const gegner = TAGESGEGNER_KANDIDATEN[1] ?? "";
    for (const ausgang of ["niederlage", "remis", "abgebrochen"]) {
      const g = spreche(
        { ...angesprochen(gegner), [TAGESVARIABLEN.ausgang]: ausgang },
        NOCH_EINMAL,
      );
      expect(g.partie).toBe(true);
      expect(g.variablen[TAGESVARIABLEN.ausgang]).toBe("");
    }
  });
});
