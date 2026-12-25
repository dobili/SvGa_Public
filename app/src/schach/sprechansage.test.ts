// Gesprochene Zugansage im Blind- und Funkschach (Befund des Autors 14.12.2026): Figur, Schlag,
// Zielfeld, Rochade, Umwandlung, Schach und Matt, deutsch und englisch.
import { afterEach, describe, expect, it } from "vitest";
import { ladeSprache, setzeSprache } from "../i18n/sprache";
import { sprechansage } from "./sprechansage";

afterEach(() => setzeSprache("de"));

describe("Zug in gesprochenen Worten", () => {
  it.each([
    ["Nf3", "Springer f3"],
    ["e4", "Bauer e4"],
    ["Bxe5", "Läufer schlägt e5"],
    ["exd5", "Bauer schlägt d5"],
    ["Nbd2", "Springer d2"],
    ["O-O", "Rochade kurz"],
    ["O-O-O+", "Rochade lang, Schach"],
    ["Qxf7#", "Dame schlägt f7, Matt"],
    ["e8=Q", "Bauer e8, wird Dame"],
    ["exd8=N+", "Bauer schlägt d8, wird Springer, Schach"],
    ["Kg1", "König g1"],
    ["Rd1", "Turm d1"],
  ])("%s → %s", (san, text) => {
    expect(sprechansage(san)).toBe(text);
  });

  it("spricht englisch, wenn die Oberfläche englisch ist", async () => {
    await ladeSprache("en");
    setzeSprache("en");
    expect(sprechansage("Nf3")).toBe("Knight f3");
    expect(sprechansage("Bxe5+")).toBe("Bishop takes e5, check");
    expect(sprechansage("O-O")).toBe("Castles kingside");
  });
});
