/**
 * Zeichnet Bilder mit Gucklöchern (guckloch.ts) auf der Grafikkarte: Beim gewöhnlichen Zeichnen sinkt
 * die Deckkraft je Bildpunkt zur Mitte des Lochs hin weich auf LOCH_DECKKRAFT.
 *
 * Wie: Der Zeichner von Phaser, der alle Bilder sammelt, bekommt einen Zusatz im Shader, solange ein
 * Loch offen ist. Wie viele Löcher ein Bild hat, steht in seiner Zweitfarbe (tint2); Phaser liest sie
 * nur in einem Farbmodus, den das Spiel nicht nutzt. Weil das Loch auf dem Bildschirm liegt, passt es
 * von selbst zu gedrehten, gespiegelten und beschnittenen Bildern.
 * Warum nicht anders (Messungen vom 27.12.2026): Ein Filter malt jedes Bild erst in zwei Zwischenbilder
 * und ließ den Bahnhof Riverton hängen. Ein eigener Zeichner nur für die Bilder mit Loch unterbricht
 * das Sammeln; eine Baumgruppe brauchte 87 statt 17 Züge der Grafikkarte.
 * Rolle im Gesamtbild: lochschicht.ts nennt Löcher und Bilder. Ohne WebGL gibt es das nicht, dann
 * blendet das ganze Bild (kannGucklocher, durchblickschicht.ts).
 * Abhängigkeiten: Phaser (BatchHandlerQuad, tint2), guckloch.ts.
 */
import Phaser from "phaser";
import { AUSSEN, INNEN, LOCH_DECKKRAFT, LOECHER_HOECHSTENS, type Loch } from "./guckloch";

type Renderer = Phaser.Renderer.WebGL.WebGLRenderer;
type Zeichnerknoten = Phaser.Renderer.WebGL.RenderNodes.BatchHandlerQuad;

/** Name des Zusatzes im Shader. */
const ZUSATZ = "Guckloch";
/** Farbwerte kommen im Shader geteilt durch 255 an. */
const FARBSTUFEN = 255;

/** Das i-te Loch im Shader; ohne Wurzel, denn im Wald liegt vor der Figur viel übereinander. */
const lochzeile = (i: number): string => {
  const loch = `uLoch[${String(i)}]`;
  return `
        if (outTintEffect.r > ${String((i + 0.5) / FARBSTUFEN)})
        {
            weite = outOrt - ${loch}.xy;
            weg = clamp(dot(weite, weite) * ${loch}.z - ${loch}.w, 0.0, 1.0);
            deckkraft = min(deckkraft, 1.0 - uTiefe[${String(i)}] * (1.0 - weg));
        }`;
};

/**
 * Zusatz zum Shader von Phaser für `anzahl` offene Löcher (nicht mehr: Er rechnet je Bildpunkt).
 * `outOrt` ist der Bildpunkt auf der Leinwand; `outTintEffect.r` die Zahl der Löcher des Bildes.
 */
const lochzusatz = (anzahl: number) => ({
  name: ZUSATZ,
  additions: {
    outVariables: `varying vec2 outOrt; // ${String(anzahl)}`,
    vertexProcess: "outOrt = inPosition;",
    fragmentHeader: `
uniform vec4 uLoch[${String(anzahl)}];
uniform float uTiefe[${String(anzahl)}];`,
    fragmentProcess: `
    if (outTintEffect.r > 0.0 && fragColor.a > 0.0)
    {
        vec2 weite;
        float weg;
        float deckkraft = 1.0;${Array.from({ length: anzahl }, (_, i) => lochzeile(i)).join("")}
        fragColor *= deckkraft;
    }`,
  },
});

/**
 * Steigung und Beginn des weichen Rands über dem Quadrat des Abstands (Bildpunkte): 0 bis INNEN,
 * 1 ab AUSSEN. Das Quadrat spart im Shader die Wurzel, und der Rand wird nach außen hin weicher.
 */
export function randverlauf(massstab: number): [number, number] {
  const [innen, aussen] = [(INNEN * massstab) ** 2, (AUSSEN * massstab) ** 2];
  return [1 / (aussen - innen), innen / (aussen - innen)];
}

/** Zeichnet die Szene mit WebGL? Nur dann gibt es Gucklöcher. */
export function kannGucklocher(szene: Phaser.Scene): boolean {
  return szene.game.renderer.type === Phaser.WEBGL;
}

/** Zeichner von Phaser, die schon Löcher können, mit den offenen Löchern. */
const offen = new WeakMap<Zeichnerknoten, readonly Loch[]>();

/** Gibt dem Zeichner bei jedem Zug die offenen Löcher mit, einmal je Zeichner. */
function ruesteAus(knoten: Zeichnerknoten): void {
  if (offen.has(knoten)) return;
  offen.set(knoten, []);
  const matrix = new Phaser.GameObjects.Components.TransformMatrix();
  const wieBisher = knoten.setupUniforms.bind(knoten);
  knoten.setupUniforms = (kontext) => {
    wieBisher(kontext);
    const loecher = offen.get(knoten) ?? [];
    const { camera } = kontext;
    if (!camera || loecher.length === 0) return;
    const sicht = camera.getViewMatrix(!kontext.useCanvas);
    matrix.copyWithScrollFactorFrom(sicht, camera.scrollX, camera.scrollY, 1, 1);
    const verlauf = randverlauf(matrix.scaleX);
    const lagen = loecher.flatMap((l) => {
      const { x, y } = matrix.transformPoint(l.x, l.y);
      return [x, y, ...verlauf];
    });
    const tiefen = loecher.map((l) => l.offen * (1 - LOCH_DECKKRAFT));
    knoten.programManager.setUniform("uLoch[0]", lagen);
    knoten.programManager.setUniform("uTiefe[0]", tiefen);
  };
}

/** Malt die Löcher einer Szene; eine neue Szene beginnt ohne Löcher. */
export class Gucklochzeichner {
  private readonly knoten: Zeichnerknoten | null;

  constructor(renderer: Renderer) {
    const knoten = renderer.renderNodes.getNode("BatchHandlerQuad");
    this.knoten =
      knoten instanceof Phaser.Renderer.WebGL.RenderNodes.BatchHandlerQuad ? knoten : null;
    if (this.knoten) ruesteAus(this.knoten);
    this.setze([]);
  }

  /** Die offenen Löcher in Weltpixeln, die der flachsten Figur zuerst. */
  setze(loecher: readonly Loch[]): void {
    if (!this.knoten) return;
    const bisher = offen.get(this.knoten)?.length ?? 0;
    const neu = loecher.slice(0, LOECHER_HOECHSTENS);
    offen.set(this.knoten, neu);
    if (neu.length === bisher) return;
    this.knoten.programManager.removeAddition(ZUSATZ);
    if (neu.length > 0) this.knoten.programManager.addAddition(lochzusatz(neu.length));
  }

  /** Das Bild bekommt ab jetzt die ersten `anzahl` Löcher; 0: wieder ganz deckend. */
  male(bild: Phaser.GameObjects.Image, anzahl: number): void {
    if (bild.tint2TopLeft !== anzahl) bild.setTint2(anzahl);
  }
}
