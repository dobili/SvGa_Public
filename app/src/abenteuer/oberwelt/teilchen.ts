/**
 * Teilchen über der Karte (Atmosphäre T8): Staub im Licht, Sternschnuppen, Nebelschwaden, Regen
 * (Port Delacroix, RO21), der Schnee der Winterkarten und ein kreisender Vogel (Canyonpfad: „Hoch
 * oben kreist ein Vogel, ohne die Flügel zu bewegen“, S5, 9.12.2026). Je Szene höchstens eine Art.
 *
 * Rolle im Gesamtbild: Die Szene (szene.ts) zeigt beim Aufbau die Teilchen der Karte (orte.json
 * `teilchen`, Winter: Schnee); ein Dialog wechselt sie mit `#teilchen:staub` bis zum Dialogende
 * (oberwelt/useBuehne.ts). Die Schicht hängt sich an das update-Ereignis der Szene, damit szene.ts
 * nicht wächst. Bewegung: teilchenbahn.ts.
 * Abhängigkeiten: Phaser, teilchenbahn.ts, schneefall.ts.
 */
import type Phaser from "phaser";
import { Schneeschicht } from "./schneefall";
import {
  bewegeTeilchen,
  funkeln,
  HOECHSTENS_TEILCHEN,
  naechsteSchnuppe,
  neuerNebel,
  neuerRegen,
  neuerStaub,
  SCHNUPPE_DAUER_S,
  type Schnuppe,
  type Teilchen,
} from "./teilchenbahn";

export type Teilchenart = "schnee" | "staub" | "sternschnuppen" | "nebel" | "regen" | "vogel";
const ARTEN: readonly Teilchenart[] = [
  "schnee",
  "staub",
  "sternschnuppen",
  "nebel",
  "regen",
  "vogel",
];

/** Über der Tönung (200000), unter dem Schnee nicht nötig: je Szene nur eine Art. */
const TIEFE = 300000;
const STAUB_FARBE = 0xfff1c8;
const STAUB_DECKKRAFT = 0.6;
const NEBEL_FARBE = 0xe8eef0;
const NEBEL_DECKKRAFT = 0.12;
const SCHNUPPE_FARBE = 0xffffff;
/** Regen: hellgraublaue Striche wie die Tropfen der Gemini-Vorlage (Regen in Port Delacroix). */
const REGEN_FARBE = 0xb8c8e0;
const REGEN_DECKKRAFT = 0.55;
/** Der Strich zeigt gegen die Fallrichtung: so viele Pixel Versatz je Anteil Wind. */
const REGEN_SCHRAEGE = 20;
/** Länge des Schweifs und Weg der Sternschnuppe (Anteile des Bildausschnitts). */
const SCHNUPPE_SCHWEIF = 0.06;
const SCHNUPPE_WEG = 0.25;
const MS_JE_S = 1000;
/** Kreisender Vogel: dunkle Silhouette, Mitte und Halbmesser des Kreises als Anteil des Ausschnitts. */
const VOGEL_FARBE = 0x2a2420;
const VOGEL_MITTE_X = 0.55;
const VOGEL_MITTE_Y = 0.2;
const VOGEL_KREIS = 0.14;
/** Eine Runde in so vielen Sekunden: Ein Greifvogel im Aufwind kreist langsam. */
const VOGEL_RUNDE_S = 24;
/** Halbe Spannweite in Bildpixeln; die Flügel stehen still und leicht angewinkelt. */
const VOGEL_FLUEGEL = 4;
const VOGEL_WINKEL = 1.5;
const VOLLKREIS = Math.PI * 2;

/** Ist der Wert eine bekannte Teilchenart? */
export function istTeilchenart(wert: unknown): wert is Teilchenart {
  return typeof wert === "string" && (ARTEN as readonly string[]).includes(wert);
}

interface Schicht {
  aktualisiere(deltaMs: number): void;
  zerstoere(): void;
}

