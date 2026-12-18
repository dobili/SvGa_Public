/**
 * Dauertest Vögel als Möbel (Befund B22 des Autors, 18.12.2026, Foto 22): Die Pelikane auf der
 * Pelikaninsel flogen nicht auf, als der Held durch sie lief, weil sie als Möbelbild auf der Karte
 * stehen (n4PelikanLinks, n4PelikanRechts) und nicht als Tier. Jedes Möbel, dessen Name eine Art
 * nennt, die auffliegt (tierarten.json, `auffliegen`), gehört als Tier (Belebung, Verhalten
 * „sitzen“) in die Szene. Ausnahmen mit Grund in AUSNAHMEN; die übrigen zählt OBERGRENZE (nur
 * sinken, Ziel 0).
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Tiledkarte } from "./begehbar";
import tierarten from "./tierarten.json";
import { tierartVon } from "./tiere";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const ARTEN: ReadonlySet<string> = new Set(tierarten.auffliegen);
/** Möbelname → Grund, warum er ein Bild bleibt. */
const AUSNAHMEN: Readonly<Record<string, string>> = {
  cr12Holzente: "geschnitzte Holzente als Deko in der Raststätte, kein lebendes Tier",
  pd27Instrumentenwand: "„Instrum-ente“: der Wortstamm trifft zufällig, Wand mit Instrumenten",
  sx10Entenfeld: "Brettfeld des Entenschachs mit Entenfigur (am Bild geprüft), kein Tier",
};
/**
 * Stand 18.12.2026: 5 Pelikanbilder auf pelikaninsel-dorf (eine Karte mit Fassungen zählt einmal je
 * Objekt). S2 setzt sie als Tiere um; danach 0.
 */
const OBERGRENZE = 5;

describe("Vögel, die auffliegen, stehen als Tier auf der Karte", () => {
  it("kein Möbelbild einer auffliegenden Art (B22)", () => {
    const funde: string[] = [];
    for (const datei of readdirSync(new URL("karten/", INHALTE))) {
      if (!datei.endsWith(".json")) continue;
      const karte = JSON.parse(
        readFileSync(new URL(`karten/${datei}`, INHALTE), "utf8"),
      ) as Tiledkarte;
      for (const o of karte.layers.flatMap((e) => e.objects ?? [])) {
        if (o.type !== "moebel" || !o.name || AUSNAHMEN[o.name]) continue;
        const art = tierartVon(o.name, null);
        if (art && ARTEN.has(art)) funde.push(`${datei}: ${o.name} (${art})`);
      }
    }
    expect(funde.length, funde.join("\n")).toBeLessThanOrEqual(OBERGRENZE);
  });
});
