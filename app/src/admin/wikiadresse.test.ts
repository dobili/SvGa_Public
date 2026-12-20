/** Tests des Wiki-Zustands in der Adresse (zwei Wikis seit 17.11.2026). */
import { describe, expect, it } from "vitest";
import { adresseZu, quelladresse, suchteilZu, wikiadresseAus } from "./wikiadresse";

describe("Wiki in der Adresse", () => {
  it("liest Wiki und Seite, ohne Wiki keine Angabe", () => {
    expect(wikiadresseAus("?wiki=spiel&seite=code/oberwelt")).toEqual({
      wiki: "spiel",
      seite: "code/oberwelt",
    });
    expect(wikiadresseAus("?wiki=app")).toEqual({ wiki: "app", seite: null });
    expect(wikiadresseAus("")).toBeNull();
    expect(wikiadresseAus("?wiki=buch")).toEqual({ wiki: "app", seite: null });
  });

  it("schreibt den Suchteil und liest ihn gleich zurück", () => {
    const adresse = { wiki: "spiel", seite: "projekt/regelwerk" } as const;
    expect(suchteilZu(adresse)).toBe("?wiki=spiel&seite=projekt%2Fregelwerk");
    expect(wikiadresseAus(suchteilZu(adresse))).toEqual(adresse);
    expect(suchteilZu({ wiki: "app", seite: null })).toBe("?wiki=app");
  });

  it("trägt die Sprungmarke hinter „#“ hin und zurück", () => {
    const adresse = { wiki: "app", seite: "projekt/regelwerk", marke: "größe" } as const;
    const text = adresseZu(adresse);
    expect(text).toBe("?wiki=app&seite=projekt%2Fregelwerk#gr%C3%B6%C3%9Fe");
    const [suche = "", anker = ""] = text.split("#");
    expect(wikiadresseAus(suche, anker)).toEqual(adresse);
  });

  it("verlinkt die Quelle einer Seite auf GitHub, Ordner als Baum", () => {
    expect(quelladresse("docs/ARCHITEKTUR.md")).toBe(
      "https://github.com/dobili/SvGa_Public/blob/main/docs/ARCHITEKTUR.md",
    );
    expect(quelladresse("app/src/analyse/")).toBe(
      "https://github.com/dobili/SvGa_Public/tree/main/app/src/analyse/",
    );
  });
});
