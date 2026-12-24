/**
 * Fahrradlampe (Wunsch des Autors, 24.12.2026: „über die Fahrradlampe würde ich mich freuen“):
 * Fährt der Held bei Dunkelheit Rad, wirft sein Rad einen kleinen Lichtkegel, vorn leuchtet eine Lampe
 * am Lenker, hinten ein rotes Licht am Schutzblech. Begleiter auf dem Rad (Juno) haben dasselbe.
 *
 * Es leuchtet nur, wer auf dem Rad sitzt, auch im Stand; beim Auf- und Absteigen, zu Fuß und an
 * abgestellten Rädern (Möbel) ist es aus. Drinnen gibt es kein Rad (heldbild.ts) und kein Licht. Stärke
 * und Dämmerung wie die Laternen (nachtstaerke.ts). Die gezeichneten Räder haben keine Lampen; die
 * Punkte sind an den Bögen von Held, Heldin und Juno abgelesen (LAMPEN, Rahmen 48 × 48).
 * Rolle im Gesamtbild: heldbild.ts richtet es ein. Abhängigkeiten: Phaser, lichtbild.ts, radbogen.ts.
 * Beispiel: Landstraße, 22 Uhr, Held fährt nach rechts → flacher Kegel von 2 Feldern vor dem Vorderrad.
 */
import Phaser from "phaser";
import type { Achtrichtung } from "./achtrichtung";
import { aufDeck, Kegel, Lampe, lampeFrei, type Bild, type Lampenart } from "./lichtbild";
import type { Kegelform, Ort } from "./lichtkegel";
import { nachtstaerke } from "./nachtstaerke";
import { RAD_RAHMEN, RADRICHTUNGEN } from "./radbogen";

type Punkt = readonly [x: number, y: number];
/**
 * Lampen einer Richtung: vorn beginnt der Kegel; `verdeckt` heißt, der Körper steht vor der Lampe.
 * Nach oben beginnt er hinter Kopf und Schultern, sonst läge er ganz unter dem Fahrer.
 */
interface Radlampen {
  readonly vorn: Punkt;
  readonly verdeckt?: boolean;
  readonly hinten?: Punkt;
}
type Rechtsrichtung = "rechts" | "oben" | "unten" | "rechtsOben" | "rechtsUnten";
type Eintrag = Readonly<Record<Rechtsrichtung, Radlampen>>;

const HELD: Eintrag = {
  rechts: { vorn: [35, 28], hinten: [6, 33] },
  oben: { vorn: [25, 13], verdeckt: true, hinten: [25, 33] },
  unten: { vorn: [24, 29] },
  rechtsOben: { vorn: [37, 25], verdeckt: true, hinten: [12, 36] },
  rechtsUnten: { vorn: [33, 29] },
};
/** Lampen je Bogen; Richtungen nach links sind Spiegelbilder. */
const LAMPEN: Readonly<Record<string, Eintrag>> = {
  "held-0": HELD,
  "heldin-0": {
    rechts: { vorn: [34, 34], hinten: [11, 37] },
    oben: { vorn: [25, 19], verdeckt: true, hinten: [25, 36] },
    unten: { vorn: [25, 33] },
    rechtsOben: { vorn: [36, 28], verdeckt: true, hinten: [15, 37] },
    rechtsUnten: { vorn: [33, 32] },
  },
  juno: {
    rechts: { vorn: [34, 34], hinten: [10, 37] },
    oben: { vorn: [24, 18], verdeckt: true, hinten: [24, 37] },
    unten: { vorn: [24, 34] },
    rechtsOben: { vorn: [34, 30], verdeckt: true, hinten: [15, 37] },
    rechtsUnten: { vorn: [33, 33] },
  },
};
const SPIEGEL: Readonly<Partial<Record<Achtrichtung, Rechtsrichtung>>> = {
  links: "rechts",
  linksOben: "rechtsOben",
  linksUnten: "rechtsUnten",
};

/** Kleiner Kegel mit halber Reichweite eines Autos. */
const FORM: Kegelform = { reichweite: 34, breite: 3, hoehe: 6 };
/** Nach oben tritt er breit hinter dem Fahrer hervor, sonst sähe er aus wie eine Stirnlampe. */
const FORM_NACH_OBEN: Kegelform = { reichweite: 46, breite: 9, hoehe: 1 };
const KEGEL = { farbe: 0xffe2b0, deckkraft: 0.75 } as const;
const VORN: Lampenart = { farbe: 0xfff0cc, deckkraft: 0.9, halbmesser: 4 };
const HINTEN: Lampenart = { farbe: 0xff3424, deckkraft: 0.8, halbmesser: 3 };
/** Nur in jedem sechsten Bild wird geprüft, was die Lampen verdeckt (wie scheinwerfer.ts). */
const PRUEFE_JEDES = 6;
/** Auf einer Brücke liegt der Kegel über dem Deck, knapp unter dem Fahrer. */
const UNTER_DEM_FAHRER = 0.02;
const RADENDUNG = ":rad";
const GEFOLGE = "gefolge:";
const FAHRZEUG = "fahrzeug:";

/** Hat der Radbogen einen Eintrag (Test: jeder Bogen des Pakets)? */
export const kenntRadlampen = (bogen: string): boolean => bogen in LAMPEN;

/** Lampen eines Radbogens in einer Richtung, in Bildpunkten des Rahmens. Unbekannt: wie der Held. */
export function radlampen(bogen: string, richtung: Achtrichtung): Radlampen {
  const eintrag = LAMPEN[bogen] ?? HELD;
  const rechts = SPIEGEL[richtung];
  if (!rechts) return eintrag[richtung as Rechtsrichtung];
  const l = eintrag[rechts];
  const spiegle = ([x, y]: Punkt): Punkt => [RAD_RAHMEN - 1 - x, y];
  return { ...l, vorn: spiegle(l.vorn), ...(l.hinten ? { hinten: spiegle(l.hinten) } : {}) };
}

