/**
 * Dauertest Zeichentiefe der Fahrzeuge (Befund des Autors 22.12.2026: „Läuft der Held von unten auf
 * ein Auto zu, verschwindet sein Kopf unter dem Auto“), mit den echten Bögen aus dem privaten Paket.
 *
 * Regel: Wer südlich des Bodengrundrisses steht (Fußstreifen an seiner Unterkante), liegt über dem
 * Wagen; wer nördlich steht (Fußstreifen an seiner Oberkante), darunter. Held, Begleiter und
 * Statisten haben auf freiem Boden ihren Punkt als Tiefe, der Fußstreifen liegt KOERPER_OBEN bis
 * KOERPER_UNTEN darunter (heldkoerper.ts). Die Tiefe des Wagens muss also zwischen
 * „Oberkante − KOERPER_UNTEN“ und „Unterkante − KOERPER_OBEN − FIGURENSPIEL_PX“ liegen (Begleiter und
 * Figuren dürfen bis FIGURENSPIEL_PX in den Grundriss ragen und gelten dann noch als südlich). An den Seiten gibt es dann kein
 * Umspringen: Wer daneben weitergeht, behält seine Tiefe, der Wagen seine.
 * Geprüft: jeder Bogen in allen acht Richtungen (gerade Route ohne Fahrbahn), dazu jede Route aller
 * Karten mit Gegenspur und jedem Bild Schritt für Schritt (Kurven, Züge, Spuren, Tunnelenden). Unter
 * einer Brücke (Bild berührt ihre Fläche) liegt der Wagen unter dem Deck (bruecke.ts); dort zählt nur,
 * dass er darunter bleibt.
 * Ohne privates Paket übersprungen.
 */
import { readdirSync, readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));
vi.mock("./sitzumriss", async (original) => {
  const m = await original<typeof import("./sitzumriss")>();
  const { PIXEL } = await import("./fahrzeugbogenpixel.testhilfe");
  return { ...m, pixelDesRahmens: (r: { key: string }) => PIXEL.get(r.key) ?? null };
});

import {
  brueckenflaechen,
  tiefeUnterBruecke,
  tiefeUnterBrueckeBild,
  type Brueckenflaeche,
} from "./bruecke";
import { liesFahrbahnen, type Fahrbahn } from "./fahrbahn";
import { SPALTEN, dichteVon, fahrzeuglaenge, type Fahrzeugbild } from "./fahrzeugbogen";
import { attrappe, fahrzeugordner, ladeBoegen, schluessel } from "./fahrzeugbogenpixel.testhilfe";
import { FIGURENSPIEL_PX, misseUmrisse, type Rechteck, type Umrisse } from "./fahrzeuggrundriss";
import { passeBoegenAn } from "./fahrzeugpassung";
import { KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";
import type { Moebel, Moebelangabe } from "./moebel";
import { moebellage, type Moebelobjekt } from "./moebellage";
import { routenMitGegenverkehr } from "./verkehrsbelegung";
import { laenge, type Route } from "./verkehrsroute";
import { wagengrundrisse, wagenlagen } from "./wagenlage";

const K = 16;
/** Schrittweite entlang der Routen der Karten (Felder). */
const SCHRITT = 0.5;
/** Länge der geraden Proberoute je Richtung (Felder), Mitte des Fahrzeugs in ihrer Mitte. */
const PROBE = 30;
const START = 40;
/** Richtungen der Spalten (N, NO, O, SO, S, SW, W, NW) als Schritt auf dem Raster. */
const SCHRITTE: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
];
const inhalte = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const ordner = fahrzeugordner();

/** Alles, was eine Messung braucht. */
interface Mess {
  readonly boegen: Record<string, Fahrzeugbild>;
  readonly umrisse: Map<string, Umrisse>;
}

/** Eine Route mit allen Pflichtfeldern. */
function proberoute(name: string, art: string, punkte: Route["punkte"]): Route {
  return {
    name,
    art,
    punkte,
    radien: punkte.map(() => 0),
    dichte: "stadt",
    takt: [0, 0],
    hoechstens: 1,
    tempo: 4,
    bilder: [],
    halt: null,
    wenn: null,
    gegen: 0,
  };
}

