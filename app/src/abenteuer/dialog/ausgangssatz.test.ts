/**
 * Sätze nach verlorenen und gewonnenen Partien an den echten Dialogen (Prüfrunde 25.12.2026): Was die
 * Figur behauptet, stand auch auf dem Brett. Warum: Nach dem Aufgeben sagte Jo „Mein König war zuerst
 * oben“, Priya „Meine sind alle weg!“, und Jojo rief nach einem Matt „Zeit ist um!“.
 * Die Hülle setzt `ausgang…` und `ende…` (regeln/dialogvariablen.ts).
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Wirkungen } from "./geschichte";

/** `wahr`: Endeart, bei der die Behauptung stimmt; `anders`: eine, bei der sie falsch wäre. */
type Fall = readonly [
  datei: string,
  knoten: string,
  begegnung: string,
  ausgang: string,
  wahr: string,
  anders: string,
  de: RegExp,
  en: RegExp,
];
const FAELLE: readonly Fall[] = [
  [
    "cedar-creek-bibliothek",
    "dex_atom_danach",
    "CedarCreekAtomschach",
    "niederlage",
    "variante",
    "matt",
    /zu nah dran/,
    /too close/,
  ],
  [
    "weg-maple-cedar",
    "drache_danach",
    "WegMapleCedarDrache",
    "niederlage",
    "matt",
    "aufgabe",
    /war mein Drache stärker/,
    /my dragon was stronger/,
  ],
  [
    "cedar-creek-aussen",
    "zwillinge_raeuber_danach",
    "CedarCreekRaeuberschach",
    "niederlage",
    "variante",
    "aufgabe",
    /Alles weg/,
    /All gone/,
  ],
  [
    "maple-falls-park",
    "jo_koenigsrennen_danach",
    "MapleFallsKoenigsrennen",
    "niederlage",
    "variante",
    "aufgabe",
    /zuerst oben/,
    /got to the top first/,
  ],
  [
    "weg-desert-summit",
    "earl_koenigsrennen_danach",
    "WegDesertSummitKoenigsrennen",
    "niederlage",
    "variante",
    "aufgabe",
    /war schneller/,
    /was faster/,
  ],
  [
    "desert-springs-garage",
    "dot_koenigsrennen_danach",
    "DesertSpringsKoenigsrennen",
    "niederlage",
    "variante",
    "aufgabe",
    /war schneller/,
    /was faster/,
  ],
  [
    "ironwood-kantine",
    "priya_raeuberschach_danach",
    "IronwoodRaeuberschach",
    "niederlage",
    "variante",
    "aufgabe",
    /alle weg/,
    /all gone/,
  ],
  [
    "pinewood-camp-aussen",
    "ezra_raeuberschach_danach",
    "PinewoodCampRaeuberschach",
    "niederlage",
    "variante",
    "aufgabe",
    /zu gut aufgepasst/,
    /too much attention/,
  ],
  [
    "silicon-bay-akademie",
    "theo_atomschach_danach",
    "SiliconBayAtomschach",
    "niederlage",
    "variante",
    "matt",
    /alles fliegt/,
    /everything blows up/,
  ],
  [
    "weg-summit-crossroads",
    "bell_atomschach_danach",
    "WegSummitCrossroadsAtomschach",
    "niederlage",
    "variante",
    "aufgabe",
    /alles fliegt/,
    /everything blows up/,
  ],
  [
    "weg-ghost-capital",
    "abe_koenigderhuegel_danach",
    "WegGhostCapitalKoenigDerHuegel",
    "niederlage",
    "variante",
    "matt",
    /zuerst in der Mitte/,
    /center first/,
  ],
  [
    "weg-pinewood-ghost",
    "juniper_dreischach_danach",
    "WegPinewoodGhostDreischach",
    "niederlage",
    "variante",
    "matt",
    /drittes Echo\. Dein/,
    /third echo\. Your/,
  ],
  [
    "weg-crossroads-pinewood-blindabend",
    "wendell_danach",
    "WegCrossroadsPinewoodBlindWendell",
    "sieg",
    "matt",
    "zeit",
    /^Matt\./,
    /^Mate\./,
  ],
  [
    "weg-riverton-ironwood",
    "waerterhaus_ende",
    "WegRivertonIronwoodEli",
    "niederlage",
    "matt",
    "zeit",
    /Dein König liegt/,
    /Your king is down/,
  ],
  [
    "capital-arena-halle",
    "nach_dem_finale",
    "CapitalArenaFinale",
    "niederlage",
    "aufgabe",
    "zeit",
    /legst deinen König um/,
    /tip over your king/,
  ],
  [
    "bullies",
    "jojo_nachher",
    "BullyJojo",
    "niederlage",
    "zeit",
    "matt",
    /Zeit ist um/,
    /Time's up/,
  ],
  // Nebenquests nach Niederlage und Remis (26.12.2026).
  [
    "desert-springs-garage",
    "dot_nach_fernpartie",
    "DesertSpringsDotFernpartie",
    "niederlage",
    "matt",
    "aufgabe",
    /bis zum Schluss/,
    /to the end/,
  ],
  // Pflichtpartien (26.12.2026): Matt ist kein Remisangebot, Aufgeben kein „zu Ende gespielt“.
  [
    "ghost-town-saloon",
    "victor_nach_fernpartie",
    "GhostTownFernpartie",
    "niederlage",
    "matt",
    "vereinbart",
    /Matt\./,
    /Checkmate\./,
  ],
  [
    "ironwood-kantine",
    "mama_nach_partie",
    "IronwoodMama",
    "niederlage",
    "matt",
    "aufgabe",
    /zu Ende gespielt/,
    /played it to the end/,
  ],
  [
    "capital-arena-halle",
    "bea",
    "CapitalArenaRunde1",
    "niederlage",
    "matt",
    "aufgabe",
    /nie auf/,
    /never give up/,
  ],
];

