/**
 * Tests der Szenenkarten (skripte/szenenkarten.mjs, Spieltest P1): Szenen trennen, Fotos wählen,
 * „Davor“-Satz, Karte als Markdown und das Schreiben auf die Platte mit einem kleinen Protokoll.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  baueSzenen,
  davorSatz,
  GESPRAECHSPAUSE_MS,
  liesEreignisse,
  schreibeAlle,
  schreibeKarte,
  FOTOS_HOECHSTENS,
  figurName,
  sprecherImBild,
  sprecherName,
  waehleFotos,
} from "../../skripte/szenenkarten.mjs";
import type { Szene } from "../../skripte/szenenkarten.mjs";
import type { Ereignis, Zeilenereignis } from "./protokolltypen";

let zaehler = 0;
function zeile(
  karte: string,
  sprecher: string,
  zeit: number,
  rest: Partial<Zeilenereignis> = {},
): Zeilenereignis {
  zaehler += 1;
  return {
    art: "zeile",
    nr: zaehler,
    sprecher,
    text: `Text ${zaehler}`,
    wahlen: [],
    zeit,
    foto: `${String(zaehler).padStart(5, "0")}.jpg`,
    held: "5,11",
    akt: 1,
    karte,
    fassung: "grund",
    stunde: 9,
    licht: "tag",
    quests: ["a:0"],
    figuren: [{ name: "mae", x: 6, y: 11, blick: "links" }],
    ...rest,
  };
}

describe("baueSzenen", () => {
  it("trennt bei Kartenwechsel und Pause; die Partie gehört zur Szene davor", () => {
    zaehler = 0;
    const e: Ereignis[] = [
      zeile("a.diner", "Mae", 0),
      zeile("a.diner", "Kim", 1000),
      { art: "antwort", zeile: 2, antwort: "Ja" },
      zeile("a.diner", "Mae", 1000 + GESPRAECHSPAUSE_MS + 1),
      { art: "karte", nr: 1, von: "a.diner", nach: "a.steg", akt: 1, dauerMs: 1500 },
      zeile("a.steg", "Okafor", 99_000_000),
      {
        art: "partie",
        nr: 1,
        kennung: "p1",
        karte: "a.steg",
        akt: 1,
        startFen: "x",
        zuege: ["e2e4"],
        eigeneFarbe: "white",
        ausgang: "sieg",
        ende: "matt",
        halbzuege: 1,
        ms: 5000,
      },
    ];
    const s = baueSzenen(e);
    expect(s.map((x) => x.zeilen.length)).toEqual([2, 1, 1]);
    expect(s[0]?.antworten.get(2)).toBe("Ja");
    expect(s[2]?.anreise?.dauerMs).toBe(1500);
    expect(s[2]?.partien).toHaveLength(1);
    expect(s.map((x) => x.nr)).toEqual([1, 2, 3]);
  });
});

describe("waehleFotos", () => {
  it("nimmt erste, mittlere, letzte; bei zwei Zeilen beide, bei einer eine", () => {
    zaehler = 0;
    const z = [1, 2, 3, 4, 5].map((i) => zeile("k", "A", i));
    expect(waehleFotos(z).map((x) => x.nr)).toEqual([1, 3, 5]);
    expect(waehleFotos(z.slice(0, 2))).toHaveLength(2);
    expect(waehleFotos(z.slice(0, 1))).toHaveLength(1);
  });
});

describe("davorSatz und Karte", () => {
  it("fasst die letzten drei Szenen zusammen und zeigt Anwesende, Foto und Antwort", () => {
    zaehler = 0;
    const e: Ereignis[] = [];
    for (let i = 0; i < 5; i++) {
      e.push({ art: "karte", nr: i, von: "x", nach: `k${i}`, akt: 1, dauerMs: 100 });
      e.push(zeile(`k${i}`, `S${i}`, i * 100_000));
    }
    e.push({ art: "antwort", zeile: 5, antwort: "Gern" });
    const s = baueSzenen(e);
    const davor = davorSatz(s, 4);
    expect(davor).toContain("k1");
    expect(davor).toContain("k3");
    expect(davor).not.toContain("k0,");
    expect(davorSatz(s, 0)).toContain("Anfang");
    const letzte = s[4];
    if (!letzte) throw new Error("Szene fehlt");
    const md = schreibeKarte(letzte, davor, (f) => `fotos/${f.foto}`);
    expect(md).toContain(
      "Figuren im Kameraausschnitt (irgendwann in der Szene, auch unter dem Dialogfenster): Mae",
    );
    expect(md).toContain("![Zeile 5");
    expect(md).toContain("Antwort des Spielers: „Gern“");
    expect(md).toContain("blickt links");
  });
});

describe("schreibeAlle", () => {
  it("liest das Protokoll, schreibt Karten, Index und kopiert Fotos; kaputte Zeile stört nicht", () => {
    zaehler = 0;
    const wurzel = mkdtempSync(join(tmpdir(), "szenenkarten-"));
    mkdirSync(join(wurzel, "p", "fotos"), { recursive: true });
    const z1 = zeile("a.diner", "Mae", 0);
    const z2 = zeile("a.diner", "Kim", 500);
    writeFileSync(join(wurzel, "p", "fotos", z1.foto), "bild");
    writeFileSync(join(wurzel, "p", "fotos", z2.foto), "bild");
    writeFileSync(
      join(wurzel, "p", "ereignisse.jsonl"),
      `${JSON.stringify(z1)}\n{kaputt\n${JSON.stringify(z2)}\n`,
    );
    expect(
      liesEreignisse(readFileSync(join(wurzel, "p", "ereignisse.jsonl"), "utf8")),
    ).toHaveLength(2);
    const zahl = schreibeAlle(join(wurzel, "p"), join(wurzel, "z"));
    expect(zahl).toBe(1);
    expect(existsSync(join(wurzel, "z", "szene-001.md"))).toBe(true);
    expect(existsSync(join(wurzel, "z", "fotos", z1.foto))).toBe(true);
    expect(readFileSync(join(wurzel, "z", "index.md"), "utf8")).toContain("a.diner");
  });
});

describe("Sprecher in der Karte (Mängel aus dem Lauf Akt 1, 7.12.2026)", () => {
  it("trennt den angeklebten Flüsterzusatz vom Namen", () => {
    expect(sprecherName("Ambrosenur du hörst ihn")).toBe("Ambrose (geflüstert, nur du hörst ihn)");
    expect(sprecherName("Mae")).toBe("Mae");
  });

  it("sagt, ob der Sprecher im Ausschnitt steht", () => {
    expect(sprecherImBild(zeile("a.diner", "Mae", 0))).toBe("ja");
    expect(sprecherImBild(zeile("a.diner", "Jonah", 0))).toBe("nein");
    expect(sprecherImBild(zeile("a.diner", "", 0))).toBe("Erzähler");
  });

  it("nennt gleiche Szenen im Davor-Satz nur einmal", () => {
    zaehler = 0;
    const szenen = baueSzenen([
      zeile("a.diner", "Mae", 0, { text: "Gleich" }),
      zeile("a.diner", "Mae", GESPRAECHSPAUSE_MS * 2, { text: "Gleich" }),
      zeile("a.diner", "Mae", GESPRAECHSPAUSE_MS * 4, { text: "Neu" }),
    ]);
    expect(davorSatz(szenen, 2).split("; dann ")).toHaveLength(1);
  });
});

describe("Namen und Fotos (Lauf Akt 3, 7.12.2026)", () => {
  it("nennt Figuren mit Namen statt Kennung", () => {
    expect(figurName("gefolge:juno")).toMatch(/\(Begleitung\)$/);
    expect(figurName("unbekannteKennung")).toBe("unbekannteKennung");
    expect(figurName("junoClub")).toBe(figurName("juno"));
    expect(figurName("begleiter:ambrose")).toBe(`${figurName("ambrose")} (Begleitung)`);
  });

  it("zeigt lange Szenen mit mehr Fotos, höchstens FOTOS_HOECHSTENS", () => {
    zaehler = 0;
    const viele = Array.from({ length: 50 }, (_, i) => zeile("a.diner", "Mae", i));
    const fotos = waehleFotos(viele);
    expect(fotos).toHaveLength(4);
    expect(fotos[0]).toBe(viele[0]);
    expect(fotos.at(-1)).toBe(viele[49]);
    const sehrViele = Array.from({ length: 200 }, (_, i) => zeile("a.diner", "Mae", i));
    expect(waehleFotos(sehrViele)).toHaveLength(FOTOS_HOECHSTENS);
  });
});

/** Szene Nummer i; scheitert laut, wenn sie fehlt. */
function erste(szenen: readonly Szene[], i: number): Szene {
  const s = szenen[i];
  if (!s) throw new Error(`Szene ${i} fehlt`);
  return s;
}