/**
 * Befunde eines Fahrzeugs an der Stelle `s`: je Wagen Tiefe gegen seinen Grundriss (oben, unten).
 * Unter einer Brücke nur: unter dem Deck.
 */
function befundeBei(
  wo: string,
  f: { bild: string; laenge: number; route: Route },
  s: number,
  boegen: Readonly<Record<string, Fahrzeugbild>>,
  mess: Mess,
  fahrbahnen: readonly Fahrbahn[],
  bruecken: readonly Brueckenflaeche[],
): string[] {
  const lagen = wagenlagen(f, s, boegen, fahrbahnen, K, mess.umrisse);
  const grundrisse = wagengrundrisse(f, s, boegen, mess.umrisse, fahrbahnen, K);
  return lagen.flatMap((w, i) => {
    const g = grundrisse[i] as Rechteck;
    // Unter einer Brücke liegt der Wagen unter dem Deck (bruecke.ts), wie in verkehrsschicht.ts.
    if (tiefeUnterBrueckeBild(bruecken, bildVon(w), w.tiefe, K) !== null) return [];
    const nord = g.y - KOERPER_UNTEN;
    const sued = g.y + g.hoehe - KOERPER_OBEN - FIGURENSPIEL_PX;
    if (w.tiefe > nord && w.tiefe < sued) return [];
    const zahl = (n: number) => n.toFixed(1);
    return [
      `${wo} ${w.teil} ${w.lage.richtung}: Tiefe ${zahl(w.tiefe)}, erlaubt ${zahl(nord)} bis ${zahl(sued)}`,
    ];
  });
}

/** Bildrechteck eines Wagens (Ursprung in der Mitte, Maßstab 1/Dichte) wie in verkehrsschicht.ts. */
function bildVon(w: ReturnType<typeof wagenlagen>[number]): Brueckenflaeche {
  const halb = w.bogen.angabe.zelle / dichteVon(w.bogen.angabe) / 2;
  return { links: w.x - halb, oben: w.y - halb, rechts: w.x + halb, unten: w.y + halb };
}

/**
 * Wo die Bildregel der Brücke (tiefeUnterBrueckeBild) eine andere Tiefe gibt als die Regel nach dem
 * Tiefenpunkt allein (tiefeUnterBruecke): nur dort ändert sie etwas.
 */
const andersAlsPunktregel: typeof befundeBei = (wo, f, s, boegen, mess, fahrbahnen, bruecken) =>
  wagenlagen(f, s, boegen, fahrbahnen, K, mess.umrisse).flatMap((w) => {
    const punkt = tiefeUnterBruecke(bruecken, w.x, w.tiefe) ?? w.tiefe;
    const bild = tiefeUnterBrueckeBild(bruecken, bildVon(w), w.tiefe, K) ?? w.tiefe;
    return punkt === bild ? [] : [`${wo} ${w.lage.richtung}: ${punkt} statt ${bild}`];
  });

/** Jeder Bogen in allen acht Richtungen auf einer geraden Route ohne Fahrbahn. */
function befundeRichtungen(mess: Mess): string[] {
  return Object.entries(mess.boegen).flatMap(([teil, b]) =>
    SPALTEN.flatMap((himmel, i) => {
      const [dx, dy] = SCHRITTE[i] ?? [0, 0];
      const art = b.angabe.gleismitte ? "zug" : "auto";
      const route = proberoute(`probe-${himmel}`, art, [
        { x: START, y: START },
        { x: START + dx * PROBE, y: START + dy * PROBE },
      ]);
      const f = { bild: teil, laenge: fahrzeuglaenge(teil, mess.boegen, K) ?? 2, route };
      return befundeBei(`Richtung ${himmel}`, f, laenge(route) / 2, mess.boegen, mess, [], []);
    }),
  );
}

