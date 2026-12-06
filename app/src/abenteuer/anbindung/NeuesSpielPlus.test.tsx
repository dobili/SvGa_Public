/**
 * Tests des Knopfs „Neues Spiel+“ (NeuesSpielPlus.tsx, Erweiterung L): Er erscheint im Hauptmenü
 * und im Knopf selbst nur nach dem Abspann und nur mit seinem Weg, und die Kurzzeile des Platzes
 * nennt den Durchlauf ab dem zweiten. Server-Renderer wie die übrigen Tests der Hülle.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { naechsterDurchlauf } from "../regeln/durchlauf";
import { leererAbenteuerstand } from "../regeln/spielstand";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { Hauptmenue, type Hauptmenuewege } from "./Hauptmenue";
import { Rivalwahl } from "./Heldwahl";
import { NeuesSpielPlus } from "./NeuesSpielPlus";
import { platzzeile } from "./platztext";
import type { Platzzeile } from "./speicherplaetze";

const KNOPF = "abenteuer-neues-spiel-plus";
const BEGINN = new Date("2026-11-01T08:00:00.000Z");
const nichts = () => undefined;

/** Ein Stand in Akt 1 oder nach dem Abspann. */
function stand(abspann: boolean): Abenteuerstand {
  const leer = leererAbenteuerstand(BEGINN, "Kim", 900, true);
  return abspann ? { ...leer, dialogvariablen: { abschiedGesehen: true } } : leer;
}

/** Das Hauptmenü mit einem Platz als HTML, wahlweise mit dem Weg für „Neues Spiel+“. */
function hauptmenue(s: Abenteuerstand, mitWeg: boolean): string {
  const zeile: Platzzeile = { kennung: s.begonnen, stand: s, aktiv: true, zuletzt: s.begonnen };
  const wege: Hauptmenuewege = {
    beiFortsetzen: nichts,
    beiNeu: nichts,
    beiLoeschen: nichts,
    beiEinstellungen: nichts,
    beiSicherung: nichts,
    beiSicherungLoeschen: nichts,
    ...(mitWeg ? { beiNeuesSpielPlus: nichts } : {}),
  };
  return renderToStaticMarkup(
    <Hauptmenue plaetze={[zeile]} sicherungen={[]} bilder={false} wege={wege} />,
  );
}

describe("Neues Spiel+ im Hauptmenü", () => {
  it("erscheint nach dem Abspann", () => {
    const html = hauptmenue(stand(true), true);
    expect(html).toContain(KNOPF);
    expect(html).toContain("Neues Spiel+");
  });

  it("fehlt vor dem Abspann und ohne Weg", () => {
    expect(hauptmenue(stand(false), true)).not.toContain(KNOPF);
    expect(hauptmenue(stand(true), false)).not.toContain(KNOPF);
  });
});

describe("Knopf NeuesSpielPlus", () => {
  it("zeigt ohne Stand nichts und die Rückfrage erst nach dem Tippen", () => {
    expect(renderToStaticMarkup(<NeuesSpielPlus stand={null} beiStart={nichts} />)).toBe("");
    const html = renderToStaticMarkup(<NeuesSpielPlus stand={stand(true)} beiStart={nichts} />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain(`${KNOPF}-frage`);
  });
});

describe("Rivalwahl", () => {
  it("zeigt Victor und Victoria, die gewählte Fassung gedrückt", () => {
    const html = renderToStaticMarkup(<Rivalwahl rivalin={true} beiWahl={nichts} />);
    expect(html).toContain("Rivale Victor");
    expect(html).toMatch(/aria-pressed="true"[^>]*data-testid="abenteuer-rivale-victoria"/);
  });
});

describe("Durchlauf in der Kurzzeile", () => {
  it("nennt den Durchlauf erst ab dem zweiten", () => {
    expect(platzzeile(stand(false))).toBe("Akt 1 · Maple Falls · 0 Min.");
    const zweiter = naechsterDurchlauf(stand(true), new Date("2026-12-05T18:00:00.000Z"));
    expect(platzzeile(zweiter)).toBe("+ Durchlauf 2 · Akt 1 · Maple Falls · 0 Min.");
    const ohne = naechsterDurchlauf(stand(true), new Date("2026-12-05T18:00:00.000Z"), {
      figur: "held-0",
      rivalin: false,
      kartenregel: "ohneKarten",
    });
    expect(platzzeile(ohne)).toBe("+ Durchlauf 2, ohne Karten · Akt 1 · Maple Falls · 0 Min.");
  });
});
