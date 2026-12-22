/**
 * Zeichnet das Guckloch (guckloch.ts) als Filter auf der Grafikkarte: Je Bildpunkt des Hauses sinkt
 * die Deckkraft zur Mitte des Lochs hin weich auf LOCH_DECKKRAFT.
 *
 * Warum ein Filter: Er kostet nur etwas, solange ein Loch offen ist (dann ein Zwischenbild in der
 * Größe des Hauses), und das Hausbild selbst bleibt unverändert. Ohne WebGL gibt es keine Filter;
 * dann blendet das Haus wie bisher ganz (legeGucklochAn gibt null).
 * Rolle im Gesamtbild: durchblickschicht.ts legt je Hausbild einen an und setzt die Löcher.
 * Abhängigkeiten: Phaser, guckloch.ts.
 */
import Phaser from "phaser";
import { LOCH_DECKKRAFT, LOECHER_HOECHSTENS, type Loch } from "./guckloch";

const KNOTEN = "FilterGuckloch";

const SHADER = `
#pragma phaserTemplate(shaderName)
precision highp float;
uniform sampler2D uMainSampler;
uniform vec2 uGroesse;
uniform vec4 uLoch[${String(LOECHER_HOECHSTENS)}];
uniform float uOffen[${String(LOECHER_HOECHSTENS)}];
varying vec2 outTexCoord;
void main ()
{
    vec2 punkt = vec2(outTexCoord.x, 1.0 - outTexCoord.y) * uGroesse;
    float deckkraft = 1.0;
    for (int i = 0; i < ${String(LOECHER_HOECHSTENS)}; i++)
    {
        float weg = smoothstep(uLoch[i].z, uLoch[i].w, distance(punkt, uLoch[i].xy));
        deckkraft = min(deckkraft, 1.0 - uOffen[i] * (1.0 - weg) * ${(1 - LOCH_DECKKRAFT).toFixed(3)});
    }
    gl_FragColor = texture2D(uMainSampler, outTexCoord) * deckkraft;
}
`;

/** Ein leeres Loch: füllt ungenutzte Plätze (Radien verschieden, smoothstep braucht das). */
const LEER: Loch = { x: 0, y: 0, innen: 0, aussen: 1, offen: 0 };

/** Das Guckloch eines Hausbildes: `setze` nimmt die Löcher in Pixeln seines Rahmens. */
export interface Guckloch {
  /** Ohne Loch ruht der Filter, und das Haus wird wie immer gezeichnet. */
  setze(loecher: readonly Loch[]): void;
}

/** Werte für den Shader je Filter. */
interface Werte {
  readonly groesse: number[];
  loch: number[];
  offen: number[];
}
const werte = new WeakMap<Phaser.Filters.Controller, Werte>();

/** Legt den Filter für ein Hausbild an (ruht, bis `setze` Löcher bekommt), oder null ohne WebGL. */
export function legeGucklochAn(bild: Phaser.GameObjects.Image): Guckloch | null {
  const renderer = bild.scene.game.renderer;
  if (renderer.type !== Phaser.WEBGL) return null;
  const knoten = (renderer as Phaser.Renderer.WebGL.WebGLRenderer).renderNodes;
  if (!knoten.hasNode(KNOTEN)) knoten.addNodeConstructor(KNOTEN, knotenklasse());
  bild.enableFilters();
  const kamera = bild.filterCamera;
  const filter = new Phaser.Filters.Controller(kamera, KNOTEN);
  const w: Werte = { groesse: [bild.width, bild.height], loch: [], offen: [] };
  werte.set(filter, w);
  filter.setActive(false);
  kamera.filters.internal.add(filter);
  return {
    setze(loecher) {
      const plaetze = Array.from({ length: LOECHER_HOECHSTENS }, (_, i) => loecher[i] ?? LEER);
      w.loch = plaetze.flatMap((l) => [l.x, l.y, l.innen, l.aussen]);
      w.offen = plaetze.map((l) => l.offen);
      filter.setActive(loecher.length > 0);
    },
  };
}

/** Die Zeichenklasse; erst bei Bedarf gebaut, weil es sie ohne WebGL nicht gibt. */
function knotenklasse(): new (m: Phaser.Renderer.WebGL.RenderNodes.RenderNodeManager) => object {
  return class extends Phaser.Renderer.WebGL.RenderNodes.BaseFilterShader {
    constructor(manager: Phaser.Renderer.WebGL.RenderNodes.RenderNodeManager) {
      super(KNOTEN, manager, undefined, SHADER);
    }

    override setupUniforms(filter: Phaser.Filters.Controller): void {
      const w = werte.get(filter);
      if (!w) return;
      this.programManager.setUniform("uGroesse", w.groesse);
      this.programManager.setUniform("uLoch[0]", w.loch);
      this.programManager.setUniform("uOffen[0]", w.offen);
    }
  };
}