/** Brückenflächen einer Karte (Möbel mit Art „bruecke“). */
function brueckenDer(karte: object, katalog: Readonly<Record<string, Moebelangabe>>) {
  const objekte = (
    karte as { layers: { objects?: (Moebelobjekt & { type?: string; name?: string })[] }[] }
  ).layers
    .flatMap((e) => e.objects ?? [])
    .filter((o) => o.type === "moebel" && o.name && katalog[o.name]?.art === "bruecke");
  const moebel = objekte.map(
    (o) => moebellage(o.name ?? "", katalog[o.name ?? ""] as Moebelangabe, o) as Moebel,
  );
  return brueckenflaechen(moebel, K);
}

/** Jede Route jeder Karte, jedes Bild, Schritt für Schritt. */
function befundeKarten(mess: Mess, befund = befundeBei): string[] {
  const katalog: Record<string, Moebelangabe> = {};
  for (const d of readdirSync(new URL("moebel/", inhalte)).filter((n) => n.endsWith(".json")))
    Object.assign(
      katalog,
      JSON.parse(readFileSync(new URL(`moebel/${d}`, inhalte), "utf8")).moebel,
    );
  const aus: string[] = [];
  for (const d of readdirSync(new URL("karten/", inhalte)).filter((n) => n.endsWith(".json"))) {
    const karte = JSON.parse(readFileSync(new URL(`karten/${d}`, inhalte), "utf8")) as object;
    const routen = routenMitGegenverkehr(karte);
    if (!routen.length) continue;
    const fahrbahnen = liesFahrbahnen(karte);
    const bruecken = brueckenDer(karte, katalog);
    const je = passeBoegenAn(attrappe(mess.boegen), mess.boegen, routen, fahrbahnen, K, schluessel);
    for (const r of routen) {
      const rb = je.get(r.name) ?? mess.boegen;
      for (const bild of r.bilder) {
        if (!bild.split("+").every((t) => rb[t])) continue; // ohne Bogen: Katalogbild (eigener Test)
        const f = { bild, laenge: fahrzeuglaenge(bild, rb, K) ?? 2, route: r };
        for (let s = 0; s <= laenge(r); s += SCHRITT)
          aus.push(...befund(`${d} ${r.name} ${s}`, f, s, rb, mess, fahrbahnen, bruecken));
      }
    }
  }
  return aus;
}

it.skipIf(!ordner)(
  "wer südlich am Fahrzeug steht, liegt darüber, wer nördlich steht, darunter (echte Bögen)",
  async () => {
    const boegen = await ladeBoegen(ordner);
    const mess: Mess = { boegen, umrisse: misseUmrisse(attrappe(boegen), boegen, schluessel) };
    const befunde = [...befundeRichtungen(mess), ...befundeKarten(mess)];
    // Eine Zeile je Bogen und Richtung reicht für die Meldung.
    const kurz = [...new Set(befunde.map((b) => b.replace(/ \d+(\.\d+)?:/, ":")))];
    expect(kurz.slice(0, 40), `${befunde.length} Befunde`).toEqual([]);
  },
  300_000,
);

// Verifizierer 22.12.2026 (teil25): Die Bildregel zog auch den Bus an der Haltestelle neben einer
// Brücke unter das Deck (Ironwood 476,5 → 429, Park Maple Falls 275,5 → 223).
it.skipIf(!ordner)(
  "die Bildregel der Brücke ändert nur Wagen, die senkrecht unter der Glasbrücke durchfahren",
  async () => {
    const boegen = await ladeBoegen(ordner);
    const mess: Mess = { boegen, umrisse: misseUmrisse(attrappe(boegen), boegen, schluessel) };
    const anders = befundeKarten(mess, andersAlsPunktregel);
    expect(anders.length).toBeGreaterThan(0);
    const karten = new Set(anders.map((z) => z.split(" ")[0]));
    expect([...karten]).toEqual(["weg-ironwood-silicon-glasbruecke.json"]);
    expect(anders.filter((z) => !/ (oben|unten): /.test(z))).toEqual([]);
  },
  300_000,
);
