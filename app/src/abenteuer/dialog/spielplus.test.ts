/**
 * Ambrose bemerkt das „Neue Spiel+“ einmal (maple-falls-dachboden.ink, Knoten ambrose_erwacht):
 * Im zweiten Durchlauf sagt er bei der ersten Begegnung einen Satz dazu, im ersten nicht.
 *
 * Warum: Die Dialogvariable `durchlauf` setzt regeln/durchlauf.ts beim Anlegen des Durchlaufs;
 * Ink kennt sie mit Vorgabe 1. Der Test prüft beide Sprachen, damit die englische Fassung den Satz
 * nicht verliert (Wunsch des Auftrags: englische Texte gleich mit).
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Wirkungen } from "./geschichte";

/** Höchstens so viele Schritte, bis die erste Partie beginnt. */
const MAX_SCHRITTE = 60;
/** Der Satz in beiden Sprachen (Anfang). */
const SATZ = { de: "Seltsam. Mir ist", en: "Strange. I feel" } as const;

/** Spielt ambrose_erwacht mit dem Durchlauf durch und sammelt Ambroses Zeilen. */
function zeilenVonAmbrose(sprache: keyof typeof SATZ, durchlauf?: number): string[] {
  const datei = new URL(
    `../../../../inhalte/abenteuer/dialoge/${sprache}/maple-falls-dachboden.ink`,
    import.meta.url,
  );
  const json =
    new Compiler(readFileSync(datei, "utf8"), new CompilerOptions(null, [], true))
      .Compile()
      .ToJson() ?? "";
  const wirkungen = new Proxy<Wirkungen>({} as Wirkungen, { get: () => () => undefined });
  const variablen: Record<string, number> = durchlauf === undefined ? {} : { durchlauf };
  const geschichte = new Geschichte(json, wirkungen, variablen, "Kim");
  geschichte.starte("ambrose_erwacht");
  const zeilen: string[] = [];
  for (let i = 0; i < MAX_SCHRITTE; i++) {
    const schritt = geschichte.weiter();
    if (schritt.art === "ende") break;
    if (schritt.art === "zeile") zeilen.push(schritt.zeile.text);
    if (schritt.art === "wahl") geschichte.waehle(0);
  }
  return zeilen;
}

describe("Ambrose und das Neue Spiel+", () => {
  for (const sprache of ["de", "en"] as const) {
    it(`sagt den Satz nur ab dem zweiten Durchlauf (${sprache})`, () => {
      const zaehle = (zeilen: string[]) => zeilen.filter((z) => z.startsWith(SATZ[sprache])).length;
      expect(zaehle(zeilenVonAmbrose(sprache))).toBe(0);
      expect(zaehle(zeilenVonAmbrose(sprache, 1))).toBe(0);
      expect(zaehle(zeilenVonAmbrose(sprache, 2))).toBe(1);
    });
  }
});
