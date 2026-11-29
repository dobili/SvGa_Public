/**
 * Gleichheit Karteneditor und Spiel (Editor 2.0, Heldenprobe, Wunsch des Autors 29.11.2026): Der
 * Editor rechnet die Tiefe des Helden mit dem Code der App (Bündel werkzeuge/karteneditor/js/
 * apptiefe.js, editortiefe.ts). Was er selbst baut, ist nur das Tiled-Objekt je Objekt der Szene
 * (js/tiefe.js, wie pipeline/abenteuer/kartentiled.py). Dieser Test lädt die Skripte des Editors
 * und vergleicht für jede Szene diese Objekte mit der gebauten Karte (inhalte/abenteuer/karten/):
 * Lage, Name und jede Eigenschaft (Tiefe, Kollision, Form, Masken, Tiefe der Stelle). Sind sie
 * gleich, rechnen Editor und Spiel dieselbe Tiefe, weil beide danach denselben Code benutzen.
 * Weicht der Editor ab, steht hier die Karte, das Objekt und die Eigenschaft.
 */
import { readdirSync, readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const EDITOR = new URL("../../../../werkzeuge/karteneditor/js/", import.meta.url);
/** Die Skripte, die Lage, Form, Kollision und Tiefe rechnen, in der Reihenfolge von index.html. */
const SKRIPTE = [
  "zustand.js",
  "geometrie.js",
  "zuschnitt.js",
  "massstab.js",
  "fein.js",
  "deckkraft.js",
  "apptiefe.js",
  "tiefe.js",
];
/** Der Lauf über alle Szenen braucht einige Sekunden. */
const ZEITGRENZE_MS = 120000;

interface Eigenschaft {
  readonly name: string;
  readonly value: unknown;
}
interface Objekt {
  readonly name?: string;
  readonly type?: string;
  readonly x?: number;
  readonly y?: number;
  readonly properties?: readonly (Eigenschaft & { readonly type?: string })[];
}
interface Szene {
  readonly datei?: string;
}
interface Editor {
  zustand: { daten: unknown; katalog?: unknown };
  platziere(szene: Szene): unknown[];
  tiledObjekte(szene: Szene): { objekt: Objekt }[];
}

/** Der Editor in einer eigenen Umgebung, `window` ist die Umgebung selbst (wie im Browser). */
function ladeEditor(moebel: Record<string, unknown>): Editor {
  const umgebung = vm.createContext({ console });
  vm.runInContext("var window = this;", umgebung);
  for (const datei of SKRIPTE) {
    vm.runInContext(readFileSync(new URL(datei, EDITOR), "utf8"), umgebung, { filename: datei });
  }
  const editor = (umgebung as { KE: Editor }).KE;
  editor.zustand.daten = { moebel };
  return editor;
}

const katalog: Record<string, unknown> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  const inhalt = readFileSync(new URL(`moebel/${datei}`, INHALTE), "utf8");
  Object.assign(katalog, (JSON.parse(inhalt) as { moebel: Record<string, unknown> }).moebel);
}

/** Ein Objekt als Text zum Vergleich: Name, Lage, Eigenschaften nach Namen (ohne Tiled-Typ). */
function alsText(o: Objekt): string {
  const eig = [...(o.properties ?? [])]
    .map((p) => ({ name: p.name, value: p.value }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return JSON.stringify({ name: o.name, x: o.x, y: o.y, eig });
}

describe("Karteneditor baut dieselben Möbelobjekte wie der Kartenbau", () => {
  it("alle Szenen: Lage und Eigenschaften gleich", { timeout: ZEITGRENZE_MS }, () => {
    const editor = ladeEditor(katalog);
    const befunde: string[] = [];
    let karten = 0;
    for (const datei of readdirSync(new URL("szenen/", INHALTE))) {
      if (!datei.endsWith(".json")) continue;
      const szene = JSON.parse(readFileSync(new URL(`szenen/${datei}`, INHALTE), "utf8")) as Szene;
      if (!szene.datei) continue;
      const karte = JSON.parse(readFileSync(new URL(szene.datei, INHALTE), "utf8")) as {
        layers: { objects?: Objekt[] }[];
      };
      karten += 1;
      const erwartet = karte.layers
        .flatMap((e) => e.objects ?? [])
        .filter((o) => o.type === "moebel")
        .map(alsText);
      const gebaut = editor.tiledObjekte(szene).map((t) => alsText(t.objekt));
      if (gebaut.length !== erwartet.length)
        befunde.push(`${datei}: ${gebaut.length} statt ${erwartet.length} Möbel`);
      gebaut.forEach((text, i) => {
        if (text !== erwartet[i]) befunde.push(`${datei}: ${text}\n  Karte: ${erwartet[i]}`);
      });
    }
    expect(karten).toBeGreaterThan(100);
    expect(befunde.slice(0, 10)).toEqual([]);
  });
});
