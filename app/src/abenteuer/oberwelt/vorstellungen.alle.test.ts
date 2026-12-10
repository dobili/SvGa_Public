/**
 * Dauertest Vorstellungen beim Betreten (Wunsch des Autors, 10.12.2026: die Vorstellung eines
 * Ortes mit Kameraschwenks kam bei jedem Betreten wieder). Für jede Ankunft zu Fuß (orte.json,
 * Übergang mit `nachher`) und jeden Eingang einer Karte (`eingang`): einmal betreten (Bedingung
 * erfüllt, Dialog mit der ersten Wahl bis zum Ende) und wieder betreten mit den Variablen danach,
 * bis der Dialog nicht mehr läuft (Bedingung falsch) oder nur vorstellt (dialog/vorstellung.ts;
 * die App lässt ihn dann aus, weil die Karte schon betreten ist). Ein Eingang in zwei Stufen
 * (Pavillon Riverton: Schnitt zum Montag, dann der Montag) darf zweimal laufen. Gezählt werden die
 * Fälle, die nach BETRETEN Malen noch liefen, mit ihren Schwenks. Erwartet: 0 außer GEPRUEFT.
 * Quests warten hier auf nichts: Beim ersten Betreten ist ihr Schritt getan (die App prüft die
 * wartenden Knoten je Stand, regeln/vorstellungen.ts wartendeKnoten).
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import { Geschichte, type Dialogvariablen, type Wirkungen } from "../dialog/geschichte";
import { nurVorstellung } from "../dialog/vorstellung";
import { erfuellt } from "../regeln/bedingung";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const lies = <T>(pfad: string): T => JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;
const daten = {
  orte: lies<{ orte: Spieldaten["orte"] }>("orte.json").orte,
  quests: lies<{ quests: Spieldaten["quests"] }>("quests.json").quests,
} as unknown as Spieldaten;

/** Höchstens so viele Schritte in einem Durchlauf. */
const HOECHSTENS = 400;
/** So oft wird eine Karte betreten; danach darf nichts mehr laufen. */
const BETRETEN = 3;
/** Laufen bei jedem Betreten mit Grund: Der Dialog tut mehr als vorstellen. */
const GEPRUEFT: Readonly<Record<string, string>> = {
  // Stellt den Helden mit #stelle auf das Glasdeck (Spieltest 9.12.2026: das Ankunftsfeld lag im
  // Baum); eine Erzählzeile ohne Schwenk. Ersetzbar durch ein festes Ankunftsfeld (Liste an S2).
  "wegIronwoodSilicon.raststaette.weiterGlasbruecke":
    "stellt den Helden aufs Glasdeck, kein Schwenk",
};
const KEINE_QUEST = new Set<string>();
/** Wörter der Bedingungssprache (regeln/bedingung.ts), keine Variablen. */
const WOERTER = new Set(["und", "oder", "nicht", "true", "false"]);
const still = new Proxy<Wirkungen>({} as Wirkungen, { get: () => () => undefined });

interface Fall {
  readonly wo: string;
  readonly dialog: string;
  readonly wenn: string | null;
}

/** Alle Dialoge beim Betreten: Ankünfte zu Fuß und Eingänge der Karten. */
function faelle(): Fall[] {
  return daten.orte.flatMap((ort) => [
    ...ort.ausloeser.flatMap((a) =>
      a.nachher && a.dialog
        ? [{ wo: `${a.karte ?? ort.kennung}.${a.name}`, dialog: a.dialog, wenn: a.wenn ?? null }]
        : [],
    ),
    ...ort.karten.flatMap((k) =>
      k.eingang ? [{ wo: k.kennung, dialog: k.eingang.dialog, wenn: k.eingang.wenn }] : [],
    ),
  ]);
}

