/**
 * Dauertest Zeichentiefe des Helden (Befund des Autors, 25.11.2026: „verschwinde hinter dem Haus“)
 * über alle Karten: An jeder Stelle, an der der Held stehen kann, liegt er vor jedem festen Möbel,
 * vor dem oder neben dem er steht, und unter jedem, hinter dem er steht (heldtiefe.ts). Gezählt
 * werden Stellen, an denen sich beides widerspricht. Dort bleibt die alte Reihenfolge (Fußpunkt).
 * Widersprüche entstehen, wo eine einzige Tiefe nicht reicht: zwei Möbel mit gleicher Tiefe, hinter
 * dem einen und neben dem anderen (Ende einer Zaunreihe), oder hinter einem kleinen Möbel und
 * zugleich neben einem großen mit größerer Tiefe (hinter dem Kaktus neben dem Saloon). Ihre Zahl
 * je Karte steht in heldtiefe.obergrenzen.json und darf nur sinken (Ziel 0).
 * Kopien mit dem Wert ihrer Grundkarte (Hauptchat 28.12.2026): capital-arena-aussen-danach ist eine
 * Kopie von capital-arena-aussen, kuerbishof-hof-winter eine Kopie von kuerbishof-hof.
 * Warum noch nicht 0 (Durchsicht 12.12.2026, 881 Stellen auf 38 Karten): Die Regel der App kann sie
 * nicht lösen, weil eine Figur nur eine Tiefe hat; dort bleibt der Fußpunkt wie vor der Regel. Lösen
 * lässt es sich nur im Katalog, indem das große Bild in Teilbereiche mit eigener Linie zerlegt wird
 * (teilbereiche.ts, Bauteile von S1/S3); jede so zerlegte Karte senkt ihre Obergrenze.
 * Die Stellen kommen aus der Begehbarkeit in Zellen von 4 Pixeln (mittenkacheln.ts, sperrzellen),
 * wie der Held im Spiel mit seinem Fußkörper (12 × 4, heldkoerper.ts) an den Physik-Rechtecken
 * anstößt.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hatKollision, type Sperrangabe, type Tiledkarte } from "./begehbar";
import { ZELLEN } from "./feinsperren";
import {
  heldtiefe,
  stehtDahinter,
  tiefenmoebel,
  tiefenquellen,
  type Bildrechteck,
  type Tiefenmoebel,
} from "./heldtiefe";
import { KOERPER_HALB, KOERPER_OBEN, KOERPER_ZELLEN } from "./heldkoerper";
import { tiefeReichtLage } from "./koerpertiefe";
import { sperrzellen } from "./mittenkacheln";
import type { Moebel } from "./moebel";
import { formAus, geformtAusObjekt, hatForm, type Moebelform } from "./moebelform";
import { umrissInWelt } from "./sitzplatz";

const KACHEL = 16;
const ZELLE = KACHEL / ZELLEN;
/**
 * Der Fußkörper in Zellen (12 × 4 Pixel, heldkoerper.ts) und das Bild um den Punkt (PixelLab 2/3).
 * Breite: der sichtbare Held (heldtiefe.ts, sichtbaresHeldbild; held-0 Spalten 5 bis 26 von 32,
 * mit 2/3 gut 14 Pixel); der ganze Rahmen (getBounds) ist 21 Pixel breit.
 */
const { breite: KB, hoehe: KH } = KOERPER_ZELLEN;
const BILD_HALB = 7;
const RAHMEN_HALB = 10;
const BILD_OBEN = 28;
const BILD_UNTEN = 10;
/** Der Lauf über alle Karten braucht einige Sekunden. */
const ZEITGRENZE_MS = 120000;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);

/** Obergrenze der Widersprüche je Karte (Stand 25.11.2026, darf nur sinken). */
const GRENZDATEI = new URL("./heldtiefe.obergrenzen.json", import.meta.url);
const OBERGRENZEN = JSON.parse(readFileSync(GRENZDATEI, "utf8")) as Readonly<
  Record<string, number>
>;

type Katalogangabe = Sperrangabe & { readonly art?: string };
const katalog: Record<string, Katalogangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  const inhalt = readFileSync(new URL(`moebel/${datei}`, INHALTE), "utf8");
  Object.assign(katalog, (JSON.parse(inhalt) as { moebel: Record<string, Katalogangabe> }).moebel);
}

/**
 * Deckende Ränder je Katalogbild (pipeline/abenteuer/deckrahmen.py, [links, oben, rechts, unten]),
 * gemessen wie in der App (sitzumriss.ts, Deckkraft ab 40). Die Szene misst das geladene Bild.
 */
