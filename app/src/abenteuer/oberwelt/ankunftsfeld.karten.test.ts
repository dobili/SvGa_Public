/**
 * Dauertest feste Ankunftsfelder auf den echten Karten (Auftrag des Hauptchats, 20.12.2026): In
 * Riverton lag das Ankunftsfeld des Pavillons in drei Fassungen auf einem Absperrbock; das
 * Übergangswerkzeug (pipeline/abenteuer/ankunftsfeld.py) zeigte es seit dem 10.11.2026, aber kein
 * Dauertest wurde rot. Hier jede Karte und jede Fassung (inhalte/abenteuer/karten/*.json), jeder
 * Auslöser mit Eigenschaft `ankunft`: Das Feld liegt in der Karte und ist frei nach derselben Regel
 * wie ankunft.ts (erst ganz freie Kacheln mit `begehbar`, sonst Standkacheln mit `freiMitMitte`).
 * Die App prüft ein festes Feld beim Ankommen nicht (festeAnkunft), deshalb muss es hier stimmen.
 * Ausnahmen nur mit Grund in GEPRUEFT; Ziel „0 Befunde“.
 * Grenze: Nach dieser Regel galt Rivertons (40,54) als Standkachel (der Bock deckt sie nur zum
 * Teil); die strengere Kachelregel prüft pipeline/tests/test_abenteuer_ankunftsfeld_dauer.py.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { begehbar, sperrkacheln, type Sperrangabe, type Tiledkarte } from "./begehbar";
import { freiMitMitte } from "./mittenkacheln";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const KACHEL = 16;

/** Befund „Karte|Auslöser|x,y“ → Grund, warum er bleiben darf. */
const GEPRUEFT: Readonly<Record<string, string>> = {};

const katalog: Record<string, Sperrangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  const inhalt = readFileSync(new URL(`moebel/${datei}`, INHALTE), "utf8");
  Object.assign(katalog, (JSON.parse(inhalt) as { moebel: Record<string, Sperrangabe> }).moebel);
}

/** „x,y“ → [x, y], sonst null. Beispiel: „41,54“ → [41, 54]. */
function feldAus(wert: unknown): [number, number] | null {
  if (typeof wert !== "string") return null;
  const teile = wert.split(",").map((t) => Number(t.trim()));
  return teile.length === 2 && teile.every(Number.isInteger)
    ? [teile[0] ?? 0, teile[1] ?? 0]
    : null;
}

/** Alle gesperrten festen Ankunftsfelder einer Karte als Schlüssel „Datei|Auslöser|x,y“. */
function befundeDerKarte(datei: string): string[] {
  const karte = JSON.parse(readFileSync(new URL(`karten/${datei}`, INHALTE), "utf8")) as Tiledkarte;
  const objekte = karte.layers.flatMap((e) => e.objects ?? []);
  const mitAnkunft = objekte.filter(
    (o) => o.type === "ausloeser" && o.properties?.some((e) => e.name === "ankunft"),
  );
  if (mitAnkunft.length === 0) return [];
  const gesperrt = sperrkacheln(karte, katalog, KACHEL);
  const ganzFrei = begehbar(karte, gesperrt);
  const standFrei = freiMitMitte(karte, katalog, KACHEL, gesperrt);
  const befunde = new Set<string>();
  for (const o of mitAnkunft) {
    const wert = o.properties?.find((e) => e.name === "ankunft")?.value;
    const feld = feldAus(wert);
    const schluessel = `${datei}|${o.name ?? ""}|${String(wert)}`;
    if (!feld) {
      befunde.add(`${schluessel} (kein Feld)`);
      continue;
    }
    const [x, y] = feld;
    if (!ganzFrei(x, y) && !standFrei(x, y)) befunde.add(schluessel);
  }
  return [...befunde];
}

describe("Feste Ankunftsfelder auf den echten Karten", () => {
  const dateien = readdirSync(new URL("karten/", INHALTE)).filter((d) => d.endsWith(".json"));
  const alle = dateien.flatMap(befundeDerKarte);

  it("sind frei wie in ankunft.ts (0 Befunde)", () => {
    expect(alle.filter((b) => !GEPRUEFT[b])).toEqual([]);
  });

  it("haben keine veralteten Ausnahmen", () => {
    expect(Object.keys(GEPRUEFT).filter((s) => !alle.includes(s))).toEqual([]);
  });
});
