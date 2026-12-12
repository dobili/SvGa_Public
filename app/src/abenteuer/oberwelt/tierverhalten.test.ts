/**
 * Prüfung: Jedes Tier der Szenen hat ein Verhalten, das zu seiner Art passt (Befund des Autors
 * 12.12.2026: „Viele sitzen, die in der Natur nicht sitzen, Rehe stehen, äsen oder liegen“). Die
 * erlaubten Verhalten je Tiergruppe stehen in tierarten.json unter `natuerlich` (gleiche Namen für
 * App und Bilder, S3). Bekannte Fälle stehen in OFFEN; die Liste darf nur schrumpfen (Ziel leer):
 * Kuh, Reh, Hirsch und Ziege „sitzen“ → „liegen“ (S1 in den Szenen, sobald S3 die Liegebilder liefert).
 * Stand 12.12.2026: S3 hat die Liegebilder geliefert (schluss/bilder bf69aeb8e); S1 stellt die zwölf
 * Szenentiere um und setzt dann OBERGRENZE auf 0 (vorher zeigte „liegen“ ohne Liegebild das Standbild).
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import tierarten from "./tierarten.json";
import { tierartVon } from "./tiere";

const SZENEN = join(__dirname, "../../../../inhalte/abenteuer/szenen");
/** Ohne Verhalten in der Szene gilt „sitzen“ (wie die App, belebung.ts). */
const VORGABE = "sitzen";

/** Bekannte unnatürliche Fälle „szene:name:verhalten“ (12.12.2026), nur noch zu beheben. */
const OFFEN: ReadonlySet<string> = new Set([
  "kuerbishof-hof:kuh1:sitzen",
  "kuerbishof-hof:kuh3:sitzen",
  "pinewood-camp-aussen:reh:sitzen",
  "summit-city-aussen:ziegen:sitzen",
  "summit-city-aussen:kuh:sitzen",
  "weg-cedar-riverton-zedernwald:hirsch:sitzen",
  "weg-desert-summit-bergstrasse:ziegen:sitzen",
  "weg-maple-cedar-landstrasse-flohmarkt-leer:kuehe:sitzen",
  "weg-maple-cedar-landstrasse-gatter-offen-leer:kuehe:sitzen",
  "weg-maple-cedar-landstrasse-gatter-offen:kuehe:sitzen",
  "weg-maple-cedar-landstrasse:kuehe:sitzen",
  "weg-maple-cedar-zedernpfad:reh:sitzen",
]);
/** Obergrenze der Befunde insgesamt; sinkt nur (12.12.2026: 12 Huftiere sitzen, Ziel „liegen“). */
const OBERGRENZE = 12;

type Gruppe = { readonly arten: readonly string[]; readonly verhalten: readonly string[] };
const GRUPPEN: readonly (readonly [string, Gruppe])[] = Object.entries(
  tierarten.natuerlich,
).flatMap(([name, g]) => (typeof g === "string" ? [] : [[name, g] as const]));

/** Erlaubte Verhalten einer Art, oder null (Art ohne Gruppe). */
function erlaubt(art: string): readonly string[] | null {
  return GRUPPEN.find(([, g]) => g.arten.includes(art))?.[1].verhalten ?? null;
}

interface Szenentier {
  readonly name: string;
  readonly typ: string;
  readonly bild?: string;
  readonly eigenschaften?: { readonly verhalten?: string };
}

/** Alle Befunde „szene:name:verhalten“ über alle Szenen. */
function befunde(): string[] {
  return readdirSync(SZENEN)
    .filter((d) => d.endsWith(".json"))
    .flatMap((d) => {
      const szene = JSON.parse(readFileSync(join(SZENEN, d), "utf8")) as {
        belebung?: readonly Szenentier[];
      };
      return (szene.belebung ?? []).flatMap((o) => {
        const art = o.typ === "tier" ? tierartVon(o.name, o.bild ?? null) : null;
        const verhalten = o.eigenschaften?.verhalten ?? VORGABE;
        const liste = art ? erlaubt(art) : null;
        return liste && !liste.includes(verhalten)
          ? [`${d.slice(0, -5)}:${o.name}:${verhalten}`]
          : [];
      });
    });
}

describe("Tiere verhalten sich ihrer Art gemäß", () => {
  it("jede Art des Katalogs gehört zu genau einer Tiergruppe", () => {
    for (const art of Object.keys(tierarten.arten)) {
      const treffer = GRUPPEN.filter(([, g]) => g.arten.includes(art));
      expect(treffer.length, art).toBe(1);
    }
  });

  it("keine neuen unnatürlichen Verhalten in den Szenen (Obergrenze sinkt nur)", () => {
    const alle = befunde();
    expect(alle.length, alle.join("\n")).toBeLessThanOrEqual(OBERGRENZE);
    for (const f of OFFEN) expect(alle, `behoben? ${f} aus OFFEN streichen`).toContain(f);
  });
});
