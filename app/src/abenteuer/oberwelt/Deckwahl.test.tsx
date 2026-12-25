/**
 * Tests der Deckwahl ohne Ambrose (Tiefpunkt, nach dem Abschied; regeln/abwesenheit.ts): Ambroses Karten bleiben sichtbar, aber
 * grau und gesperrt, mit „Er ist nicht da.“; Karten des Helden bleiben wählbar. Server-Renderer.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import kartendatei from "../../../../inhalte/abenteuer/karten.json";
import type { Kartendaten } from "../daten/laden";
import { Deckwahl } from "./Deckwahl";
import { deckhinweis } from "./deckhinweis";

const SORTEN = kartendatei.karten as unknown as Kartendaten[];
const BESITZ = ["mentorzug", "abzaehlen"].map((kennung) => ({
  kennung,
  anzahl: 1,
  erhalten: "2026-11-13T10:00:00.000Z",
}));

function zeichne(ambroseNichtDa: boolean): string {
  return renderToStaticMarkup(
    <Deckwahl
      besitz={BESITZ}
      sorten={SORTEN}
      mitKarten
      zeitwahl={false}
      ambroseNichtDa={ambroseNichtDa}
      beiWahl={() => undefined}
      beiAbbruch={() => undefined}
    />,
  );
}

/** Der Knopf einer Karte im Markup. */
function knopf(html: string, kennung: string): string {
  const treffer = new RegExp(
    `<button[^>]*data-testid="abenteuer-deckkarte-${kennung}"[^>]*>.*?</button>`,
  ).exec(html);
  return treffer?.[0] ?? "";
}

describe("Deckwahl ohne Ambrose", () => {
  it("zeigt den Mentor-Zug grau mit Grund, Abzählen bleibt wählbar", () => {
    const html = zeichne(true);
    const mentor = knopf(html, "mentorzug");
    expect(mentor).toContain('data-gesperrt="ja"');
    expect(mentor).toContain("disabled");
    expect(mentor).toContain("Er ist nicht da.");
    expect(knopf(html, "abzaehlen")).not.toContain("disabled");
  });

  it("lässt den Mentor-Zug ohne Tiefpunkt wählbar", () => {
    const mentor = knopf(zeichne(false), "mentorzug");
    expect(mentor).not.toContain("data-gesperrt");
    expect(mentor).not.toContain("disabled");
  });
});

describe("Deckwahl: Vorgaben nur aus der Grundstellung (R24, Kartenprobe 25.12.2026)", () => {
  const VORGABE = [{ kennung: "bauernvorgabe", anzahl: 1, erhalten: "2026-11-13T10:00:00.000Z" }];
  const zeichneVorgabe = (vorgabeErlaubt: boolean) =>
    knopf(
      renderToStaticMarkup(
        <Deckwahl
          besitz={VORGABE}
          sorten={SORTEN}
          mitKarten
          zeitwahl={false}
          vorgabeErlaubt={vorgabeErlaubt}
          beiWahl={() => undefined}
          beiAbbruch={() => undefined}
        />,
      ),
      "bauernvorgabe",
    );

  it("liegt im Stellungsduell grau mit Grund da, sonst wählbar", () => {
    const gesperrt = zeichneVorgabe(false);
    expect(gesperrt).toContain('data-gesperrt="ja"');
    expect(gesperrt).toContain("disabled");
    expect(gesperrt).toContain("Nur aus der Grundstellung.");
    expect(zeichneVorgabe(true)).not.toContain("disabled");
  });
});

describe("Deckwahl: nur Karten für nachher (N75)", () => {
  it("sagt bei einer Sanduhr allein nicht „noch keine Karten“", () => {
    const html = (besitz: typeof BESITZ) =>
      renderToStaticMarkup(
        <Deckwahl
          besitz={besitz}
          sorten={SORTEN}
          mitKarten
          zeitwahl={false}
          beiWahl={() => undefined}
          beiAbbruch={() => undefined}
        />,
      );
    expect(html([{ kennung: "sanduhr", anzahl: 1, erhalten: "" }])).toContain(
      "Du hast keine Karten für diese Partie.",
    );
    expect(html([])).toContain("Du hast noch keine Karten.");
  });
});

describe("Deckwahl: Rückweg", () => {
  it("zeigt immer einen Knopf „Zurück“ (Affentest: sonst nur über die Zurück-Taste)", () => {
    const html = zeichne(false);
    expect(html).toMatch(/<button[^>]*data-testid="abenteuer-deck-zurueck"[^>]*>Zurück<\/button>/);
  });
});

describe("Deckwahl: kurze Sperre nach dem Öffnen (useKurzsperre.ts)", () => {
  it("sperrt „Los“ und „Zurück“ zuerst, damit ein doppelter Tipp die Wahl nicht schließt", () => {
    const html = zeichne(false);
    expect(html).toMatch(/<button[^>]*data-testid="abenteuer-deck-los"[^>]*disabled/);
    expect(html).toMatch(/<button[^>]*data-testid="abenteuer-deck-zurueck"[^>]*disabled/);
  });
});

describe("Deckwahl: Hinweis über den Karten (Prüfrunde 24.12.2026, schwacher Neuling)", () => {
  const EINE = BESITZ.slice(0, 1);
  const GOLD = "Im Clubkampf gibt es Gold nur ohne Karten.";

  it("nennt mit einer einzigen Karte vor dem ersten Clubkampf nur den einfachen Satz", () => {
    expect(deckhinweis(EINE, 5, false)).toBe("Du kannst deine Karte mitnehmen: Tippe sie an.");
  });

  it("nennt mit mehreren Karten die Deckregeln, Gold erst, wenn der Clubkampf bekannt ist", () => {
    expect(deckhinweis(BESITZ, 5, false)).toBe(
      "Bis zu 5 Karten, dieselbe Verbrauchskarte bis zu 3-mal.",
    );
    expect(deckhinweis(BESITZ, 5, true)).toBe(
      `Bis zu 5 Karten, dieselbe Verbrauchskarte bis zu 3-mal. ${GOLD}`,
    );
    // Eine Kartenart in zwei Stück: Die Kopienregel zählt schon.
    const doppelt = EINE.map((k) => ({ ...k, anzahl: 2 }));
    expect(deckhinweis(doppelt, 5, false)).toBe(
      "Bis zu 5 Karten, dieselbe Verbrauchskarte bis zu 3-mal.",
    );
    expect(deckhinweis(EINE, 5, true)).toContain(GOLD);
  });

  it("zeigt ohne Angabe (ältere Aufrufer) den ganzen Hinweis wie bisher", () => {
    expect(zeichne(false)).toContain(
      `Bis zu 5 Karten, dieselbe Verbrauchskarte bis zu 3-mal. ${GOLD}`,
    );
  });

  it("lässt den Satz zu Gold weg, solange der Clubkampf unbekannt ist", () => {
    const html = renderToStaticMarkup(
      <Deckwahl
        besitz={EINE}
        sorten={SORTEN}
        mitKarten
        clubkampfBekannt={false}
        zeitwahl={false}
        beiWahl={() => undefined}
        beiAbbruch={() => undefined}
      />,
    );
    expect(html).toContain("Du kannst deine Karte mitnehmen: Tippe sie an.");
    expect(html).not.toContain("Gold");
  });
});