/** Staub oder Nebel: Teilchen, die wandern, als Rechtecke oder weiche Ellipsen. */
class Treibschicht implements Schicht {
  private readonly grafik: Phaser.GameObjects.Graphics;
  private sekunden = 0;
  constructor(
    private readonly szene: Phaser.Scene,
    private readonly art: "staub" | "nebel",
    private readonly teilchen: Teilchen[],
  ) {
    this.grafik = szene.add.graphics().setDepth(TIEFE);
  }
  aktualisiere(deltaMs: number): void {
    const dt = deltaMs / MS_JE_S;
    this.sekunden += dt;
    bewegeTeilchen(this.teilchen, dt);
    const sicht = this.szene.cameras.main.worldView;
    this.grafik.clear();
    for (const t of this.teilchen) {
      const x = sicht.x + t.x * sicht.width;
      const y = sicht.y + t.y * sicht.height;
      if (this.art === "staub") {
        this.grafik.fillStyle(STAUB_FARBE, STAUB_DECKKRAFT * funkeln(t, this.sekunden));
        this.grafik.fillRect(x, y, t.groesse, t.groesse);
      } else {
        this.grafik.fillStyle(NEBEL_FARBE, NEBEL_DECKKRAFT);
        this.grafik.fillEllipse(x, y, t.groesse * 2, t.groesse);
      }
    }
  }
  zerstoere(): void {
    this.grafik.destroy();
  }
}

/** Sternschnuppen: selten ein kurzer heller Strich schräg nach unten. */
class Schnuppenschicht implements Schicht {
  private readonly grafik: Phaser.GameObjects.Graphics;
  private schnuppe: Schnuppe | null = null;
  constructor(private readonly szene: Phaser.Scene) {
    this.grafik = szene.add.graphics().setDepth(TIEFE);
  }
  aktualisiere(deltaMs: number): void {
    this.schnuppe = naechsteSchnuppe(this.schnuppe, deltaMs / MS_JE_S, Math.random);
    this.grafik.clear();
    const s = this.schnuppe;
    if (!s) return;
    const sicht = this.szene.cameras.main.worldView;
    const weg = (s.alter / SCHNUPPE_DAUER_S) * SCHNUPPE_WEG;
    const kopfX = sicht.x + (s.x + weg) * sicht.width;
    const kopfY = sicht.y + (s.y + weg / 2) * sicht.height;
    this.grafik.lineStyle(1, SCHNUPPE_FARBE, 1 - s.alter / SCHNUPPE_DAUER_S);
    this.grafik.lineBetween(
      kopfX - SCHNUPPE_SCHWEIF * sicht.width,
      kopfY - (SCHNUPPE_SCHWEIF / 2) * sicht.height,
      kopfX,
      kopfY,
    );
  }
  zerstoere(): void {
    this.grafik.destroy();
  }
}

/** Regen: Tropfen als kurze Striche, die schräg nach unten fallen und oben wieder einsetzen. */
class Regenschicht implements Schicht {
  private readonly grafik: Phaser.GameObjects.Graphics;
  constructor(
    private readonly szene: Phaser.Scene,
    private readonly teilchen: Teilchen[],
  ) {
    this.grafik = szene.add.graphics().setDepth(TIEFE);
  }
  aktualisiere(deltaMs: number): void {
    bewegeTeilchen(this.teilchen, deltaMs / MS_JE_S);
    const sicht = this.szene.cameras.main.worldView;
    this.grafik.clear();
    this.grafik.lineStyle(1, REGEN_FARBE, REGEN_DECKKRAFT);
    for (const t of this.teilchen) {
      const x = sicht.x + t.x * sicht.width;
      const y = sicht.y + t.y * sicht.height;
      this.grafik.lineBetween(x - t.vx * REGEN_SCHRAEGE, y - t.groesse, x, y);
    }
  }
  zerstoere(): void {
    this.grafik.destroy();
  }
}

