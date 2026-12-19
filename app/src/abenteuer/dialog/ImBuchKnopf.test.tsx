/**
 * Tests für ImBuchKnopf.tsx („Im Buch nachlesen“, Auftrag H): In Chessfare allein (Fassung „spiel“)
 * erscheint kein Knopf, und die Komponente fragt nicht einmal nach dem Beispiel (kein Hook, kein
 * Laden); in der vollen Fassung sucht sie die Buchstelle. Der Knopf selbst zeigt den Text und nennt
 * Begriff und Abbildung.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Fassung } from "../../pwa/fassung";

const { zustand, useBrettbeispiel, ladeGlossar } = vi.hoisted(() => ({
  zustand: { fassung: "voll" as Fassung },
  useBrettbeispiel: vi.fn(() => null),
  ladeGlossar: vi.fn(() => Promise.resolve({ eintraege: [] })),
}));

vi.mock("../../pwa/fassung", async (original) => ({
  ...(await original<typeof import("../../pwa/fassung")>()),
  fassung: () => zustand.fassung,
}));
vi.mock("./brettbeispieldaten", () => ({ useBrettbeispiel }));
vi.mock("../../daten/laden", () => ({ ladeGlossar }));

const { Buchknopf, ImBuchKnopf } = await import("./ImBuchKnopf");
const MARKE = { kennung: "springergabel", bild: 0 };
const nichts = () => undefined;

describe("ImBuchKnopf", () => {
  afterEach(() => {
    zustand.fassung = "voll";
    useBrettbeispiel.mockClear();
    ladeGlossar.mockClear();
  });

  it("Chessfare allein: kein Knopf, keine Frage nach Beispiel oder Glossar", () => {
    zustand.fassung = "spiel";
    expect(renderToStaticMarkup(<ImBuchKnopf marke={MARKE} />)).toBe("");
    expect(useBrettbeispiel).not.toHaveBeenCalled();
    expect(ladeGlossar).not.toHaveBeenCalled();
  });

  it("lose Seite (#brett:fund.seite03): auch in der vollen Fassung kein Knopf, keine Suche", () => {
    expect(renderToStaticMarkup(<ImBuchKnopf marke={{ kennung: "fund.seite03", bild: 0 }} />)).toBe(
      "",
    );
    expect(useBrettbeispiel).not.toHaveBeenCalled();
  });

  it("volle Fassung: sucht das Beispiel; solange es lädt, noch kein Knopf", () => {
    expect(renderToStaticMarkup(<ImBuchKnopf marke={MARKE} />)).toBe("");
    expect(useBrettbeispiel).toHaveBeenCalledWith("springergabel");
  });
});

describe("Buchknopf", () => {
  it("zeigt „Im Buch nachlesen“ mit Begriff und Abbildung, geschlossen ohne Blatt", () => {
    const html = renderToStaticMarkup(
      <Buchknopf
        stelle={{ begriff: "Gabel", abbildung: "7.2" }}
        offen={false}
        beiOeffnen={nichts}
        beiSchliessen={nichts}
      />,
    );
    expect(html).toContain("Im Buch nachlesen");
    expect(html).toContain('data-begriff="Gabel"');
    expect(html).toContain('data-abbildung="7.2"');
    expect(html).not.toContain("abenteuer-buchblatt");
  });
});
