/**
 * Tests der Seite „Sammlung“ (oberwelt/SammlungSeite.tsx, Erweiterung K, 5.12.2026) mit dem
 * Server-Renderer: Zeilen mit „x von y“, Glanzpunkt bei voller Sammlung, Überschriften, und der
 * Spoiler-Schutz: Namen fehlender Funde und der Nachspiel-Funde vor dem Abspann stehen nirgends im
 * Dokument, auch nicht unsichtbar; ebenso keine Namen von Orten, an denen der Leser nicht war.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SPIELDATEN, beispielstand } from "../regeln/sammlung.testhilfe";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { mitFugen } from "../texte/wortfugen";
import { SammlungSeite } from "./SammlungSeite";

/** Die Seite als HTML. */
function seite(stand: Abenteuerstand): string {
  return renderToStaticMarkup(<SammlungSeite stand={stand} daten={SPIELDATEN} />);
}

/** Der angezeigte Name eines Funds. */
function fundname(kennung: string): string {
  const fund = SPIELDATEN.funde.find((f) => f.kennung === kennung);
  if (!fund) throw new Error(`Fund ${kennung} fehlt`);
  return mitFugen(tSpiel(fund.name));
}

/** Wie React Text im HTML schreibt (Anführungszeichen und Apostroph maskiert). */
function alsHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
}

describe("Seite „Sammlung“", () => {
  it("zeigt die Ziele mit Stand und Überschriften", () => {
    const html = seite(beispielstand());
    expect(html).toContain("<h3>Sammelziele</h3>");
    expect(html).toContain("<h4>Fundstücke <span");
    expect(html).toContain(`3 von ${SPIELDATEN.funde.length}`);
    expect(html).toContain("abenteuer-sammlung-nadeln");
    expect(html).toContain("Atomschach");
  });

  it("zeigt gefundene Funde mit Namen", () => {
    const html = seite(beispielstand());
    expect(html).toContain(alsHtml(fundname("initialen1952")));
    expect(html).toContain(alsHtml(fundname("formular1857")));
  });

  it("verrät vor dem Abspann keinen fehlenden Fund und keinen unbesuchten Ort", () => {
    // Die Sammelkarte (seit 1.1.2027 hier) heißt wie Finchs letzter Fund; ihr Titel verrät ihn nicht.
    const karte = `<h3>${tSpiel("tagebuch.finch.titel")}</h3>`;
    const html = seite(beispielstand()).replace(karte, "");
    const gefunden = new Set(beispielstand().funde.map((f) => f.kennung));
    for (const fund of SPIELDATEN.funde.filter((f) => !gefunden.has(f.kennung))) {
      expect(html, fund.kennung).not.toContain(alsHtml(mitFugen(tSpiel(fund.name))));
    }
    expect(html).not.toContain(alsHtml(tSpiel("ort.riverton.name")));
    expect(html).not.toContain(alsHtml(tSpiel("ort.capitalArena.name")));
    expect(html).toContain("Noch nicht zu finden");
    expect(html).toContain('aria-label="Noch nicht gefunden"');
  });

  it("nach dem Abspann: Nachspiel-Funde an ihrem Ort, weiter ohne Namen", () => {
    const stand = {
      ...beispielstand(),
      dialogvariablen: { abschiedGesehen: true, epilogGesehen: true },
    };
    const html = seite(stand);
    expect(html).not.toContain("Noch nicht zu finden");
    expect(html).not.toContain(alsHtml(fundname("kreideLily")));
    expect(html).toContain("aber noch nicht alles gefunden");
  });

  it("Glanzpunkt bei voller Sammlung", () => {
    const clubs = SPIELDATEN.orte.filter((o) => o.club).map((o) => o.kennung);
    const stand: Abenteuerstand = {
      ...beispielstand(),
      clubs: clubs.map((kennung) => ({ kennung, nadel: "gold", aufgabenreihe: true, versuche: 1 })),
    };
    const html = seite(stand);
    expect(html).toContain("abenteuer-sammlung-ziel voll");
    expect(html).toContain("Vollständig!");
    expect(html).toContain("Vollständig: 2 von");
    expect(seite(beispielstand())).not.toContain("Vollständig!");
  });

  it("Schachvarianten: gelernte mit Regel, Ort und Lehrer; sonst ein Hinweis (12.12.2026)", () => {
    const ohne = seite(beispielstand());
    expect(ohne).toContain(tSpiel("tagebuch.varianten.titel"));
    expect(ohne).toContain(tSpiel("tagebuch.varianten.keine"));
    const stand = beispielstand();
    const mit = seite({
      ...stand,
      dialogvariablen: {
        ...stand.dialogvariablen,
        varianteAtomschachGelernt: true,
        "variantenort.atomschach": "ort.wegSummitCrossroads.name",
        "variantenlehrer.atomschach": "figur.bell.name",
      },
    });
    expect(mit).toContain("abenteuer-variante-atomschach");
    expect(mit).toContain(alsHtml(tSpiel("variante.atomschach.regel")));
    expect(mit).toContain("Rangerin Bell");
  });
});
