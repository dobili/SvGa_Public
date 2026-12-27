/**
 * Varianten schon in Akt 1 (Wunsch des Autors, 27.12.2026), an den echten Dialogen: Odette bringt den
 * Drachen bei, die Zwillinge das Räuberschach, Dex das Atomschach, Jo das Königsrennen gleich beim Kennenlernen. Wer sie
 * kennt, verliert später nichts: Das Drachenfest in Summit City und Priya in Ironwood erkennen es an.
 * Warum: Vorher übersprang ein gelernter Drache die Szene des Mädchens am Brunnen, und Tilly sagt
 * danach „das Mädchen, das dir die Regel erklärt hat“.
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Dialogvariablen, type Wirkungen } from "./geschichte";

/** Alle Zeilen und die Wahlen am Ende; `antworten` wählt der Reihe nach nach Textmuster. */
function sprich(
  sprache: string,
  datei: string,
  knoten: string,
  variablen: Dialogvariablen,
  antworten: readonly RegExp[] = [],
): { text: string; wahlen: string[] } {
  const pfad = `../../../../inhalte/abenteuer/dialoge/${sprache}/${datei}.ink`;
  const roh = readFileSync(new URL(pfad, import.meta.url), "utf8");
  const quelle = new Compiler(roh, new CompilerOptions(null, [], true)).Compile().ToJson() ?? "";
  const still = new Proxy<Wirkungen>({} as Wirkungen, { get: () => () => undefined });
  const geschichte = new Geschichte(quelle, still, variablen, "Kim");
  geschichte.starte(knoten);
  const zeilen: string[] = [];
  const offen = [...antworten];
  for (;;) {
    const s = geschichte.weiter();
    if (s.art === "zeile") zeilen.push(s.zeile.text);
    else if (s.art === "ende") return { text: zeilen.join(" "), wahlen: [] };
    else {
      const texte = [...s.wahlen];
      const muster = offen.shift();
      if (!muster) return { text: zeilen.join(" "), wahlen: texte };
      const stelle = texte.findIndex((t) => muster.test(t));
      expect(stelle, `${muster} in ${texte.join(" | ")}`).toBeGreaterThanOrEqual(0);
      geschichte.waehle(stelle);
    }
  }
}

const SPRACHEN = ["de", "en"] as const;

describe("Varianten in Akt 1", () => {
  it.each(SPRACHEN)("Jo bietet Königsrennen schon beim Kennenlernen an (%s)", (sprache) => {
    const { wahlen } = sprich(sprache, "maple-falls-park", "skater_jo", {});
    expect(wahlen.join(" ")).toMatch(/Königsrennen|Racing Kings/);
    expect(wahlen).toHaveLength(3);
  });

  it.each(SPRACHEN)(
    "Odette erklärt den Drachen, Ambrose erst ab der Fährstelle (%s)",
    (sprache) => {
      const antworten = [/Drache|dragon/];
      const stand = { nadelMapleFalls: 1, begleiter: "juno" };
      const odette = (v: Dialogvariablen) =>
        sprich(sprache, "weg-maple-cedar", "ereignis_flohmarkt", { ...stand, ...v }, antworten);
      const hin = odette({});
      expect(hin.text).toMatch(/zieht wie eine Dame|moves like a queen/);
      expect(hin.text).toMatch(/Ich will auch einen|I want one too/);
      expect(hin.text).not.toMatch(/Zu meiner Zeit|In my day/);
      expect(odette({ faehrsteinGesehen: true }).text).toMatch(/Zu meiner Zeit|In my day/);
    },
  );

  it.each(SPRACHEN)("die Zwillinge bieten Räuberschach nur an ihrem Platz an (%s)", (sprache) => {
    const datei = "cedar-creek-aussen";
    const fragt = [/Wer hat|who won/, /Wie geht|How does/];
    const { text } = sprich(
      sprache,
      datei,
      "zwillinge",
      { amplatz: true, nadelMapleFalls: 1 },
      fragt,
    );
    expect(text).toMatch(/keine Figur mehr hat, gewinnt|out of pieces first wins/);
    const weg = sprich(sprache, datei, "zwillinge", { amplatz: false });
    expect(weg.wahlen).toEqual([]);
  });
});

