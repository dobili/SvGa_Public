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
  uferecken,
} from "./tierbildlage.testhilfe";

const KACHEL = 16;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
/** Bodenarten der Szenen, auf denen Autos fahren. */
const FAHRBAHN = ["asphalt", "asphaltMitte", "asphaltMitteSenkrecht", "landstrasse"];
const WASSER = "~";

const RINDER_AUF_DER_STRASSE =
  "Geschichte: „Dahinter stehen Rinder mitten auf dem Asphalt“ (Viehgatter vor der Minenstraße)";
/** „Karte: Tier: Art“ → Grund, warum es so bleibt. */
const GEPRUEFT: Readonly<Record<string, string>> = {
  "crossroads-aussen: rind1: fahrbahn": RINDER_AUF_DER_STRASSE,
  "crossroads-aussen: rind2: fahrbahn": RINDER_AUF_DER_STRASSE,
  "crossroads-aussen: rind3: fahrbahn": RINDER_AUF_DER_STRASSE,
  "crossroads-aussen: rind4: fahrbahn": RINDER_AUF_DER_STRASSE,
  "hochebene-felsentuerme: pferd: kopf": "steht vor dem Heuhaufen und frisst davon",
  "kuerbishof-hof: wildpferd2: kopf": "läuft vor dem Busch vorbei und verdeckt ihn",
  "kuerbishof-hof-winter: wildpferd2: kopf":
    "Kopie von kuerbishof-hof: läuft vor dem Busch vorbei und verdeckt ihn",
  "weg-cedar-riverton-zedernwald: hirsch: kopf": "liegt vor dem Stamm der Zeder",
};
/** Bekannt, noch nicht behoben; darf nur kürzer werden. */
const OFFEN: readonly string[] = [];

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
      const ziele = tiere.flatMap((v) =>
        [schwimmziele(v) ?? [], uferecken(v, u.wasser) ?? []].flat(),
      );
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