/** Vogel: eine Silhouette wie ein flaches V, die mit starren Flügeln langsam im Kreis zieht. */
class Vogelschicht implements Schicht {
  private readonly grafik: Phaser.GameObjects.Graphics;
  private sekunden = 0;
  constructor(private readonly szene: Phaser.Scene) {
    this.grafik = szene.add.graphics().setDepth(TIEFE);
  }
  aktualisiere(deltaMs: number): void {
    this.sekunden += deltaMs / MS_JE_S;
    const sicht = this.szene.cameras.main.worldView;
    const winkel = (this.sekunden / VOGEL_RUNDE_S) * VOLLKREIS;
    const x = sicht.x + (VOGEL_MITTE_X + VOGEL_KREIS * Math.cos(winkel)) * sicht.width;
    // Der Kreis erscheint von oben flach: halber Halbmesser in der Höhe
    const y = sicht.y + (VOGEL_MITTE_Y + (VOGEL_KREIS / 2) * Math.sin(winkel)) * sicht.height;
    this.grafik.clear();
    this.grafik.lineStyle(1, VOGEL_FARBE, 1);
    this.grafik.lineBetween(x - VOGEL_FLUEGEL, y - VOGEL_WINKEL, x, y);
    this.grafik.lineBetween(x, y, x + VOGEL_FLUEGEL, y - VOGEL_WINKEL);
  }
  zerstoere(): void {
    this.grafik.destroy();
  }
}

/** Die Schicht einer Art. */
function baue(szene: Phaser.Scene, art: Teilchenart): Schicht {
  if (art === "schnee") return new Schneeschicht(szene);
  if (art === "sternschnuppen") return new Schnuppenschicht(szene);
  if (art === "regen") return new Regenschicht(szene, neuerRegen(Math.random));
  if (art === "vogel") return new Vogelschicht(szene);
  if (art === "staub")
    return new Treibschicht(szene, art, neuerStaub(HOECHSTENS_TEILCHEN, Math.random));
  return new Treibschicht(szene, art, neuerNebel(Math.random));
}

/** Je Szene: laufende Schicht, ihr Abmelder und die Art der Karte (für das Dialogende). */
const jeSzene = new WeakMap<
  Phaser.Scene,
  { schicht: Schicht | null; abmelden: () => void; karte: Teilchenart | null }
>();

/** Entfernt die laufende Schicht einer Szene. */
function entferne(szene: Phaser.Scene): void {
  const alt = jeSzene.get(szene);
  alt?.abmelden();
  alt?.schicht?.zerstoere();
}

/**
 * Wünscht das Gerät weniger Bewegung (prefers-reduced-motion)? Dann bleiben Schnee, Staub, Nebel,
 * Regen, Sternschnuppen und der kreisende Vogel weg (WCAG 2.3.3, wie die Bewegungen der App in ui/stil/basis.css): Sie
 * tragen nur Stimmung, und ständiges Treiben über dem Bild stört Kinder mit Schwindel oder
 * Konzentrationsproblemen (Prüfung „zugang“, 15.11.2026).
 */
export function wenigerBewegung(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

/**
 * Zeigt Teilchen der Art in der Szene (null: keine). `karte: true` merkt sie als Art der Karte,
 * zu der `zeigeKartenteilchen` zurückkehrt. Beispiel: Dachboden mit Staub im Lichtstreifen.
 */
export function zeigeTeilchen(szene: Phaser.Scene, art: Teilchenart | null, karte = false): void {
  const bekannt = jeSzene.get(szene);
  const vorher = bekannt?.karte ?? null;
  entferne(szene);
  // Beim ersten Mal: Beim Verlassen der Szene räumt die Schicht sich selbst weg.
  if (!bekannt) szene.events.once("shutdown", () => entferne(szene));
  const schicht = art && !wenigerBewegung() ? baue(szene, art) : null;
  const takt = (_zeit: number, delta: number) => schicht?.aktualisiere(delta);
  szene.events.on("update", takt);
  const abmelden = () => szene.events.off("update", takt);
  jeSzene.set(szene, { schicht, abmelden, karte: karte ? art : vorher });
}

/** Zurück zu den Teilchen der Karte (Dialogende nach `#teilchen`). */
export function zeigeKartenteilchen(szene: Phaser.Scene): void {
  zeigeTeilchen(szene, jeSzene.get(szene)?.karte ?? null);
}
