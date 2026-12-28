/**
 * Wiedersehen vor der Capital Arena (capital-arena-aussen.ink, ankunft_zu_fuss): Mama staunt, dass alle
 * gekommen sind. Wer am Seeufer beim Weltschachtag war, hat Slick, Big Joe und Mrs. Okafor dort gerade
 * erst getroffen; dann freut sie sich, sie wiederzusehen.
 *
 * Warum (Befund des Autors, 28.12.2026): Nach dem Simultan am See klang die Ankunft, als hätte man die
 * Bekannten lange nicht gesehen.
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Wirkungen } from "./geschichte";

const still = new Proxy<Wirkungen>({} as Wirkungen, { get: () => () => undefined });
/** Mehr Schritte hat die Ankunft nicht (Schutz vor einer Endlosschleife). */
const HOECHSTENS = 60;

/** Was Mama bei der Ankunft sagt; Wahlen nimmt der Test immer mit der ersten Antwort. */
function mamasZeilen(sprache: string, weltschachtagErledigt: boolean): string[] {
  const datei = `../../../../inhalte/abenteuer/dialoge/${sprache}/capital-arena-aussen.ink`;
  const ink = readFileSync(new URL(datei, import.meta.url), "utf8");
  const json = new Compiler(ink, new CompilerOptions(null, [], true)).Compile().ToJson() ?? "";
  const variablen = { abeGetroffen: true, weltschachtagErledigt };
  const geschichte = new Geschichte(json, still, variablen, "Kim");
  geschichte.starte("ankunft_zu_fuss");
  const zeilen: string[] = [];
  for (let i = 0; i < HOECHSTENS; i++) {
    const schritt = geschichte.weiter();
    if (schritt.art === "ende") break;
    if (schritt.art === "wahl") geschichte.waehle(0);
    else if (schritt.zeile.tags.sprecher === "mutter") zeilen.push(schritt.zeile.text);
  }
  return zeilen;
}

describe("Wiedersehen vor der Arena", () => {
  it("ohne Weltschachtag staunt Mama, dass alle gekommen sind", () => {
    expect(mamasZeilen("de", false)).toEqual(["Sie sind alle gekommen."]);
    expect(mamasZeilen("en", false)).toEqual(["They all came."]);
  });

  it("nach dem Weltschachtag sieht sie sie wieder", () => {
    expect(mamasZeilen("de", true)).toEqual(["Da sind sie wieder. Und all die anderen auch."]);
    expect(mamasZeilen("en", true)).toEqual(["There they are again. And all the others, too."]);
  });
});