const DECKRAHMEN = JSON.parse(
  readFileSync(new URL("katalog_korrekturen/deckrahmen.json", INHALTE), "utf8"),
) as Readonly<Record<string, readonly [number, number, number, number]>>;

/** Sichtbarer Umriss in Weltpixeln wie sichtbarMesser (sitzumriss.ts); mit Zuschnitt das ganze Bild. */
function sichtbarDes(
  name: string,
  roh: Katalogangabe,
  lage: { readonly x: number; readonly y: number; readonly angabe: Katalogangabe },
  form: Moebelform | undefined,
): Bildrechteck | null {
  const r = DECKRAHMEN[name];
  if (!r || form?.zuschnitt) return null;
  const innen = { x: r[0], y: r[1], breite: r[2] - r[0], hoehe: r[3] - r[1] };
  const bildlage = form && {
    mitteX: lage.x + lage.angabe.breite / 2,
    mitteY: lage.y + lage.angabe.hoehe / 2,
    massstab: form.massstab,
    spiegeln: form.spiegeln,
    drehung: form.drehung,
  };
  return umrissInWelt(innen, roh.breite, roh.hoehe, lage, bildlage);
}

/** Die festen Möbel einer Karte mit ihrer Tiefe wie in der Szene (moebel.ts, ladeMoebel). */
function moebelDer(karte: Tiledkarte): Tiefenmoebel[] {
  const quellen = karte.layers.flatMap((e) =>
    (e.objects ?? []).flatMap((o) => {
      const roh = o.type === "moebel" && o.name ? katalog[o.name] : undefined;
      if (!roh || !o.name) return [];
      const angabe = geformtAusObjekt(roh, o.properties);
      const eigen = o.properties?.find((p) => p.name === "tiefe")?.value;
      const form = hatForm(formAus(o.properties)) ? { form: formAus(o.properties) } : {};
      const lage = { name: o.name, x: o.x ?? 0, y: o.y ?? 0, angabe, ...form };
      const kollision = hatKollision(o.properties);
      // Je Bildteil eine Quelle (teilbereiche.ts: Veranda mit eigener Tiefe), wie in der Szene.
      return tiefenquellen(
        { ...lage, ...(typeof eigen === "number" ? { tiefe: eigen } : {}) } as Moebel,
        KACHEL,
        sichtbarDes(o.name, roh, lage, form.form),
      ).map((q) => ({ ...q, ...(kollision === undefined ? {} : { kollision }) }));
    }),
  );
  return tiefenmoebel(quellen, KACHEL);
}

/** Bild des Helden um seinen Fußpunkt (sichtbarer Teil, oder mit `halb` eine andere Breite). */
function heldbild(x: number, y: number, halb = BILD_HALB): Bildrechteck {
  return {
    x: x - halb,
    y: y - BILD_OBEN,
    breite: 2 * halb,
    hoehe: BILD_OBEN + BILD_UNTEN,
  };
}

/** Widersprüche einer Karte: Stellen, an denen die Regel kein Ergebnis findet. */
function widersprueche(karte: Tiledkarte): string[] {
  const zu = sperrzellen(karte, katalog, KACHEL);
  const [zb, zh] = [karte.width * ZELLEN, karte.height * ZELLEN];
  const zelleFrei = (zx: number, zy: number) =>
    zx >= 0 && zy >= 0 && zx < zb && zy < zh && !zu.has(`${zx},${zy}`);
  const frei = (sx: number, sy: number) => {
    for (let i = 0; i < KB * KH; i++) {
      if (zu.has(`${sx + (i % KB)},${sy + Math.floor(i / KB)}`)) return false;
    }
    return sx >= 0 && sy >= 0 && tiefeReichtLage(zelleFrei, sx, sy);
  };
  const moebel = moebelDer(karte);
  const funde = new Set<string>();
  for (const m of moebel) {
    // Lagen des Fußkörpers, bei denen das Bild des Helden das Bild des Möbels schneiden kann.
    for (
      let sy = Math.floor((m.bild.y - BILD_UNTEN) / ZELLE);
      sy * ZELLE < m.bild.y + m.bild.hoehe + BILD_OBEN + KOERPER_OBEN;
      sy++
    ) {
      for (
        let sx = Math.floor(m.bild.x / ZELLE) - KB;
        sx * ZELLE < m.bild.x + m.bild.breite;
        sx++
      ) {
        if (!frei(sx, sy)) continue;
        // Punkt des Helden zur Lage: Mitte in x, Oberkante des Körpers KOERPER_OBEN darunter.
        const x = sx * ZELLE + KOERPER_HALB;
        const y = sy * ZELLE - KOERPER_OBEN;
        const ergebnis = heldtiefe(x, y, heldbild(x, y), moebel, KACHEL);
        if (ergebnis.widerspruch) funde.add(`${m.name} bei (${x}, ${y})`);
      }
    }
  }
  return [...funde];
}

