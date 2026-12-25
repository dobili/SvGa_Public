/**
 * Zeichnet das Hintergrundbild einer Karte und draußen ihren fortgeführten Boden (kartenrand.ts).
 *
 * Rolle im Gesamtbild: Hilfe für szene.ts. Abhängigkeiten: Phaser (Typen), kartenrand.ts,
 * texturanbindung.ts.
 */
import type Phaser from "phaser";
import { randstuecke } from "./kartenrand";
import { mitAdresse } from "./texturanbindung";

/** Abdunkelung als Farbe, mit der das Bild malgenommen wird. */
const DUNKLER = 0xb4b4b4;

/** Zeichnet den fortgeführten Boden um den Hintergrund `schluessel` (Textur der Karte). */
function fuehreBodenFort(szene: Phaser.Scene, schluessel: string, tiefe: number): void {
  const textur = szene.textures.get(schluessel);
  const { width, height } = textur.getSourceImage();
  for (const s of randstuecke(width, height)) {
    if (!textur.has(s.name)) textur.add(s.name, 0, s.quelle.x, s.quelle.y, s.quelle.b, s.quelle.h);
    szene.add
      .image(s.x, s.y, schluessel, s.name)
      .setOrigin(0, 0)
      .setFlip(s.spiegelX, s.spiegelY)
      .setTint(DUNKLER)
      .setDepth(tiefe);
  }
}

/**
 * Zeigt das Hintergrundbild einer Karte (ohne Bild zeichnen die Kacheln), draußen mit fortgeführtem
 * Boden am Rand. Beispiel: Clubraum → nur das Bild; Cedar Creek → dazu acht gespiegelte Randstücke.
 */
export function zeigeHintergrund(
  szene: Phaser.Scene,
  { hintergrund, innen }: { readonly hintergrund?: string | null; readonly innen?: boolean },
  tiefe: number,
): void {
  if (!hintergrund) return;
  const schluessel = mitAdresse("hintergrund", hintergrund);
  szene.add.image(0, 0, schluessel).setOrigin(0, 0).setDepth(tiefe);
  if (!innen) fuehreBodenFort(szene, schluessel, tiefe);
}
