/**
 * Tests der Zeichnung des Bildes zum Teilen mit einer Attrappe der Zeichenfläche: Alles bleibt
 * im Bild, das Brett liegt auf ganzen Bildpunkten, die Texte des Plans stehen drin, die Farbe
 * des Spielers steht unten, ein langer Satz wird umbrochen statt abgeschnitten.
 */
import { describe, expect, it } from "vitest";
import { TEILBILD, zeichneTeilbild, type Zeichenflaeche } from "./teilbild";
import type { Teilbildplan } from "./teilbildplan";
import { OPERNPARTIE_SCHLUSS } from "./testdaten.testhilfe";

interface Rechteck {
  readonly farbe: string;
  readonly x: number;
  readonly y: number;
  readonly b: number;
  readonly h: number;
}
interface Text {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly schrift: string;
}

/** Schriftgröße aus der Schriftangabe der Leinwand („600 52px …“). */
function groesse(schrift: string): number {
  return Number(/(\d+)px/.exec(schrift)?.[1] ?? 0);
}

/** Zeichenfläche, die mitschreibt; ein Zeichen ist halb so breit wie die Schrift hoch. */
function attrappe() {
  const rechtecke: Rechteck[] = [];
  const texte: Text[] = [];
  const f: Zeichenflaeche = {
    fillStyle: "",
    font: "",
    textAlign: "start",
    textBaseline: "alphabetic",
    fillRect(x, y, b, h) {
      rechtecke.push({ farbe: String(this.fillStyle), x, y, b, h });
    },
    fillText(text, x, y) {
      texte.push({ text, x, y, schrift: this.font });
    },
    measureText(text) {
      return { width: (text.length * groesse(this.font)) / 2 } as TextMetrics;
    },
  };
  return { f, rechtecke, texte };
}

const PLAN: Teilbildplan = {
  titel: "Chessfare",
  unterzeile: "Schach-Abenteuer · Maple Falls",
  ort: "Maple Falls",
  satz: "Kim hat Coach Delgado besiegt.",
  zuege: "in 17 Zügen",
  fen: OPERNPARTIE_SCHLUSS,
  sicht: "white",
  stil: "turniervinyl",
  adresse: "schach-von-grund-auf.com",
  teiltext: "",
  dateiname: "chessfare-maple-falls.png",
};
const FAMILIE = '"Pixelify Sans", serif';
/** Feldfarben und Maße des Bretts (turniervinyl, 108 Bildpunkte je Feld). */
const HELL = "#F2F0E2";
const DUNKEL = "#5E8F58";
const FELD = 108;

function zeichne(plan: Teilbildplan = PLAN) {
  const a = attrappe();
  zeichneTeilbild(a.f, plan, FAMILIE);
  return a;
}

describe("zeichneTeilbild", () => {
  it("zeichnet nur ganze Bildpunkte innerhalb des Bildes", () => {
    for (const r of zeichne().rechtecke) {
      for (const wert of [r.x, r.y, r.b, r.h]) expect(Number.isInteger(wert)).toBe(true);
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.b).toBeLessThanOrEqual(TEILBILD.breite);
      expect(r.y + r.h).toBeLessThanOrEqual(TEILBILD.hoehe);
    }
  });

  it("zeichnet 64 Felder in den Farben des Brettstils, mittig", () => {
    const felder = zeichne().rechtecke.filter(
      (r) => r.b === FELD && r.h === FELD && (r.farbe === HELL || r.farbe === DUNKEL),
    );
    expect(felder).toHaveLength(64);
    expect(felder.filter((r) => r.farbe === HELL)).toHaveLength(32);
    const links = Math.min(...felder.map((r) => r.x));
    const rechts = Math.max(...felder.map((r) => r.x + r.b));
    expect(links).toBe(TEILBILD.breite - rechts);
    // Das Feld links oben ist hell (a8 aus Sicht von Weiß, h1 aus Sicht von Schwarz).
    const oben = Math.min(...felder.map((r) => r.y));
    expect(felder.find((r) => r.x === links && r.y === oben)?.farbe).toBe(HELL);
  });

  it("schreibt alle Texte des Plans mit der Schrift des Spiels", () => {
    const { texte } = zeichne();
    expect(texte.map((t) => t.text)).toEqual([
      "Chessfare",
      "Schach-Abenteuer · Maple Falls",
      "Kim hat Coach Delgado besiegt.",
      "in 17 Zügen",
      "schach-von-grund-auf.com",
    ]);
    for (const t of texte) expect(t.schrift).toContain(FAMILIE);
    const grundlinien = texte.map((t) => t.y);
    expect([...grundlinien].sort((a, b) => a - b)).toEqual(grundlinien);
  });

  it("dreht das Brett für Schwarz: Der weiße König steht dann oben", () => {
    /** Höhe des obersten Pixels in der Körperfarbe der weißen Figuren. */
    const weissOben = (sicht: "white" | "black") => {
      const { rechtecke } = zeichne({ ...PLAN, fen: "8/8/8/8/8/8/8/4K3 w - - 0 1", sicht });
      const koerper = rechtecke.filter((r) => r.h === 6 && r.b < FELD && r.y > 200);
      return Math.min(...koerper.map((r) => r.y));
    };
    expect(weissOben("black")).toBeLessThan(weissOben("white"));
    expect(weissOben("white")).toBeGreaterThan(900);
  });

  it("bricht einen langen Satz um und hält ihn zwischen Brett und Adresse", () => {
    const lang = "Alexandra-Marie hat Professor Okafor in Cedar Creek am Ende doch noch besiegt.";
    const { texte, rechtecke } = zeichne({ ...PLAN, satz: lang });
    const satz = texte.slice(2, -2);
    expect(satz.length).toBe(2);
    expect(satz.map((t) => t.text).join(" ")).toBe(lang);
    const brettUnten = Math.max(
      ...rechtecke.filter((r) => r.b === FELD && r.h === FELD).map((r) => r.y + r.h),
    );
    const adresse = texte.at(-1);
    for (const t of texte.slice(2, -1)) {
      expect(t.y - groesse(t.schrift)).toBeGreaterThan(brettUnten);
      expect(t.y).toBeLessThan((adresse?.y ?? 0) - groesse(adresse?.schrift ?? ""));
      expect((t.text.length * groesse(t.schrift)) / 2).toBeLessThanOrEqual(864);
    }
  });
});