/** Sätze, die eine lange Partie voraussetzen: Knoten, Begegnung, Satz (de, en), kurze Zugzahl. */
const LAENGEN: readonly (readonly [string, string, string, RegExp, RegExp, number])[] = [
  [
    "maple-falls-clubraum",
    "sam_partie_danach",
    "MapleFallsSamPartie",
    /gut angefangen/,
    /started well/,
    5,
  ],
  [
    "cedar-creek-bibliothek",
    "dex_partie_danach",
    "CedarCreekDexPartie",
    /Ab da/,
    /From there on/,
    5,
  ],
  ["clubpartien", "theo_partie_danach", "SiliconBayTheoPartie", /Mittelspiel/, /middlegame/, 5],
  ["clubpartien", "nova_partie_danach", "SiliconBayNovaPartie", /dritte Falle/, /third trap/, 5],
  ["clubpartien", "remy_partie_danach", "PortDelacroixRemyPartie", /Angriff/, /attack/, 5],
  ["clubpartien", "lou_partie_danach", "PortDelacroixLouPartie", /Läufer/, /bishop/, 5],
  ["clubpartien", "tomas_partie_danach", "DesertSpringsTomasPartie", /opfert/, /sacrifice/, 5],
  [
    "clubpartien",
    "kit_partie_danach",
    "SummitCityKitPartie",
    /Zähl die Felder/,
    /count the squares/,
    5,
  ],
  [
    "clubpartien",
    "haraldsen_partie_danach",
    "SummitCityHaraldsenPartie",
    /Freibauern/,
    /passed pawn/,
    5,
  ],
  ["capital-arena-halle", "marcus", "CapitalArenaRunde2", /drei Züge/, /three moves/, 5],
];

