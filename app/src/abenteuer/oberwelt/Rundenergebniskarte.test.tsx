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
    expect(html).toContain("Ab jetzt genügt die Hälfte der Punkte.");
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

/** Die Karte einer Runde aus genau einer Aufgabe (Ambroses Matt-Probe auf dem Dachboden). */
function zeichneEinzeln(bestanden: boolean, einmal: boolean): string {
  return renderToStaticMarkup(
    <Rundenergebniskarte
      ergebnis={{
        punkte: bestanden ? 1 : 0,
        moeglich: 1,
        bestanden,
        reiheGeschafft: false,
        auftrag: { ...AUFTRAG, anzahl: 1, ...(einmal ? { einmal: true } : {}) },
      }}
      club="Maple Falls"
      beiNochmal={() => undefined}
      beiWeiter={() => undefined}
    />,
  );
}

describe("Ergebniskarte einer einzelnen Aufgabe (Prüfrunde 24.12.2026, schwacher Neuling)", () => {
  it("nennt nach der verfehlten Probe keine Punkte, nur einen freundlichen Satz und „Weiter“", () => {
    const html = zeichneEinzeln(false, true);
    expect(html).toContain("Das war es noch nicht.");
    expect(html).not.toContain("Punkten");
    expect(html).not.toContain("Zum Bestehen");
    expect(html).not.toContain("abenteuer-runde-nochmal");
    expect(html).toMatch(/<button[^>]*class="knopf-haupt"[^>]*>Weiter<\/button>/);
  });

  it("sagt nach der gelösten Aufgabe „Gelöst!“ ohne Punktesatz", () => {
    const html = zeichneEinzeln(true, true);
    expect(html).toContain("Gelöst!");
    expect(html).not.toContain("Punkten");
  });

  it("behält bei einer Übung aus einer Aufgabe den Knopf „Noch eine Runde“", () => {
    const html = zeichneEinzeln(false, false);
    expect(html).toContain("Das war es noch nicht.");
    expect(html).toContain("abenteuer-runde-nochmal");
  });

  it("nennt bei mehreren Aufgaben weiter Punkte und Grenze", () => {
    expect(zeichne({})).toContain("1 von 3 Punkten. Zum Bestehen brauchst du 2,5.");
  });
});
