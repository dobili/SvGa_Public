/**
 * Türen, die sich öffnen (Wunsch des Autors 13.12.2026, Foto 16, Glastür der Bergstation in Summit
 * City): Eine Tür innerhalb eines Gebäudes, durch die man geht, ohne dass die Karte wechselt,
 * öffnet sich sichtbar, solange der Held oder eine Figur davor, darin oder dahinter steht, und
 * schließt danach. Gläserne Schiebetüren gleiten über Zwischenbilder in die Wand, Schwingtüren
 * gehen auf (ein Bild offen, eins zu).
 *
 * Katalog (inhalte/abenteuer/moebel/<ort>.json) an der geschlossenen Tür:
 *   "tuer_bewegung": "schiebetuer" | "schwingtuer",
 *   "tuer_offen": "<Katalogname des offenen Bildes>",
 *   "tuer_zwischen": ["<Katalogname>", …]   (nur Schiebetür, von fast zu bis fast offen)
 * Die Bilder sind eigene Katalogeinträge in derselben Größe; der Paketbau legt sie auf den Bogen
 * des Orts, auf dem die Tür liegt (skripte/abenteuerpaket-moebel.mjs, moebelJeOrt), und ladeMoebel
 * hängt ihre Rahmen an die Tür (`tuerbilder`). Kollision und Tiefe bleiben die der Tür.
 *
 * Rolle im Gesamtbild: Rückruf beim Aufstellen der Möbel (moebel.ts, stelleMoebelAuf) wie der
 * Durchblick (durchblickschicht.ts), eigener Schritt nach jedem update der Szene.
 * Abhängigkeiten: Phaser, moebel.ts (Typen), tuerbilder.ts (Regeln ohne Phaser).
 */
import Phaser from "phaser";
import type { Moebel } from "./moebel";
import { imTuerbereich, naechsteStufe, type Punkt } from "./tuerbilder";

/** Was der Prüfhaken `__tueren` meldet (e2e abenteuer-tueren.spec.ts). */
export interface Tuerstand {
  readonly name: string;
  readonly stufe: number;
  readonly rahmen: string;
}

/** Eine Tür der Szene mit ihrem Bild und dem Stand der Bewegung. */
interface Lebende {
  readonly m: Moebel;
  readonly bild: Phaser.GameObjects.Image;
  readonly folge: readonly string[];
  stufe: number;
  zeit: number;
}

/** Fußpunkte aller sichtbaren Figuren der Szene (Held, Figuren, Begleiter, Statisten). */
function fusspunkte(szene: Phaser.Scene): Punkt[] {
  const punkte: Punkt[] = [];
  for (const kind of szene.children.list) {
    if (!(kind instanceof Phaser.GameObjects.Sprite) || !kind.visible || !kind.active) continue;
    const r = kind.getBounds();
    punkte.push({ x: r.centerX, y: r.bottom });
  }
  return punkte;
}

/** Die Türen einer Szene: merkt sich Türbilder beim Aufstellen und bewegt sie nach jedem update. */
class Tueren {
  private readonly liste: Lebende[] = [];

  constructor(
    private readonly szene: Phaser.Scene,
    private readonly kachel: number,
  ) {}

  merke(m: Moebel, bild: Phaser.GameObjects.Image): void {
    const folge = m.tuerbilder?.folge;
    if (!folge || folge.length < 2) return;
    this.liste.push({ m, bild, folge, stufe: 0, zeit: 0 });
  }

  /** Stand für die Oberflächentests: Name, Stufe und gezeigter Rahmen je Tür. */
  stand(): Tuerstand[] {
    return this.liste.map((t) => ({ name: t.m.name, stufe: t.stufe, rahmen: t.bild.frame.name }));
  }

  schritt(delta: number): void {
    if (this.liste.length === 0) return;
    const punkte = fusspunkte(this.szene);
    for (const t of this.liste) {
      const flaeche = { x: t.m.x, y: t.m.y, breite: t.m.angabe.breite, hoehe: t.m.angabe.hoehe };
      const offen = punkte.some((p) => imTuerbereich(flaeche, p, this.kachel));
      const vorher = t.stufe;
      const neu = naechsteStufe(t.stufe, offen, t.folge.length - 1, t.zeit + delta);
      t.stufe = neu.stufe;
      t.zeit = neu.rest;
      const rahmen = t.folge[t.stufe];
      if (t.stufe !== vorher && rahmen) t.bild.setFrame(rahmen);
    }
  }
}

/**
 * Legt die Türen einer Szene an (szene.ts, create, vor stelleMoebelAuf). Ausgabe: der Rückruf
 * `merke` für stelleMoebelAuf; Türen ohne `tuerbilder` übergeht er. `weiter`: ein zweiter Merker,
 * der jedes Bild ebenso bekommt (Vordergrund, vordergrund.ts).
 */
export function richteTuerenEin(
  szene: Phaser.Scene,
  kachel: number,
  weiter?: (m: Moebel, bild: Phaser.GameObjects.Image) => void,
): (m: Moebel, bild: Phaser.GameObjects.Image) => void {
  const tueren = new Tueren(szene, kachel);
  // Prüfhaken für die Oberflächentests (nur lesen, wie __verkehrsschicht in verkehrsschicht.ts).
  (globalThis as { __tueren?: () => Tuerstand[] }).__tueren = () => tueren.stand();
  const schritt = (_zeit: number, delta: number) => tueren.schritt(delta);
  szene.events.on(Phaser.Scenes.Events.POST_UPDATE, schritt);
  szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    szene.events.off(Phaser.Scenes.Events.POST_UPDATE, schritt);
  });
  return (m, bild) => {
    tueren.merke(m, bild);
    weiter?.(m, bild);
  };
}