describe("Zeichentiefe des Helden über alle Karten", () => {
  it(
    "Vor und neben festen Möbeln oben, dahinter unten: kein Widerspruch",
    { timeout: ZEITGRENZE_MS },
    () => {
      const befunde: string[] = [];
      const neu: Record<string, number> = {};
      for (const datei of readdirSync(new URL("karten/", INHALTE))) {
        if (!datei.endsWith(".json")) continue;
        const karte = JSON.parse(
          readFileSync(new URL(`karten/${datei}`, INHALTE), "utf8"),
        ) as Tiledkarte;
        const funde = widersprueche(karte);
        if (funde.length > 0) neu[datei] = funde.length;
        if (funde.length > (OBERGRENZEN[datei] ?? 0))
          befunde.push(`${datei}: ${funde.slice(0, 3).join("; ")} (${funde.length})`);
      }
      // Neue Obergrenzen nur nach einer Verbesserung: HELDTIEFE_SCHREIBEN=1 npx vitest run …
      if (process.env.HELDTIEFE_SCHREIBEN) writeFileSync(GRENZDATEI, JSON.stringify(neu, null, 2));
      expect(befunde).toEqual([]);
    },
  );

  it("Maple Falls: neben dem Zaunpfahl zwischen den Villen über dem Pfahl", () => {
    const karte = JSON.parse(
      readFileSync(new URL("karten/maple-falls-aussen.json", INHALTE), "utf8"),
    ) as Tiledkarte;
    const moebel = moebelDer(karte);
    // Fußpunkt links neben dem Pfahl bei (160, 320) (Sperrzellen x 168 bis 176), oberhalb seiner
    // Tiefe 328 (Foto 25.11.2026: der Pfahl deckte die rechte Hälfte des Helden).
    const x = 162;
    const y = 324;
    const pfahl = moebel.find((m) => m.name === "mf4ZaunSeite" && m.bild.y === 320);
    expect(pfahl?.tiefe).toBe(328);
    if (!pfahl) return;
    expect(stehtDahinter(pfahl, x, y, KACHEL)).toBe(false);
    // Mit dem ganzen Rahmen (ohne gemessenen Umriss) streift das Bild den Pfahl: darüber. Sichtbar
    // endet der Held bei 169, der Pfahl beginnt bei 170 (deckrahmen.json): Er deckt ihn nicht.
    const rahmen = heldbild(x, y, RAHMEN_HALB);
    expect(heldtiefe(x, y, rahmen, moebel, KACHEL).tiefe).toBeGreaterThan(pfahl.tiefe);
  });

  // Prüfrunde 24.12.2026 (N1): Vier Pixel der Podestkante gehörten zum Haus. An der Wand stand der
  // Held deshalb „hinter“ der Schule, und die ganze Schule wurde durchsichtig (durchblick.ts).
  it.each([
    ["maple-falls-aussen", "mf4Schule"],
    ["hochebene-schule", "hb7Schule"],
  ])("%s: auf dem Podest der Schule dicht an der Wand vor dem Haus", (datei, name) => {
    const karte = JSON.parse(
      readFileSync(new URL(`karten/${datei}.json`, INHALTE), "utf8"),
    ) as Tiledkarte;
    const moebel = moebelDer(karte);
    // Der Kasten des Hauses ist das Teil mit der kleinsten Tiefe, die Podestkante hat ihre eigene.
    const haus = Math.min(...moebel.filter((m) => m.name === name).map((m) => m.tiefe));
    // Lage und Maßstab aus der Karte: Seit 1.1.2027 steht die Schule verkleinert (tuerobergrenze.py).
    const schule = karte.layers.flatMap((e) => e.objects ?? []).find((o) => o.name === name);
    const massstab = Number(schule?.properties?.find((p) => p.name === "massstab")?.value ?? 1);
    // Im Bild der Schule: Podest x 112 bis 272, frei ab y 324; dort beginnt der Fußkörper.
    for (const bx of [128, 176, 224, 256]) {
      const x = (schule?.x ?? 0) + bx * massstab;
      const y = (schule?.y ?? 0) + 324 * massstab - KOERPER_OBEN;
      expect(heldtiefe(x, y, heldbild(x, y), moebel, KACHEL).tiefe).toBeGreaterThan(haus);
    }
  });
});