const uebersetzt = new Map<string, string>();
function geschichte(datei: string): string {
  let json = uebersetzt.get(datei);
  if (json === undefined) {
    const quelle = readFileSync(new URL(`dialoge/de/${datei}.ink`, INHALTE), "utf8");
    json = new Compiler(quelle, new CompilerOptions(null, [], true)).Compile().ToJson() ?? "";
    uebersetzt.set(datei, json);
  }
  return json;
}

/** Variablen, unter denen die Bedingung gilt (alle Kombinationen aus Ja/Nein bzw. 0/99). */
function erfuellend(wenn: string | null): Dialogvariablen | null {
  if (!wenn) return {};
  const namen = [...new Set(wenn.match(/[A-Za-z_]\w*/g) ?? [])].filter((n) => !WOERTER.has(n));
  const zahl = (n: string) => new RegExp(`${n}\\s*[<>=]`).test(wenn);
  for (let maske = 0; maske < 2 ** namen.length; maske++) {
    const v = Object.fromEntries(
      namen.map((n, i) => {
        const an = (maske >> i) % 2 === 1;
        return [n, zahl(n) ? (an ? 99 : 0) : an];
      }),
    );
    if (erfuellt(wenn, v)) return v;
  }
  return null;
}

/** Ein Betreten: der Dialog mit der ersten Wahl bis zum Ende; Ausgabe: Variablen danach. */
function durchlauf(json: string, knoten: string, v: Dialogvariablen): Dialogvariablen {
  const g = new Geschichte(json, still, v, "Kim");
  g.starte(knoten);
  for (let i = 0; i < HOECHSTENS; i++) {
    const schritt = g.weiter();
    if (schritt.art === "ende") break;
    if (schritt.art === "wahl") g.waehle(0);
  }
  return { ...v, ...g.variablen() };
}

/** Schwenks im zweiten Durchlauf (für den Bericht). */
function schwenks(json: string, knoten: string, v: Dialogvariablen): number {
  const g = new Geschichte(json, still, v, "Kim");
  g.starte(knoten);
  let zahl = 0;
  for (let i = 0; i < HOECHSTENS; i++) {
    const schritt = g.weiter();
    if (schritt.art === "ende") break;
    if (schritt.art === "wahl") g.waehle(0);
    else if ("schwenk" in schritt.zeile.tags) zahl++;
  }
  return zahl;
}

describe("Vorstellungen beim Betreten", () => {
  const alle = faelle();

  it("findet Ankünfte zu Fuß und Eingänge", () => {
    expect(alle.length).toBeGreaterThan(20);
  });

  it("beim zweiten Betreten läuft keine Vorstellung wieder (0 Befunde)", () => {
    const befunde = alle.flatMap((f) => {
      if (GEPRUEFT[f.wo]) return [];
      const [datei = "", knoten = ""] = f.dialog.split(".", 2);
      const json = geschichte(datei);
      let v = erfuellend(f.wenn);
      if (!v) return [`${f.wo}: Bedingung nie erfüllbar (${f.wenn ?? ""})`];
      /** Liefe der Dialog beim nächsten Betreten (Bedingung wahr und mehr als Vorstellung)? */
      const laeuft = (w: Dialogvariablen) =>
        (!f.wenn || erfuellt(f.wenn, w)) &&
        !nurVorstellung(json, { datei, knoten }, w, "Kim", KEINE_QUEST);
      // Das erste Betreten läuft immer (Karte neu); danach nur, solange er mehr tut.
      v = durchlauf(json, knoten, v);
      for (let mal = 1; mal < BETRETEN && laeuft(v); mal++) v = durchlauf(json, knoten, v);
      if (!laeuft(v)) return [];
      return [`${f.wo} → ${f.dialog}: läuft wieder, ${schwenks(json, knoten, v)} Schwenks`];
    });
    expect(befunde).toEqual([]);
  });

  it("jede Ausnahme gibt es noch", () => {
    const orte = new Set(alle.map((f) => f.wo));
    expect(Object.keys(GEPRUEFT).filter((w) => !orte.has(w))).toEqual([]);
  });
});
