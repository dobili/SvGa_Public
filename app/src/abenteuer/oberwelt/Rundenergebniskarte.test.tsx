/**
 * Tests der Ergebniskarte einer Aufgabenrunde (Regelwerk R31): nötige Punkte nach dem Versuch
 * (Notausgang ab dem vierten: die Hälfte) und ein ehrlicher Knopf für die nächste Runde („leichter“
 * nur, wenn sie leichter wird; Prüfrunde 24.12.2026). Server-Renderer.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Aufgabenauftrag } from "../schnittstelle/aufgaben";
import { Rundenergebniskarte } from "./Ergebniskarten";

const AUFTRAG: Aufgabenauftrag = {
  kennung: "mapleFalls.reiheSam#1",
  runde: "mapleFalls.reiheSam",
  steller: "figur.sam.name",
  kapitel: 0,
  buchuebungen: [],
  themen: ["haengend"],
  anzahl: 3,
  schwierigkeit: 1,
  versuch: 1,
  zaehltFuerApp: true,
};

/** Die Karte nach einem verfehlten Versuch mit einem Punkt von dreien. */
function zeichne(auftrag: Partial<Aufgabenauftrag>, punkte = 1): string {
  return renderToStaticMarkup(
    <Rundenergebniskarte
      ergebnis={{
        punkte,
        moeglich: 3,
        bestanden: false,
        reiheGeschafft: false,
        auftrag: { ...AUFTRAG, ...auftrag },
      }}
      club="Maple Falls"
      beiNochmal={() => undefined}
      beiWeiter={() => undefined}
    />,
  );
}

describe("Ergebniskarte der Aufgabenrunde", () => {
  it("verspricht „leichter“ nur, solange die Schwierigkeit sinken kann", () => {
    const html = zeichne({ schwierigkeit: 2 });
    expect(html).toContain("Zum Bestehen brauchst du 2,5.");
    expect(html).toContain("Noch eine Runde, leichter");
    expect(html).not.toContain("abenteuer-runde-notausgang");
  });

  it("sagt bei Schwierigkeit 1 schlicht „Noch eine Runde“", () => {
    const html = zeichne({ schwierigkeit: 1 });
    expect(html).toContain(">Noch eine Runde<");
    expect(html).not.toContain("leichter");
    expect(html).not.toContain("abenteuer-runde-notausgang");
  });

  it("kündigt nach dem dritten verfehlten Versuch den Notausgang an", () => {
    const html = zeichne({ versuch: 3 });
    expect(html).toContain("Zum Bestehen brauchst du 2,5.");
    expect(html).toContain("abenteuer-runde-notausgang");
    expect(html).toContain("In der nächsten Runde genügt die Hälfte der Punkte.");
    expect(html).toContain(">Noch eine Runde<");
  });

  it("nennt im Notausgang die Hälfte als nötige Punktzahl", () => {
    expect(zeichne({ versuch: 4 })).toContain("Zum Bestehen brauchst du 1,5.");
    // Proben (`einmal`) haben keinen Notausgang und kein „Noch einmal“.
    const probe = zeichne({ versuch: 4, einmal: true });
    expect(probe).toContain("Zum Bestehen brauchst du 2,5.");
    expect(probe).not.toContain("abenteuer-runde-nochmal");
    expect(probe).not.toContain("abenteuer-runde-notausgang");
  });
});
