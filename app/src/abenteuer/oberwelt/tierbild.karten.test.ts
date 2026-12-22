/**
 * Dauertest Tierbilder in echter Größe über alle Karten (Auftrag des Haupt-Chats, 22.12.2026).
 *
 * Große Tiere (Bildlänge ab GROSS_AB) dürfen auf ihrem ganzen Laufweg mit dem Fußstreifen ihres
 * Bildes in keinen Zaun, keine Wand, kein Möbel, kein Ufer und nicht auf die Fahrbahn ragen, und
 * zwei Tiere dürfen einander nicht zu weit decken (tierbildlage.testhilfe.ts).
 * GEPRUEFT: gewollt, mit Grund. OFFEN: bekannte Stellen, noch nicht geändert; die Liste wird nur
 * kürzer, eine behobene Stelle muss heraus.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { begehbar, sperrkacheln, type Sperrangabe, type Tiledkarte } from "./begehbar";
import { liesBelebung } from "./belebung";
import {
  deckung,
  schwimmziele,
  tierbildbefunde,
  tierwege,
  type Untergrund,
} from "./tierbildlage.testhilfe";

const KACHEL = 16;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
/** Bodenarten der Szenen, auf denen Autos fahren. */
const FAHRBAHN = ["asphalt", "asphaltMitte", "asphaltMitteSenkrecht", "landstrasse"];
const WASSER = "~";

/** „Karte: Tier: Art“ → Grund, warum es so bleibt. */
const GEPRUEFT: Readonly<Record<string, string>> = {
  "crossroads-aussen: rinderStrasse: fahrbahn":
    "Geschichte: „Dahinter stehen Rinder mitten auf dem Asphalt“ (Viehgatter vor der Minenstraße)",
};
/**
 * Bekannt, noch nicht behoben; darf nur kürzer werden. Kürbishof: Die drei Pferde rennen sechs Felder
 * weit auf einer Linie und holen einander ein. „enten: ziel“: Die Schar schwimmt zum selben Feld
 * (Befund B1, 22.12.2026; im Park behoben, dort hat jede Ente ihre eigene Bahn).
 */
const OFFEN: readonly string[] = [
  "kuerbishof-hof: wildpferde: tiere",
  "bayou-steg: enten: ziel",
  "cedar-creek-aussen-samstag: enten: ziel",
  "cedar-creek-aussen: enten: ziel",
  "lockport-aussen-boot-an-land: enten: ziel",
  "lockport-aussen-steg-offen: enten: ziel",
  "lockport-aussen: enten: ziel",
  "riverton-aussen-nachspiel: enten: ziel",
  "riverton-aussen-tische-kaputt: enten: ziel",
  "riverton-aussen-trainingszentrum: enten: ziel",
  "riverton-aussen-unterschriften: enten: ziel",
  "riverton-aussen: enten: ziel",
  "weg-ghost-capital-seeufer: enten: ziel",
  "weg-maple-cedar-flussweg: enten: ziel",
  "weg-silicon-delacroix-deich: enten: ziel",
];

const lies = (pfad: string): unknown => JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8"));

const katalog: Record<string, Sperrangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  Object.assign(katalog, (lies(`moebel/${datei}`) as { moebel: typeof katalog }).moebel);
}

/** Wände, Fahrbahn und Wasser einer Karte (Wände wie in der App, Böden aus der Szene). */
function untergrund(datei: string, karte: Tiledkarte): Untergrund {
  const szene = lies(`szenen/${datei}`) as { raster: string[]; boeden?: Record<string, string> };
  const zeichen = (x: number, y: number) => szene.raster[y]?.[x] ?? "";
  return {
    frei: begehbar(karte, sperrkacheln(karte, katalog, KACHEL)),
    fahrbahn: (x, y) => FAHRBAHN.includes(szene.boeden?.[zeichen(x, y)] ?? ""),
    wasser: (x, y) => zeichen(x, y) === WASSER,
  };
}

function alleBefunde(): string[] {
  return readdirSync(new URL("karten/", INHALTE))
    .filter((d) => d.endsWith(".json"))
    .flatMap((datei) => {
      const karte = lies(`karten/${datei}`) as Tiledkarte;
      const u = untergrund(datei, karte);
      const tiere = liesBelebung(karte).filter((v) => v.typ === "tier");
      const wege = tiere.flatMap((v) => tierwege(v, u.frei));
      const ziele = tiere.flatMap((v) => schwimmziele(v) ?? []);
      return [...tierbildbefunde(wege, u), ...ziele].map(
        (b) => `${datei.replace(".json", "")}: ${b}`,
      );
    });
}

describe("Tierbilder in echter Größe (22.12.2026: Kühe in Crossroads übereinander)", () => {
  it("kein großes Tier ragt in Zaun, Wand, Ufer, Fahrbahn oder ein anderes Tier", () => {
    const bekannt = [...Object.keys(GEPRUEFT), ...OFFEN].sort();
    expect(alleBefunde().sort()).toEqual(bekannt);
  });

  it("zwei Bilder nebeneinander decken sich nicht, übereinander schon", () => {
    const kuh = { x: 0, y: 0, b: 31, h: 26 };
    expect(deckung(kuh, { ...kuh, x: 32 })).toBe(0);
    expect(deckung(kuh, { ...kuh, x: 16 })).toBeCloseTo(15 / 31);
  });
});