describe("Räuberschach und Atomschach erst nach der ersten Clubnadel", () => {
  const dex = { dexGetroffen: true, reiheDexBestanden: true };
  it.each(SPRACHEN)("Dex lässt es erst dann krachen (%s)", (sprache) => {
    const ohne = sprich(sprache, "cedar-creek-bibliothek", "dex", dex);
    expect(ohne.wahlen).toEqual([]);
    const mit = sprich(sprache, "cedar-creek-bibliothek", "dex", { ...dex, nadelMapleFalls: 1 }, [
      /Zeig mal|Show me/,
    ]);
    expect(mit.text).toMatch(/fliegt der König mit|the king goes with it/);
  });

  it.each(SPRACHEN)("die Zwillinge holen vorher kein Brett heraus (%s)", (sprache) => {
    const { text } = sprich(sprache, "cedar-creek-aussen", "zwillinge", { amplatz: true }, [
      /Wer hat|who won/,
    ]);
    expect(text).not.toMatch(/Klappbrett|folding board/);
  });
});

describe("wer sie aus Akt 1 kennt, wird erkannt", () => {
  const VOM_FLOHMARKT = { varianteDracheGelernt: true, dracheVonOdette: true };
  const brunnen = (sprache: string, v: Dialogvariablen, a: readonly RegExp[] = []) =>
    sprich(sprache, "summit-city-aussen", "drachenfest", { ankunftSummitGesehen: true, ...v }, a);

  it.each(SPRACHEN)(
    "das Mädchen am Brunnen erzählt dann die Sage statt der Regel (%s)",
    (sprache) => {
      const { text } = brunnen(sprache, VOM_FLOHMARKT, [/Odette/]);
      expect(text).toMatch(/Wohnmobil|RV/);
      expect(text).toMatch(/Die Sage sagt|The legend says/);
      expect(text).not.toMatch(/zieht wie eine Dame|moves like a queen/);
      const danach = brunnen(sprache, { ...VOM_FLOHMARKT, drachenregelBrunnen: true });
      expect(danach.text).not.toMatch(/Die Sage sagt|The legend says/);
    },
  );

  it.each(SPRACHEN)(
    "ohne Odette und in alten Spielständen bleibt es, wie es war (%s)",
    (sprache) => {
      expect(brunnen(sprache, {}).text).toMatch(/zieht wie eine Dame|moves like a queen/);
      // Alter Stand: am Brunnen gelernt, drachenregelBrunnen gab es noch nicht.
      const alt = brunnen(sprache, { varianteDracheGelernt: true }).text;
      expect(alt).toMatch(/ein paar Tage|a few days off/);
    },
  );

  it.each(SPRACHEN)("Priya fragt einmal, von wem {held} Räuberschach kennt (%s)", (sprache) => {
    const priya = (v: Dialogvariablen) =>
      sprich(
        sprache,
        "ironwood-kantine",
        "priya_wahl",
        { varianteRaeuberschachGelernt: true, ...v },
        [/Räuberschach|Losing/],
      );
    const neu = priya({ raeuberVonZwillingen: true });
    expect(neu.wahlen.join(" ")).toMatch(/Zwillingen|twins/);
    const wieder = priya({ raeuberVonZwillingen: true, ausgangIronwoodRaeuberschach: "sieg" });
    expect(wieder.wahlen).toEqual([]);
  });

  it.each(SPRACHEN)("Theo und Bell wissen von Dex (%s)", (sprache) => {
    const dex = { varianteAtomschachGelernt: true, atomVonDex: true };
    const theo = sprich(sprache, "silicon-bay-akademie", "theo_alltag", dex);
    expect(theo.wahlen.join(" ")).toMatch(/Dex/);
    const bell = sprich(sprache, "weg-summit-crossroads", "bell_regel_erstmals", dex);
    expect(bell.text).toMatch(/Dex/);
    expect(bell.text).not.toMatch(/Theo/);
  });

  it.each(SPRACHEN)("Ezra erklärt Räuberschach nur, wem es neu ist (%s)", (sprache) => {
    const ezra = (v: Dialogvariablen) => sprich(sprache, "pinewood-camp-aussen", "ezra", v).text;
    expect(ezra({ varianteRaeuberschachGelernt: true })).not.toMatch(/Pflicht|compulsory/);
    expect(ezra({})).toMatch(/Pflicht|compulsory/);
  });
});
