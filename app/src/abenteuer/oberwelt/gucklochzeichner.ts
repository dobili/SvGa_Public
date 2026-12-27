/**
 * Zeichnet Bilder mit Gucklöchern (guckloch.ts) auf der Grafikkarte: Beim gewöhnlichen Zeichnen sinkt
 * die Deckkraft je Bildpunkt zur Mitte des Lochs hin weich auf LOCH_DECKKRAFT.
 *
 * Warum ein eigener Zeichner und kein Filter: Ein Filter von Phaser malt jedes Bild erst in zwei
 * Zwischenbilder seiner Größe. Ein Bahnhof aus vielen Teilen fiel damit von 39 auf wenige Bilder je
 * Sekunde (Probe vom 27.12.2026, Prozessor sechsfach gebremst). Hier kommt nur die Rechnung im Shader
 * dazu, und weil das Loch auf dem Bildschirm liegt, passt es von selbst zu gedrehten, gespiegelten
 * und beschnittenen Bildern. Bilder ohne Loch zeichnet Phaser wie immer.
 * Rolle im Gesamtbild: lochschicht.ts nennt Löcher und Bilder. Ohne WebGL gibt es das nicht, dann
 * blendet das ganze Bild (kannGucklocher, durchblickschicht.ts).
 * Abhängigkeiten: Phaser (BatchHandlerQuad, setRenderNodeRole), guckloch.ts.
 */
import Phaser from "phaser";
import { AUSSEN, INNEN, LOCH_DECKKRAFT, LOECHER_HOECHSTENS, type Loch } from "./guckloch";

type Renderer = Phaser.Renderer.WebGL.WebGLRenderer;
type Zeichnerknoten = Phaser.Renderer.WebGL.RenderNodes.BatchHandlerQuad;

/** Rolle eines Bildes in Phaser: wer seine Vierecke sammelt und zeichnet. */
const ROLLE = "BatchHandler";
/** So viele Vierecke sammelt ein Zeichner, bevor er malt; vor einer Figur liegen selten mehr. */
const BILDER_JE_ZUG = 64;

/**
 * Zusatz zum Shader von Phaser für `anzahl` Löcher (nicht mehr, als offen sind: Der Shader rechnet
 * je Bildpunkt). `outOrt` ist der Bildpunkt auf der Leinwand, von oben links.
 */
const lochzusatz = (anzahl: number) => ({
  name: `Guckloch${anzahl}`,
  additions: {
    outVariables: "varying vec2 outOrt;",
    vertexProcess: "outOrt = inPosition;",
    fragmentHeader: `
uniform vec4 uLoch[${String(anzahl)}];
uniform float uOffen[${String(anzahl)}];
float lochdeckkraft ()
{
    float deckkraft = 1.0;
    for (int i = 0; i < ${String(anzahl)}; i++)
    {
        // Weit weg vom Loch nichts rechnen: Vor einer Figur liegen im Wald viele große Bilder.
        vec2 weite = abs(outOrt - uLoch[i].xy);
        if (max(weite.x, weite.y) < uLoch[i].w)
        {
            float weg = smoothstep(uLoch[i].z, uLoch[i].w, length(weite));
            deckkraft = min(deckkraft, 1.0 - uOffen[i] * (1.0 - weg) * ${(1 - LOCH_DECKKRAFT).toFixed(3)});
        }
    }
    return deckkraft;
}`,
    fragmentProcess: "fragColor *= lochdeckkraft();",
  },
});

/** Ein leeres Loch: füllt ungenutzte Plätze (Radien verschieden, smoothstep braucht das). */
const LEER = [0, 0, 0, 1];

/** Zeichnet die Szene mit WebGL? Nur dann gibt es Gucklöcher. */
export function kannGucklocher(szene: Phaser.Scene): boolean {
  return szene.game.renderer.type === Phaser.WEBGL;
}

/**
 * Die Zeichner einer Szene. Je Zahl der Löcher einer: Zeichner k malt die ersten k Löcher, denn ein
 * Bild bekommt nur die der Figuren, vor denen es liegt (nach Tiefe geordnet, lochschicht.ts).
 */
export class Gucklochzeichner {
  private loecher: readonly Loch[] = [];
  private readonly knoten = new Map<number, Zeichnerknoten>();

  constructor(private readonly renderer: Renderer) {}

  /** Die offenen Löcher in Weltpixeln, die der flachsten Figur zuerst. */
  setze(loecher: readonly Loch[]): void {
    this.loecher = loecher.slice(0, LOECHER_HOECHSTENS);
  }

  /** Malt das Bild ab jetzt mit den ersten `anzahl` Löchern; 0: wieder ganz deckend wie gewöhnlich. */
  male(bild: Phaser.GameObjects.Image, anzahl: number): void {
    bild.setRenderNodeRole(ROLLE, anzahl > 0 ? this.zeichner(anzahl) : null);
  }

  private zeichner(anzahl: number): Zeichnerknoten {
    const da = this.knoten.get(anzahl);
    if (da) return da;
    const neu = neuerZeichner(this.renderer, anzahl, () => this.loecher);
    this.knoten.set(anzahl, neu);
    return neu;
  }
}

/** Ein Sammelzeichner wie der von Phaser, dazu die Löcher auf die Leinwand umgerechnet. */
function neuerZeichner(
  renderer: Renderer,
  anzahl: number,
  loecher: () => readonly Loch[],
): Zeichnerknoten {
  const matrix = new Phaser.GameObjects.Components.TransformMatrix();
  // Die Klasse entsteht erst hier, weil es sie ohne WebGL nicht gibt.
  class Lochzeichner extends Phaser.Renderer.WebGL.RenderNodes.BatchHandlerQuad {
    override setupUniforms(kontext: Phaser.Renderer.WebGL.DrawingContext): void {
      super.setupUniforms(kontext);
      const { camera } = kontext;
      if (!camera) return;
      const sicht = camera.getViewMatrix(!kontext.useCanvas);
      matrix.copyWithScrollFactorFrom(sicht, camera.scrollX, camera.scrollY, 1, 1);
      const offene = loecher();
      const plaetze = Array.from({ length: anzahl }, (_, i) => offene[i]);
      const lagen = plaetze.flatMap((l) => {
        if (!l) return LEER;
        const { x, y } = matrix.transformPoint(l.x, l.y);
        return [x, y, INNEN * matrix.scaleX, AUSSEN * matrix.scaleX];
      });
      this.programManager.setUniform("uLoch[0]", lagen);
      this.programManager.setUniform(
        "uOffen[0]",
        plaetze.map((l) => l?.offen ?? 0),
      );
    }
  }
  const zeichner = new Lochzeichner(renderer.renderNodes, {
    name: `Guckloch${anzahl}`,
    instancesPerBatch: BILDER_JE_ZUG,
  });
  zeichner.programManager.addAddition(lochzusatz(anzahl));
  return zeichner;
}
