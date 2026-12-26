/**
 * Zeichnet das Hintergrundbild einer Karte und draußen ihren fortgeführten Boden (kartenrand.ts).
 *
 * Rolle im Gesamtbild: Hilfe für szene.ts. Abhängigkeiten: Phaser (Typen), kartenrand.ts,
 * texturanbindung.ts.
 */
import type Phaser from "phaser";
import { ECKSTUECK_PX, istEinfarbig, pruefstreifen, randflaechen, randstuecke } from "./kartenrand";
import { mitAdresse } from "./texturanbindung";

/** Abdunkelung als Farbe, mit der das Bild malgenommen wird. */
const DUNKLER = 0xb4b4b4;

/** Name des Eckstücks in der Textur, mit dem der Rand einer Insel gekachelt wird. */
const ECKSTUECK = "rand-ecke";
/**
 * Phasers Name für das ganze Bild. Er muss beim Zeichnen dastehen: Ohne Namen gilt der zuerst angelegte
 * eigene Rahmen, und die Textur überdauert den Kartenwechsel. Beim zweiten Besuch lag deshalb nur ein
 * Randstück da, der Rest war schwarz (Fund N86, 26.12.2026).
 */
const GANZES_BILD = "__BASE";

/** Misst am Bild selbst, ob die Karte ringsum einfarbig endet; ohne Zeichenfläche: nein. */
function istInsel(bild: CanvasImageSource, breite: number, hoehe: number): boolean {
  const streifen = pruefstreifen(breite, hoehe).map(({ x, y, b, h }) => {
    const flaeche = document.createElement("canvas");
    flaeche.width = b;
    flaeche.height = h;
    const stift = flaeche.getContext("2d", { willReadFrequently: true });
    stift?.drawImage(bild, x, y, b, h, 0, 0, b, h);
    return stift?.getImageData(0, 0, b, h).data ?? [];
  });
  return istEinfarbig(streifen);
}

/** Zeichnet den fortgeführten Boden um den Hintergrund `schluessel` (Textur der Karte). */
function fuehreBodenFort(szene: Phaser.Scene, schluessel: string, tiefe: number): void {
  const textur = szene.textures.get(schluessel);
  const bild = textur.getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  const { width, height } = bild;
  if (istInsel(bild, width, height)) {
    if (!textur.has(ECKSTUECK)) textur.add(ECKSTUECK, 0, 0, 0, ECKSTUECK_PX, ECKSTUECK_PX);
    for (const f of randflaechen(width, height))
      szene.add
        .tileSprite(f.x, f.y, f.b, f.h, schluessel, ECKSTUECK)
        .setOrigin(0, 0)
        .setTint(DUNKLER)
        .setDepth(tiefe);
    return;
  }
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
 * Boden am Rand. Beispiel: Clubraum → nur das Bild; Cedar Creek → dazu acht gespiegelte
 * Randstücke; Fähre → ringsum Wasser.
 */
export function zeigeHintergrund(
  szene: Phaser.Scene,
  { hintergrund, innen }: { readonly hintergrund?: string | null; readonly innen?: boolean },
  tiefe: number,
): void {
  if (!hintergrund) return;
  const schluessel = mitAdresse("hintergrund", hintergrund);
  szene.add.image(0, 0, schluessel, GANZES_BILD).setOrigin(0, 0).setDepth(tiefe);
  if (!innen) fuehreBodenFort(szene, schluessel, tiefe);
}
