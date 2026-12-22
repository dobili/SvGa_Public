/**
 * Tests zum Szenenbild (dialog/szenenbild.ts, dialog/Szenenbild.tsx, Befund des Autors 29.11.2026):
 * Die Marke gilt über Zeilen und Wahlen bis `#szenenbild:aus`, jede Zeile trägt den gültigen Wert
 * in ihren Tags, und ein neuer Start der Geschichte (Neuladen, neuer Dialog) beginnt ohne Bild.
 */
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Geschichte, type Dialogschritt, type Wirkungen } from "./geschichte";
import { Szenenbild } from "./Szenenbild";
import { mitSzenenbild, szenenbildNach, szenenbildpfad } from "./szenenbild";

// Wie ende_akt1_bus in cedar-creek-aussen.ink: an der Haltestelle, dann die Fahrt mit einer Wahl.
const INK = `
=== haltestelle ===
Hinter euch hupt der Bus. #sprecher:erzaehler
Die Witwe. – Der Hühnerstall. #sprecher:kettering #szenenbild:busfahrt
Sam schläft nach der dritten Kurve ein. #sprecher:erzaehler
* [Aus dem Fenster sehen]
    Die Zedern bleiben zurück. #sprecher:erzaehler
- -> zuhause

=== zuhause ===
Später, denkst du. #sprecher:erzaehler
Maple Falls. #sprecher:erzaehler #szenenbild:aus
-> END

=== nacht ===
#szenenbild:hotelzimmerNacht
Du wachst auf. #sprecher:erzaehler
-> END
`;

const ALLE_BESUCHE = new CompilerOptions(null, [], true);
const nichts = () => undefined;
const WIRKUNGEN = new Proxy({}, { get: () => nichts }) as Wirkungen;

/** Alle Schritte einer Geschichte ab `knoten`, Wahlen immer die erste. */
function spiele(knoten: string): Dialogschritt[] {
  const json = new Compiler(INK, ALLE_BESUCHE).Compile().ToJson() ?? "";
  const g = new Geschichte(json, WIRKUNGEN, {}, "Kim");
  g.starte(knoten);
  const schritte: Dialogschritt[] = [];
  for (let i = 0; i < 20; i++) {
    const s = g.weiter();
    schritte.push(s);
    if (s.art === "ende") break;
    if (s.art === "wahl") g.waehle(0);
  }
  return schritte;
}

/** Je Zeile Text und Szenenbild. */
function bilder(schritte: Dialogschritt[]): [string, string | undefined][] {
  return schritte.flatMap((s) =>
    s.art === "zeile"
      ? [[s.zeile.text, s.zeile.tags.szenenbild] as [string, string | undefined]]
      : [],
  );
}

describe("szenenbildNach und mitSzenenbild", () => {
  it("setzt, behält und beendet das Bild", () => {
    expect(szenenbildNach(null, { szenenbild: "busfahrt" })).toBe("busfahrt");
    expect(szenenbildNach("busfahrt", { sprecher: "sam" })).toBe("busfahrt");
    expect(szenenbildNach("busfahrt", { szenenbild: "aus" })).toBeNull();
    expect(szenenbildNach("busfahrt", { szenenbild: "" })).toBeNull();
    expect(szenenbildNach("busfahrt", { szenenbild: "zugfahrt" })).toBe("zugfahrt");
  });

  it("schreibt den gültigen Wert in die Tags, „aus“ verschwindet", () => {
    expect(mitSzenenbild({ sprecher: "sam" }, "busfahrt")).toEqual({
      sprecher: "sam",
      szenenbild: "busfahrt",
    });
    expect(mitSzenenbild({ szenenbild: "aus" }, null)).toEqual({});
    const ohne = { sprecher: "sam" };
    expect(mitSzenenbild(ohne, null)).toBe(ohne);
  });

  it("bildet den Pfad wie die Großbilder", () => {
    expect(szenenbildpfad({ szenenbild: "hotelzimmerNacht" })).toBe(
      "bilder/hotelzimmer-nacht.webp",
    );
    expect(szenenbildpfad({ szenenbild: "../geheim" })).toBeNull();
    expect(szenenbildpfad({})).toBeNull();
  });
});

describe("Geschichte mit Szenenbild", () => {
  it("hält das Bild über Zeilen, Wahl und Umleitung bis #szenenbild:aus", () => {
    expect(bilder(spiele("haltestelle"))).toEqual([
      ["Hinter euch hupt der Bus.", undefined],
      ["Die Witwe. – Der Hühnerstall.", "busfahrt"],
      ["Sam schläft nach der dritten Kurve ein.", "busfahrt"],
      ["Die Zedern bleiben zurück.", "busfahrt"],
      ["Später, denkst du.", "busfahrt"],
      ["Maple Falls.", undefined],
    ]);
  });

  it("ein Start mitten in der Szene zeigt nur, was der Knoten selbst setzt", () => {
    // Neuladen oder ein neuer Dialog beginnt mit einer neuen Geschichte: kein Bild von vorher.
    expect(bilder(spiele("zuhause"))).toEqual([
      ["Später, denkst du.", undefined],
      ["Maple Falls.", undefined],
    ]);
    // Eine Marke allein auf einer Zeile ohne Text gilt für die folgenden Zeilen.
    expect(bilder(spiele("nacht"))).toEqual([["Du wachst auf.", "hotelzimmerNacht"]]);
  });
});

describe("Szenenbild: Aufbau", () => {
  it("deckt mit Kennung und ohne Alternativtext, ohne Pfad nichts", () => {
    const html = renderToStaticMarkup(<Szenenbild pfad="bilder/busfahrt.webp" />);
    expect(html).toContain('data-testid="abenteuer-szenenbild"');
    expect(html).toContain('data-szenenbild="bilder/busfahrt.webp"');
    expect(html).toContain('aria-hidden="true"');
    expect(renderToStaticMarkup(<Szenenbild pfad={null} />)).toBe("");
  });

  it("im Schulvormittag rückt der Ausschnitt nach rechts zu Juno, sonst bleibt die Mitte", () => {
    const schule = <Szenenbild pfad="bilder/bruecke-schul-vormittag.webp" />;
    expect(renderToStaticMarkup(schule)).toContain("--bildmitte:78%");
    const fahrt = <Szenenbild pfad="bilder/busfahrt.webp" />;
    expect(renderToStaticMarkup(fahrt)).toContain("--bildmitte:50%");
  });
});
