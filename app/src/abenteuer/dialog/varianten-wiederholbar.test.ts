/**
 * Jede Variante lässt sich gleich noch einmal spielen (Wunsch des Autors, 27.12.2026): Nach jeder
 * Variantenpartie, gleich wie sie ausging, bietet dieselbe Figur (oder der Varianten-Tisch) an den
 * echten Dialogen eine weitere Partie derselben Variante an.
 * Warum: Nach einem Sieg hörten sieben Figuren einfach auf, das Funkschach ging nur ein einziges Mal,
 * und Greta spielte nach dem Abschied nicht mehr blind.
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Dialogvariablen, type Wirkungen } from "./geschichte";

const INHALTE = "../../../../inhalte/abenteuer/";
const lies = (pfad: string) => readFileSync(new URL(INHALTE + pfad, import.meta.url), "utf8");

interface Begegnung {
  readonly kennung: string;
  readonly variante?: string;
  readonly danach?: string;
}
const DATEN = JSON.parse(lies("begegnungen.json")) as { begegnungen: readonly Begegnung[] };
const VARIANTEN = DATEN.begegnungen.filter((b) => b.variante);

/** Ohne `danach`: der Dialog, den man danach wieder anspricht. */
const WIEDER: Readonly<Record<string, string>> = {
  "wegCrossroadsPinewood.blindschach": "weg-crossroads-pinewood.greta",
  "crossroads.schach960": "crossroads-raststaette.varianten_tisch",
};
/** So tief sucht die Probe durch die Antworten (Tisch: „Noch eine.“, dann die Variante). */
const TIEFE = 4;

const quellen = new Map<string, string>();
function quelle(sprache: string, datei: string): string {
  const pfad = `dialoge/${sprache}/${datei}.ink`;
  const fertig = quellen.get(pfad);
  if (fertig) return fertig;
  const neu =
    new Compiler(lies(pfad), new CompilerOptions(null, [], true)).Compile().ToJson() ?? "";
  quellen.set(pfad, neu);
  return neu;
}

/** `wegGhostCapital.abe` → `WegGhostCapitalAbe` (wie regeln/dialogvariablen.ts). */
const gross = (k: string) =>
  k
    .split(".")
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
    .join("");

/** Alles gelernt, Tag, am Platz; der Tisch weiß, welche Partie lief. */
function stand(b: Begegnung, ausgang: string): Dialogvariablen {
  const tisch = b.kennung.split(".")[1] ?? "";
  return {
    [`ausgang${gross(b.kennung)}`]: ausgang,
    [`siege${gross(b.kennung)}`]: ausgang === "sieg" ? 1 : 0,
    [`partien${gross(b.kennung)}`]: 1,
    amplatz: true,
    stunde: 14,
    tischPartie: b.kennung.startsWith("crossroads.") ? tisch : "",
    funkschachFertig: true,
    gretaGetroffen: true,
    musikhausOffen: true,
    blaeserGetroffen: true,
    varianteDreischachGelernt: true,
    varianteAtomschachGelernt: true,
    varianteKoenigDerHuegelGelernt: true,
    varianteKoenigsrennenGelernt: true,
    varianteRaeuberschachGelernt: true,
    varianteNebelschachGelernt: true,
    varianteEntenschachGelernt: true,
    varianteFalkeUndBisonGelernt: true,
    varianteDracheGelernt: true,
    varianteTandemGelernt: true,
    varianteBlindschachGelernt: true,
    varianteSchach960Gelernt: true,
  };
}

/** Beginnt auf einem der Wege durch die Antworten eine Partie derselben Variante? */
function gehtNochmal(sprache: string, b: Begegnung, ausgang: string, extra: Dialogvariablen = {}) {
  const [datei = "", knoten = ""] = (b.danach ?? WIEDER[b.kennung] ?? "").split(".");
  const gleiche = new Set(VARIANTEN.filter((v) => v.variante === b.variante).map((v) => v.kennung));
  const suche = (weg: readonly number[]): boolean => {
    let gestartet = false;
    const wirkungen = new Proxy<Wirkungen>({} as Wirkungen, {
      get: (_, name) => (wert: unknown) => {
        if (name === "beginnePartie" && gleiche.has(String(wert))) gestartet = true;
      },
    });
    const g = new Geschichte(
      quelle(sprache, datei),
      wirkungen,
      { ...stand(b, ausgang), ...extra },
      "Kim",
    );
    g.starte(knoten);
    const rest = [...weg];
    for (;;) {
      const s = g.weiter();
      if (gestartet) return true;
      if (s.art === "ende") return false;
      if (s.art === "zeile") continue;
      const naechste = rest.shift();
      if (naechste === undefined)
        return weg.length < TIEFE && s.wahlen.some((_, i) => suche([...weg, i]));
      g.waehle(naechste);
    }
  };
  return suche([]);
}

describe.each(VARIANTEN.map((b) => [b.kennung, b] as const))("%s", (_, b) => {
  it.each(["sieg", "remis", "niederlage"])("nach %s gleich noch eine (de und en)", (ausgang) => {
    expect(gehtNochmal("de", b, ausgang)).toBe(true);
    expect(gehtNochmal("en", b, ausgang)).toBe(true);
  });
});

it("Greta spielt auch nach dem Abschied weiter: Blindschach am Spieleabend", () => {
  const b = VARIANTEN.find((v) => v.kennung === "wegCrossroadsPinewood.blindschach");
  if (!b) throw new Error("Begegnung fehlt");
  const abend = { abschiedGesehen: true, spieleabendTag: true, stunde: 19 };
  expect(gehtNochmal("de", b, "sieg", abend)).toBe(true);
});
