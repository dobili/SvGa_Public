/**
 * Wie Held und Mitfahrende zum Einsteigen an die Tür kommen (fahrzeugregie.ts, `>abfahrt`).
 *
 * Warum: Wer weit weg oder außer Bild ist, steht zuerst nahe der Tür und geht den Rest sichtbar
 * (Vorgabe S2, 22.12.2026). Alle werden zusammen aufgestellt: Bis dahin stand Juno in Ironwood auf
 * dem Gehweg zwischen Held und Tür, er lief um den ganzen Bus, und die Zeile dauerte 4,5 Sekunden.
 * Rolle im Gesamtbild: ausgelagert aus fahrzeugregie.ts. Abhängigkeiten: Phaser, fahrzeugauftrag.ts,
 * fuehrungsschicht.ts, gefuehrterweg.ts, haltweg.ts, heldkoerper.ts, stellschicht.ts.
 */
import Phaser from "phaser";
import type { Feld } from "./belebung";
import { GEHALTEN } from "./begleiterweg";
import { feldNaheTuer } from "./fahrzeugauftrag";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { wegZu } from "./gefuehrterweg";
import { besetzteFelder } from "./haltweg";
import { fusskachel } from "./heldkoerper";
import { mitSchritt, type Begehbar } from "./standlage";
import { stelle } from "./stellschicht";

/**
 * So lang (Felder) darf der Weg einer Person zur Tür sein, dann geht sie ihn ganz; sonst wird sie nahe
 * der Tür aufgestellt. Weglänge statt Luftlinie (Weiterprobe 22.12.2026, Wüstenzug Port Delacroix:
 * nah in der Luftlinie, außen herum gut 4 Sekunden).
 */
const NAHE_FELDER = 6;
/** Höchstens so lang (Felder) ist der Weg vom Aufstellfeld zur Tür. */
const KURZER_WEG = 4;
/** So viele Felder besucht die Suche nach einem kurzen Weg höchstens. */
const SUCHGRENZE = 400;
/** So lange blendet eine Person beim Umstellen an die Tür aus und wieder ein (ms). */
const UMSTELLEN_MS = 200;
/** So nah (Felder) muss eine Person nach ihrem Weg an ihrem Türfeld sein, sonst fand sie keinen Weg. */
const AN_DER_TUER = 1;

/** Wer einsteigt: jetziges Feld, Türfeld und ob die Person im Bild steht. */
export interface Einsteigende {
  readonly hier: Feld;
  readonly tuer: Feld;
  readonly imBild: boolean;
}

/** `frei` weiter eingeschränkt; die Schrittregeln der Karte (Geländer, Absätze) bleiben. */
function nurWo(frei: Begehbar, dazu: (x: number, y: number) => boolean): Begehbar {
  const beides = (x: number, y: number) => frei(x, y) && dazu(x, y);
  return frei.schritt ? mitSchritt(beides, frei.schritt, frei.punkt) : beides;
}

const schluessel = (f: Feld): string => `${f.x},${f.y}`;

/**
 * Wo jede Person ihren Weg zur Tür beginnt: ihr jetziges Feld, wenn sie im Bild und der Weg kurz ist,
 * sonst ein Feld nahe der Tür. Niemand steht oder zielt dabei auf dem Weg einer anderen.
 * Eingaben: Einsteigende, begehbar (ohne Fahrzeug und Unbeteiligte).
 * Beispiel: Held und Juno weit weg, Türen (14,28) und (13,28) → zwei Felder, von denen beide ohne
 * Umweg an die Tür kommen. Sonderfall: Ohne passendes Feld die Tür selbst.
 */
