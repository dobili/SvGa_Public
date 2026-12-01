/**
 * Tests für den Hinweis „Was jetzt?“ im Tagebuch (oberwelt/wasjetzt.ts): die Lücken zwischen den
 * Quests am ersten Tag in Maple Falls und, seit dem 1.12.2026, zwischen allen Hauptquests.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hatSpieltext } from "../texte/texte";
import { HAUPTLUECKEN, hauptluecke, wasJetzt } from "./wasjetzt";

interface Quest {
  readonly kennung: string;
  readonly haupt?: boolean;
  readonly start: { readonly art: string; readonly karte?: string };
}
const QUESTS = (
  JSON.parse(
    readFileSync(new URL("../../../../inhalte/abenteuer/quests.json", import.meta.url), "utf8"),
  ) as { quests: Quest[] }
).quests;

/** Im Club, alles bis einschließlich `bis` erledigt (Kennungen), nichts danach begonnen. */
const CLUB = { ersterAbendGesehen: true, ersteNachtGesehen: true, clubBeigetreten: true };
const erledigt = (...kennungen: string[]) =>
  kennungen.map((kennung) => ({ kennung, erledigt: true }));

describe("wasJetzt", () => {
  it("schweigt vor dem Abend mit Mama (dann läuft eine Quest)", () => {
    expect(wasJetzt({})).toBeNull();
  });

  it("schickt nach dem Abend zu Ambrose ins Zimmer", () => {
    expect(wasJetzt({ ersterAbendGesehen: true })).toBe("tagebuch.wasJetzt.ersteNacht");
  });

  it("schickt nach der Nacht zu Juno, dann in den Club", () => {
    const nacht = { ersterAbendGesehen: true, ersteNachtGesehen: true };
    expect(wasJetzt(nacht)).toBe("tagebuch.wasJetzt.juno");
    expect(wasJetzt({ ...nacht, junoGetroffen: true })).toBe("tagebuch.wasJetzt.club");
    expect(wasJetzt({ ...nacht, junoGetroffen: true, clubBeigetreten: true })).toBeNull();
  });

  it("zeigt nach der Versöhnung in Desert Springs nach Summit City (Durchlauf 1.12.2026)", () => {
    const quests = erledigt("portDelacroix.tiefpunkt", "desertSprings.versoehnung");
    expect(wasJetzt(CLUB, quests)).toBe("tagebuch.wasJetzt.summitCity");
    const begonnen = [...quests, { kennung: "summitCity.endspiel", erledigt: false }];
    expect(wasJetzt(CLUB, begonnen)).toBeNull();
  });

  it("nimmt die späteste Lücke, wenn frühere Hauptquests erledigt sind", () => {
    const quests = erledigt("mapleFalls.besserWerden", "cedarCreek.clubkampf");
    expect(hauptluecke(quests)?.nach).toBe("riverton.parkclub");
  });

  it("hat zu jedem Schlüssel einen Text", () => {
    for (const s of ["ersteNacht", "juno", "club"]) {
      expect(hatSpieltext(`tagebuch.wasJetzt.${s}`)).toBe(true);
    }
    for (const l of HAUPTLUECKEN) expect(hatSpieltext(l.text), l.text).toBe(true);
  });

  it("jede Lücke zeigt auf den Startort der nächsten Hauptquest", () => {
    for (const l of HAUPTLUECKEN) {
      const vor = QUESTS.find((q) => q.kennung === l.vor);
      const nach = QUESTS.find((q) => q.kennung === l.nach);
      expect(vor?.haupt, l.vor).toBe(true);
      expect(nach?.haupt, l.nach).toBe(true);
      expect(nach?.start, l.nach).toEqual({ art: "ort", karte: l.ziel.karte });
    }
  });
});