/** Alle Zeilen bis zur ersten Wahl. */
function sprich(
  sprache: string,
  f: readonly string[] | Fall,
  ende: string,
  zuege = 0,
  siege = 1,
): string {
  const [datei, knoten, name, ausgang] = f as Fall;
  const pfad = `../../../../inhalte/abenteuer/dialoge/${sprache}/${datei}.ink`;
  const roh = readFileSync(new URL(pfad, import.meta.url), "utf8");
  const quelle = new Compiler(roh, new CompilerOptions(null, [], true)).Compile().ToJson() ?? "";
  const wirkungen = new Proxy<Wirkungen>({} as Wirkungen, { get: () => () => undefined });
  const variablen = {
    [`ausgang${name}`]: ausgang,
    [`ende${name}`]: ende,
    [`siege${name}`]: siege,
    [`zuege${name}`]: zuege,
  };
  const geschichte = new Geschichte(quelle, wirkungen, variablen, "Kim");
  geschichte.starte(knoten);
  const zeilen: string[] = [];
  for (let s = geschichte.weiter(); s.art === "zeile"; s = geschichte.weiter())
    zeilen.push(s.zeile.text);
  return zeilen.join(" ");
}

describe.each(FAELLE)("%s.%s", (...f) => {
  const [, , , , wahr, anders, de, en] = f;
  it("behauptet nur, was auf dem Brett geschah (de und en)", () => {
    for (const [sprache, satz] of [
      ["de", de],
      ["en", en],
    ] as const) {
      expect(sprich(sprache, f, wahr)).toMatch(satz);
      const sonst = sprich(sprache, f, anders);
      expect(sonst).not.toMatch(satz);
      expect(sonst.length).toBeGreaterThan(10);
    }
  });
});

describe.each(LAENGEN)("%s.%s nach kurzer Niederlage", (datei, knoten, name, de, en, kurz) => {
  it("spricht nicht von einer langen Partie (de und en)", () => {
    const f = [datei, knoten, name, "niederlage"];
    for (const [sprache, satz] of [
      ["de", de],
      ["en", en],
    ] as const) {
      expect(sprich(sprache, f, "matt", 40)).toMatch(satz);
      const sonst = sprich(sprache, f, "aufgabe", kurz);
      expect(sonst).not.toMatch(satz);
      expect(sonst.length).toBeGreaterThan(10);
    }
  });
});

// Durchsicht der Remis-Äste (26.12.2026): Ab Akt 3 zählt gegen die Rätselsteller nur ein Sieg (quests.json).
const NUR_SIEG: readonly (readonly [string, string, RegExp, RegExp])[] = [
  ["nova", "SiliconBayNovaPartie", /schlagen/, /beat me/],
  ["remy", "PortDelacroixRemyPartie", /schlagen/, /beat me/],
  ["lou", "PortDelacroixLouPartie", /schlägst/, /beat me/],
  ["tomas", "DesertSpringsTomasPartie", /gewinnst/, /to win/],
  ["dot", "DesertSpringsDotPartie", /einen Sieg/, /a win/],
  ["kit", "SummitCityKitPartie", /gewinnst/, /to win/],
  ["haraldsen", "SummitCityHaraldsenPartie", /schlagen/, /beat me/],
];

describe.each(NUR_SIEG)("%s nach einem Remis", (figur, name, de, en) => {
  it("sagt, dass ein Sieg fehlt, außer es gab schon einen (de und en)", () => {
    const f = ["clubpartien", `${figur}_partie_danach`, name, "remis"];
    expect(sprich("de", f, "patt", 40, 0)).toMatch(de);
    expect(sprich("en", f, "patt", 40, 0)).toMatch(en);
    expect(sprich("de", f, "patt", 40, 1)).not.toMatch(de);
    expect(sprich("en", f, "patt", 40, 1)).not.toMatch(en);
  });
});

it("Ambrose lobt nach einem kurzen Remis gegen Ward keinen Rechenfehler von ihr", () => {
  const f = ["summit-city-huette", "ward_kurze_partie", "SummitCityClubkampf", "remis"];
  expect(sprich("de", f, "patt", 10)).not.toMatch(/verrechnet/);
  expect(sprich("en", f, "patt", 10)).not.toMatch(/miscalculated/);
});
