/**
 * Das Buch als Preis nach dem Finale (Wunsch des Autors, 28.12.2026): Jeder, der das Finale gespielt
 * hat, bekommt es zu sehen, bei Sieg, Remis und Niederlage (capital-arena-halle.ink, preisbuch). Der
 * Wanderer lässt sein eigenes Exemplar signieren (capital-arena-aussen.ink, wanderer_buch).
 * Geprüft sind auch Spielstände von vorher: Wer das Buch schon vom Wanderer hat, bekommt kein zweites.
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Dialogvariablen, type Wirkungen } from "./geschichte";

const still = new Proxy<Wirkungen>({} as Wirkungen, { get: () => () => undefined });
/** Mehr Schritte hat keins der Gespräche (Schutz vor einer Endlosschleife). */
const HOECHSTENS = 80;
const SPRACHEN = ["de", "en"];
const VORBEI = { arenaGesehen: true, vorrundeGeschafft: true, aussageGesehen: true, amplatz: true };
const GESPIELT = { ausgangCapitalArenaHalbfinale: "sieg", ausgangCapitalArenaFinale: "niederlage" };

/** Die gezeigten Bilder und Wahlen eines Gesprächs (Wahlen immer mit der ersten Antwort). */
function spiele(sprache: string, datei: string, knoten: string, variablen: Dialogvariablen) {
  const pfad = `../../../../inhalte/abenteuer/dialoge/${sprache}/${datei}.ink`;
  const ink = readFileSync(new URL(pfad, import.meta.url), "utf8");
  const json = new Compiler(ink, new CompilerOptions(null, [], true)).Compile().ToJson() ?? "";
  const geschichte = new Geschichte(json, still, variablen, "Kim");
  geschichte.starte(knoten);
  const bilder: string[] = [];
  let wahlen = 0;
  for (let i = 0; i < HOECHSTENS; i++) {
    const schritt = geschichte.weiter();
    if (schritt.art === "ende") return { bilder, wahlen };
    if (schritt.art === "wahl") {
      wahlen++;
      geschichte.waehle(0);
    } else bilder.push(schritt.zeile.tags.bild ?? schritt.zeile.tags.szenenbild ?? "");
  }
  throw new Error(`${datei}.${knoten} endet nicht`);
}

describe.each(SPRACHEN)("Das Buch als Preis (%s)", (sprache) => {
  it.each(["sieg", "remis", "niederlage"])("Siegerehrung nach %s zeigt das Buch", (ausgang) => {
    const v = { ausgangCapitalArenaFinale: ausgang };
    const { bilder } = spiele(sprache, "capital-arena-halle", "finale_lauf", v);
    // Ein Szenenbild bleibt über mehrere Zeilen stehen; gezählt wird, wie oft es neu erscheint.
    const neu = bilder.filter((b, i) => b === "buchpreis" && bilder[i - 1] !== b);
    expect(neu).toHaveLength(1);
    expect(bilder.at(-1)).not.toBe("buchpreis");
  });

  const beiDerLeiterin = (mehr: Dialogvariablen) =>
    spiele(sprache, "capital-arena-halle", "turnierleiterin", {
      ...VORBEI,
      ...GESPIELT,
      finaleBesprochen: true,
      ...mehr,
    }).bilder.includes("buchpreis");

  it("alter Spielstand: Die Turnierleiterin reicht es nach, aber nie doppelt", () => {
    expect(beiDerLeiterin({})).toBe(true);
    expect(beiDerLeiterin({ preisbuchErhalten: true })).toBe(false);
    expect(beiDerLeiterin({ buchGeschenkt: true })).toBe(false);
    expect(beiDerLeiterin({ buchGeschenkt: true, buchSigniert: true })).toBe(true);
  });

  it("der Wanderer lässt sein Exemplar signieren", () => {
    const v = { ...GESPIELT, wandererSeitenZurueck: 13, preisbuchErhalten: true };
    const { bilder, wahlen } = spiele(sprache, "capital-arena-aussen", "wanderer", v);
    expect(bilder).toContain("sammlungWanderer");
    expect(wahlen).toBe(1);
  });
});