/**
 * Richtung, in die jemand auf dem Rad schaut, nach dem gezeigten Rahmen seines Radbogens; null beim
 * Auf- und Absteigen (die Reihen darunter). Beispiel: 12 Spalten, Rahmen 25 → „links“.
 */
export function fahrtrichtung(rahmen: number, spalten: number): Achtrichtung | null {
  return RADRICHTUNGEN[Math.floor(rahmen / spalten)] ?? null;
}

/** Fahrtrichtung einer Figur, oder null, wenn sie nicht auf dem Rad sitzt. */
function aufDemRad(s: Phaser.GameObjects.Sprite): Achtrichtung | null {
  if (!s.active || !s.visible || s.alpha <= 0 || !s.texture.key.endsWith(RADENDUNG)) return null;
  const spalten = Math.floor((s.texture.source[0]?.width ?? 0) / RAD_RAHMEN);
  return spalten > 0 ? fahrtrichtung(Number(s.frame.name), spalten) : null;
}

/** Die drei Lichter eines Rads. */
class Radlichter {
  private readonly kegel: Kegel;
  private readonly vorn: Lampe;
  private readonly hinten: Lampe;

  constructor(private readonly szene: Phaser.Scene) {
    this.kegel = new Kegel(szene, KEGEL.farbe);
    this.vorn = new Lampe(szene, VORN);
    this.hinten = new Lampe(szene, HINTEN);
  }

  zeige(
    s: Phaser.GameObjects.Sprite,
    lampen: Radlampen,
    richtung: Achtrichtung,
    staerke: number,
    davor: readonly (Bild | Phaser.GameObjects.Sprite)[],
    pruefe: boolean,
  ): void {
    const ort = ([x, y]: Punkt): Ort => ({
      x: s.x + (x + 0.5 - s.displayOriginX) * s.scaleX,
      y: s.y + (y + 0.5 - s.displayOriginY) * s.scaleY,
    });
    const deckkraft = staerke * s.alpha;
    const vorn = ort(lampen.vorn);
    const form = richtung === "oben" ? FORM_NACH_OBEN : FORM;
    this.kegel.zeige({
      ...{ quellen: [vorn], richtung, form, deckkraft: KEGEL.deckkraft * deckkraft },
      ...(aufDeck(this.szene, s) ? { tiefe: s.depth - UNTER_DEM_FAHRER, aufBruecke: true } : {}),
    });
    const frei = (o: Ort | undefined) => () =>
      o !== undefined &&
      lampeFrei(
        this.szene,
        davor.filter((b) => b !== s),
        o,
        s.depth,
      );
    const vornSichtbar = lampen.verdeckt ? undefined : vorn;
    const hinten = lampen.hinten ? ort(lampen.hinten) : undefined;
    this.vorn.zeige(vornSichtbar, deckkraft, frei(vornSichtbar), pruefe);
    this.hinten.zeige(hinten, deckkraft, frei(hinten), pruefe);
  }

  entferne(): void {
    for (const l of [this.kegel, this.vorn, this.hinten]) l.entferne();
  }
}

/**
 * Lässt die Räder von Held und Begleitern bei Dunkelheit leuchten, solange die Szene läuft.
 * Eingaben: Szene, Held, Name seines Radbogens (Lampentabelle). Sonderfall: tagsüber und zu Fuß
 * entsteht nichts.
 */
export function richteRadlichtEin(
  szene: Phaser.Scene,
  held: Phaser.GameObjects.Sprite,
  heldbogen: string,
): void {
  const lichter = new Map<Phaser.GameObjects.Sprite, Radlichter>();
  let davor: (Bild | Phaser.GameObjects.Sprite)[] = [];
  let bildnummer = 0;
  const loesche = (s: Phaser.GameObjects.Sprite) => {
    lichter.get(s)?.entferne();
    lichter.delete(s);
  };
  szene.events.on(Phaser.Scenes.Events.POST_UPDATE, () => {
    const staerke = nachtstaerke(szene);
    // Begleiter fahren nur, wenn der Held fährt; sonst ist hier nichts zu tun.
    if (staerke === 0 || (aufDemRad(held) === null && lichter.size === 0)) {
      if (lichter.size > 0) [...lichter.keys()].forEach(loesche);
      return;
    }
    const pruefe = bildnummer++ % PRUEFE_JEDES === 0;
    const liste = szene.children.list;
    const fahrer = [held, ...liste.filter((o) => o.name.startsWith(GEFOLGE))].filter(
      (o): o is Phaser.GameObjects.Sprite => o instanceof Phaser.GameObjects.Sprite,
    );
    if (pruefe) {
      davor = liste.filter((o): o is Bild | Phaser.GameObjects.Sprite =>
        o instanceof Phaser.GameObjects.Sprite
          ? o.visible
          : o instanceof Phaser.GameObjects.Image && o.texture.key.startsWith(FAHRZEUG),
      );
    }
    for (const s of [...lichter.keys()]) if (!fahrer.includes(s)) loesche(s);
    for (const s of fahrer) {
      const richtung = aufDemRad(s);
      if (!richtung) {
        loesche(s);
        continue;
      }
      const l = lichter.get(s) ?? new Radlichter(szene);
      lichter.set(s, l);
      const bogen = s === held ? heldbogen : s.name.slice(GEFOLGE.length);
      l.zeige(s, radlampen(bogen, richtung), richtung, staerke, davor, pruefe);
    }
  });
}
