/** Tests des Knopfs „Absteigen“/„Aufsteigen“ (Radknopf.tsx): nur mit Rad, Text nach dem Zustand. */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Radknopf } from "./Radknopf";
import {
  setzeBegleiterRaeder,
  setzeRadImGespraech,
  setzeRadVerfuegbar,
  vergissRad,
  wechsleRad,
} from "./radfahrt";

describe("Radknopf", () => {
  afterEach(vergissRad);

  it("fehlt ohne Rad auf der Karte (drinnen, ohne Fahrrad)", () => {
    expect(renderToStaticMarkup(<Radknopf />)).toBe("");
  });

  it("zeigt „Absteigen“ auf dem Rad und „Aufsteigen“ zu Fuß", () => {
    setzeRadVerfuegbar(true);
    expect(renderToStaticMarkup(<Radknopf />)).toContain("Absteigen");
    wechsleRad();
    const html = renderToStaticMarkup(<Radknopf />);
    expect(html).toContain("Aufsteigen");
    expect(html).toContain('data-faehrt="nein"');
  });

  it("ist im Gespräch weg und danach wieder da (nie über dem Dialogfenster, 9.12.2026)", () => {
    setzeRadVerfuegbar(true);
    setzeRadImGespraech(true);
    expect(renderToStaticMarkup(<Radknopf />)).toBe("");
    setzeRadImGespraech(false);
    expect(renderToStaticMarkup(<Radknopf />)).toContain("Absteigen");
  });

  it("mit Mama blass und gesperrt, der Grund steht am Knopf (12.12.2026)", () => {
    setzeRadVerfuegbar(true);
    setzeBegleiterRaeder(["mutter"], []);
    const html = renderToStaticMarkup(<Radknopf />);
    expect(html).toContain('data-gesperrt="ja"');
    expect(html).toContain('data-faehrt="nein"');
    expect(html).toContain("Mit Mama geht ihr zu Fuß.");
  });
});