export function aufstellung(leute: readonly Einsteigende[], frei: Begehbar): Feld[] {
  const start = new Map<number, Feld>();
  /** Weg der Person i von `von` zu ihrer Tür, ohne die Felder und Türen der anderen. */
  const weg = (i: number, von: Feld, dazu?: Feld): number => {
    const andere = new Set(leute.flatMap((l, j) => (j === i ? [] : [schluessel(l.tuer)])));
    for (const [j, f] of start) if (j !== i) andere.add(schluessel(f));
    if (dazu) andere.add(schluessel(dazu));
    const offen = nurWo(frei, (x, y) => !andere.has(`${x},${y}`));
    const tuer = leute[i]?.tuer ?? von;
    return wegZu(von, [tuer], offen, SUCHGRENZE)?.length ?? Infinity;
  };
  leute.forEach((l, i) => {
    if (l.imBild && weg(i, l.hier) <= NAHE_FELDER) start.set(i, l.hier);
  });
  leute.forEach((l, i) => {
    if (start.has(i)) return;
    const vergeben = (f: Feld) =>
      [...start].some(([, s]) => schluessel(s) === schluessel(f)) ||
      leute.some((a, j) => j !== i && schluessel(a.tuer) === schluessel(f));
    const stoert = (f: Feld) => [...start].some(([j, s]) => weg(j, s, f) > NAHE_FELDER);
    const passt = (x: number, y: number) =>
      frei(x, y) && !vergeben({ x, y }) && weg(i, { x, y }) <= KURZER_WEG && !stoert({ x, y });
    start.set(
      i,
      feldNaheTuer(l.tuer, l.hier, passt, () => false),
    );
  });
  return leute.map((l, i) => start.get(i) ?? l.tuer);
}

/** Eine Person mit ihrem Sprite und ihrem Türfeld. */
export interface Person {
  readonly wer: string;
  readonly figur: Phaser.GameObjects.Sprite;
  readonly tuer: Feld;
}

/**
 * Stellt alle auf, die zu weit weg oder nicht in `bild` sind (aufstellung). Steht jemand jetzt im
 * Bild, blendet er dabei kurz aus und wieder ein (Vorbehalt des Verifizierers teil22: sonst ein
 * sichtbarer Sprung). `drin`: Felder im Fahrzeug.
 */
export async function holeHeran(
  z: Fuehrungszugang,
  leute: readonly Person[],
  bild: Phaser.Geom.Rectangle,
  drin: (x: number, y: number) => boolean,
): Promise<void> {
  // Begleiter bleiben stehen, auch wenn der Held gleich umgestellt wird: Sonst sprangen Mama und Juno
  // hinter ihm her und liefen um das ganze Auto (Highway Desert Springs, 5,6 s).
  for (const p of leute) if (p.figur !== z.held) p.figur.setData(GEHALTEN, true);
  const andere = unbeteiligte(z, leute);
  // Dieselbe Grundlage wie die Wegsuche (freiFuer): Schritte der Karte, nicht unter Fahrzeugen.
  const frei = nurWo(
    z.weg ?? z.frei,
    (x, y) => !drin(x, y) && z.verkehr?.(x, y) !== true && !andere.has(`${x},${y}`),
  );
  const einsteigende = leute.map((p) => ({
    hier: fusskachel(p.figur, z.kachel),
    tuer: p.tuer,
    imBild: bild.contains(p.figur.x, p.figur.y),
  }));
  const felder = aufstellung(einsteigende, frei);
  await Promise.all(
    leute.map(async ({ wer, figur }, i) => {
      const [hier, feld] = [einsteigende[i]?.hier, felder[i]];
      if (!feld || !hier || schluessel(hier) === schluessel(feld)) return;
      const sichtbar = z.szene.cameras.main.worldView.contains(figur.x, figur.y);
      if (sichtbar) await blende(z, figur, 0);
      stelle(z, { wer, feld, liegt: false });
      if (sichtbar) await blende(z, figur, 1);
    }),
  );
}

/** Felder, auf denen jemand steht, der nicht einsteigt (Mama an der Bustür, Edna, der Geist). */
export function unbeteiligte(z: Fuehrungszugang, leute: readonly Pick<Person, "figur">[]) {
  return besetzteFelder(
    z,
    leute.map((p) => p.figur),
  );
}

/** Blendet eine Figur in UMSTELLEN_MS auf die Deckkraft `ziel`. */
function blende(z: Fuehrungszugang, figur: Phaser.GameObjects.Sprite, ziel: number): Promise<void> {
  return new Promise((fertig) => {
    z.szene.tweens.add({
      targets: figur,
      alpha: ziel,
      duration: UMSTELLEN_MS,
      onComplete: () => fertig(),
    });
  });
}

/** Nach dem Weg: Wer die Tür nicht erreicht hat (kein Weg), steht jetzt an ihr (Vorgabe S2, Punkt 2). */
export function anDieTuer(z: Fuehrungszugang, { wer, figur, tuer }: Person): void {
  const hier = fusskachel(figur, z.kachel);
  if (Math.max(Math.abs(hier.x - tuer.x), Math.abs(hier.y - tuer.y)) <= AN_DER_TUER) return;
  stelle(z, { wer, feld: tuer, liegt: false });
}
