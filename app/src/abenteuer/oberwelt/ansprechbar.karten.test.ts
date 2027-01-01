/**
 * Dauertest über alle Karten und Fassungen: Jede Figur und jeder ansprechbare Statist ist von
 * einem Feld aus zu treffen, das der Held zu Fuß erreicht (ansprechbar.ts); dazu jeder Platz aus
 * den Tagesabläufen. Befund des Autors, 1.1.2027: die alte Dame in der Sitznische des Diners.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { standStattSitz, type Tagesablaeufe } from "../regeln/tagesablauf";
import { ansprechbar, gehbereich, type Feld, type Gehbereich } from "./ansprechbar";
import type { Ausloeser } from "./ausloeserebene";
import type { Sperrangabe, Tiledkarte } from "./begehbar";

const KACHEL = 16;
const ZEITGRENZE_MS = 120000;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);

/**
 * Gewollt nicht anzusprechen: „Karte Name“ → Grund. Nur kürzen oder mit Grund ergänzen.
 */
const GEPRUEFT: Readonly<Record<string, string>> = {
  // Der Garten hinter der Villa ist umzäunt; der Mann gehört zum Straßenbild (1.1.2027).
  "mapleFalls.aussen laubharker": "harkt im umzäunten Garten, Kulisse",
};

function lies<T>(pfad: string): T {
  return JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;
}

interface Ort {
  readonly kennung: string;
  readonly karten: readonly {
    readonly kennung: string;
    readonly datei: string;
    readonly zustaende?: Readonly<Record<string, string>>;
  }[];
  readonly ausloeser?: readonly {
    readonly name: string;
    readonly art: string;
    readonly karte?: string;
  }[];
}

const orte = lies<{ orte: Ort[] }>("orte.json").orte;
const ablaeufe = lies<Tagesablaeufe>("tagesablaeufe.json");
const moebel: Record<string, Sperrangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  Object.assign(moebel, lies<{ moebel: Record<string, Sperrangabe> }>(`moebel/${datei}`).moebel);
}

type Objekt = NonNullable<Tiledkarte["layers"][number]["objects"]>[number];
const eigenschaft = (o: Objekt, name: string): unknown =>
  o.properties?.find((p) => p.name === name)?.value;
const feldVon = (o: Objekt): Feld => ({
  x: Math.round((o.x ?? 0) / KACHEL),
  y: Math.round((o.y ?? 0) / KACHEL),
});

/** Figuren und ansprechbare Statisten einer Karte als Ziele des Aktionsknopfs. */
function ziele(karte: Tiledkarte): Ausloeser[] {
  return karte.layers
    .flatMap((e) => e.objects ?? [])
    .flatMap((o): Ausloeser[] => {
      const statist = o.type === "statist" && typeof eigenschaft(o, "sagt") === "string";
      if (!statist && o.type !== "figur") return [];
      const sitzt = typeof eigenschaft(o, "sitzt") === "string";
      const typ = statist ? "statist" : "figur";
      return [{ name: o.name ?? "", typ, ...feldVon(o), ...(sitzt ? { sitzt: "unten" } : {}) }];
    });
}

/** Die Plätze der Tagesabläufe auf einer Karte als Ziele. */
function stationen(karte: string): Ausloeser[] {
  return Object.entries(ablaeufe.figuren).flatMap(([person, ablauf]) =>
    (ablauf.bloecke ?? []).flatMap((b): Ausloeser[] => {
      if (b.karte !== karte || !b.feld) return [];
      const stand = standStattSitz(person, b);
      const [x = 0, y = 0] = stand ?? b.feld;
      const sitzt = !stand && b.tut?.startsWith("sitzt") === true;
      return [{ name: person, typ: "figur", x, y, ...(sitzt ? { sitzt: "unten" } : {}) }];
    }),
  );
}

/** Von wo der Held kommt: alle Übergänge der Karte und „start“. */
function starts(ort: Ort, kennung: string, karte: Tiledkarte): Feld[] {
  const namen = new Set(
    (ort.ausloeser ?? [])
      .filter((a) => a.art === "uebergang" && (!a.karte || a.karte === kennung))
      .map((a) => a.name),
  );
  return karte.layers
    .flatMap((e) => e.objects ?? [])
    .filter((o) => o.type !== "moebel" && (namen.has(o.name ?? "") || o.name === "start"))
    .map(feldVon);
}

/** Befunde einer Karte in allen Fassungen. */
function pruefe(ort: Ort, eintrag: Ort["karten"][number]): string[] {
  const befunde = new Set<string>();
  for (const datei of new Set([eintrag.datei, ...Object.values(eintrag.zustaende ?? {})])) {
    const karte = lies<Tiledkarte>(datei);
    const bereich: Gehbereich = gehbereich(
      karte,
      moebel,
      starts(ort, eintrag.kennung, karte),
      KACHEL,
    );
    if (bereich.felder.length === 0) continue;
    for (const z of [...ziele(karte), ...stationen(eintrag.kennung)]) {
      if (GEPRUEFT[`${eintrag.kennung} ${z.name}`] || ansprechbar(bereich, z)) continue;
      befunde.add(`${datei} ${z.name} (${z.x}, ${z.y})${z.sitzt ? " sitzt" : ""}`);
    }
  }
  return [...befunde];
}

describe("Ansprechbare Figuren", () => {
  it(
    "jede Figur und jeder sprechende Statist ist zu Fuß zu erreichen",
    () => {
      const befunde = orte.flatMap((ort) => ort.karten.flatMap((k) => pruefe(ort, k)));
      expect(befunde).toEqual([]);
    },
    ZEITGRENZE_MS,
  );
});