describe("Werkzeugmängel aus P6 (Akt 1, 7.12.2026)", () => {
  const ansprechen = (ding: string, mal: number, zeit: number): Ereignis => ({
    art: "ansprechen",
    karte: "a.weg",
    ding,
    grund: "umsehen",
    mal,
    zeit,
  });

  it("trennt das zweite Ansprechen und kennzeichnet es", () => {
    zaehler = 0;
    const szenen = baueSzenen([
      ansprechen("carla", 1, 0),
      zeile("a.weg", "Carla", 10),
      ansprechen("carla", 2, 20),
      zeile("a.weg", "Carla", 30),
    ]);
    expect(szenen).toHaveLength(2);
    const md = schreibeKarte(erste(szenen, 1), "Davor: …", (f) => f.foto);
    expect(md).toContain("zum 2. Mal");
    expect(md).toContain("kein Spielfehler");
  });

  it("nimmt Warten und Kaufen als Handlung in die Zeilen auf, mit Uhr je Wechsel", () => {
    zaehler = 0;
    const szenen = baueSzenen([
      zeile("a.weg", "Juno", 0),
      {
        art: "handlung",
        fenster: "abenteuer-warten",
        text: "Wie lange?",
        knopf: "bis Morgen",
        karte: "a.weg",
        stunde: 20,
        muenzen: 70,
        zeit: 5,
      },
      zeile("a.weg", "Juno", 10, { stunde: 7, licht: "morgen" }),
    ]);
    const md = schreibeKarte(erste(szenen, 0), "Davor: …", (f) => f.foto);
    expect(md).toMatch(
      /Handlung des Spielers, warten\] tippt „bis Morgen“ \(vorher 20 Uhr, 70 Münzen\)/,
    );
    expect(md).toContain("(Uhr jetzt 07 Uhr, morgen)");
  });

  it("nennt die angesprochene Figur ohne Namen nach ihrem Sprecher", () => {
    zaehler = 0;
    const figuren = [{ name: "gegnerin", x: 86, y: 13, blick: "" }];
    const szenen = baueSzenen([
      ansprechen("gegnerin", 1, 0),
      zeile("a.weg", "Nia", 10, { figuren }),
    ]);
    const md = schreibeKarte(erste(szenen, 0), "Davor: …", (f) => f.foto);
    expect(md).toContain("Nia (Kennung gegnerin)");
    expect(md).toContain("Sprecher im Ausschnitt: ja");
  });

  it("vermerkt einen beim Foto noch ausgeblendeten Text", () => {
    zaehler = 0;
    const szenen = baueSzenen([zeile("a.weg", "", 0, { textVerdeckt: true })]);
    expect(schreibeKarte(erste(szenen, 0), "Davor: …", (f) => f.foto)).toContain("Kameraschwenk");
  });

  it("trennt Erzählerzeilen vom Merkmal „Sprecher im Ausschnitt“", () => {
    zaehler = 0;
    const md = schreibeKarte(
      erste(baueSzenen([zeile("a.weg", "", 0)]), 0),
      "Davor: …",
      (f) => f.foto,
    );
    expect(md).toContain("Erzählerzeile (niemand muss im Bild sein)");
    expect(md).not.toContain("Sprecher im Ausschnitt: Erzähler");
  });
});
