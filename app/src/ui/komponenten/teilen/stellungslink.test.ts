/** Tests der Links mit Stellung: hin und zurück, Anhängsel, kaputte Links, Sprung. */
import { describe, expect, it } from "vitest";
import { zusatzsprung } from "../../../app/spruenge";
import { GRUNDSTELLUNG } from "../../../spiel/stellungsbau";
import { leseStellung, stellungslink } from "./stellungslink";
import { ANSICHT_STELLUNG } from "./stellungssprung";

const BAUERNENDSPIEL = "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1";
/** Nach 1. e4: en passant und Rochaderechte stehen in der FEN. */
const NACH_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
const hash = (fen: string) => new URL(stellungslink(fen)).hash;

describe("Link mit Stellung", () => {
  it("führt hin und zurück, auch durch die Adresszeile des Browsers", () => {
    expect(stellungslink(BAUERNENDSPIEL)).toBe(
      "https://schach-von-grund-auf.com/app/#stellung-4k3/8/8/8/8/8/4P3/4K3_w_-_-_0_1",
    );
    for (const fen of [BAUERNENDSPIEL, NACH_E4, GRUNDSTELLUNG]) {
      expect(leseStellung(hash(fen))).toBe(fen);
    }
  });

  it("verträgt Anhängsel, kodierte Zeichen und fehlende Zähler", () => {
    expect(leseStellung(`${hash(BAUERNENDSPIEL)}?fbclid=x`)).toBe(BAUERNENDSPIEL);
    expect(leseStellung(hash(BAUERNENDSPIEL).replaceAll("/", "%2F"))).toBe(BAUERNENDSPIEL);
    expect(leseStellung("#stellung-4k3/8/8/8/8/8/4P3/4K3_w_-_-")).toBe(BAUERNENDSPIEL);
  });

  it("weist Unsinn, unspielbare und zu lange Stellungen ab", () => {
    expect(leseStellung("#stellung-")).toBeNull();
    expect(leseStellung("#stellung-4k3/8/8/8/8/8/4P3/4K3")).toBeNull(); // Farbe am Zug fehlt
    expect(leseStellung("#stellung-8/8/8/8/8/8/4P3/4K3_w_-_-_0_1")).toBeNull(); // ohne König
    expect(leseStellung("#stellung-7k/5KQ1/8/8/8/8/8/8_b_-_-_0_1")).toBeNull(); // schon matt
    expect(leseStellung("#stellung-%E0%A4%A")).toBeNull();
    expect(leseStellung(`#stellung-${"8/".repeat(60)}8_w_-_-_0_1`)).toBeNull();
    expect(leseStellung("#aufgabe-taktik-l-1Vybh")).toBeNull();
  });

  it("öffnet den Bildschirm mit der Stellung, bei kaputtem Link ohne", () => {
    const ansicht = { bildschirm: "zusatz", kennung: ANSICHT_STELLUNG };
    expect(zusatzsprung(hash(BAUERNENDSPIEL))).toEqual({
      ansicht: { ...ansicht, wert: BAUERNENDSPIEL },
      bereich: "spielen",
    });
    expect(zusatzsprung("#stellung-kaputt")).toEqual({ ansicht, bereich: "spielen" });
  });
});
