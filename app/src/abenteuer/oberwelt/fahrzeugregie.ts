/**
 * Story-Fahrten auf der Karte (fahrzeugauftrag.ts, Format mit S2): Fahrzeug kommt bis zum Halt seiner
 * Route, Figuren steigen an der Tür aus; oder Figuren gehen zur Tür und steigen ein, das Fahrzeug
 * wartet im Bild und fährt mit der nächsten Zeile ab. Der Dialog wartet auf Ankunft und Einsteigen
 * (useBuehne.ts, `laeuft`), nicht auf die Abfahrt.
 *
 * Rolle im Gesamtbild: Bühnenteil wie fuehrungsschicht.ts (Wege) und stellschicht.ts (Versetzen); das
 * Fahren selbst macht verkehrsschicht.ts. Gewartet wird über das `update`-Ereignis der Szene, mit
 * Frist: Ein zugestelltes Fahrzeug hält den Dialog nicht für immer fest.
 * Abhängigkeiten: Phaser, fahrzeugauftrag.ts, verkehr.ts, verkehrsroute.ts, fuehrungsschicht.ts,
 * stellschicht.ts, figurblende.ts.
 * Beispiel: `#fahrzeug:fernbus>abfahrt:held,juno` → Held und Juno gehen zur Bustür, blenden aus, der
 * Bus steht, bis weitergetippt wird, dann fährt er aus dem Bild; am Dialogende ist der Held wieder
 * sichtbar (meist folgt eine Reise).
 */
import Phaser from "phaser";
import { blendeFigur } from "./figurblende";
import type { Feld } from "./belebung";
import {
  feldNaheTuer,
  schrittInsFahrzeug,
  tuerfelder,
  type Fahrzeugauftrag,
} from "./fahrzeugauftrag";
import { fuehre, type Fuehrungszugang } from "./fuehrungsschicht";
import { wegZu } from "./gefuehrterweg";
import { fusskachel } from "./heldkoerper";
import { stelle } from "./stellschicht";
import { lageVon, type Fahrzeug } from "./verkehr";
import { zugschritt } from "./zugtuer";

/** Mitte einer Kachel. */
const MITTE = 0.5;
/** Länger wartet kein Dialog auf ein Fahrzeug (ms): danach geht es ohne weiter. */
const FRIST_MS = 20_000;
/** Datenfeld am Helden: Er ist eingestiegen und unsichtbar (zeigeHeldWieder macht ihn sichtbar). */
const EINGESTIEGEN = "eingestiegen";

/** Was die Regie von der Szene braucht (szene.ts). */
export interface Fahrzeugbuehne {
  readonly verkehr: {
    readonly bereit: boolean;
    ankunft(route: string, amHalt?: boolean): Fahrzeug | null;
    abfahrt(route: string): Fahrzeug | null;
    fahrzeuge(): readonly Fahrzeug[];
    /** Stünde eine Figur auf dem Feld im Fahrzeug (verkehrsschicht.ts)? */
    imFahrzeug?(f: Fahrzeug, x: number, y: number): boolean;
  } | null;
  readonly events: Phaser.Events.EventEmitter;
}

/** Wartet Bild für Bild, bis `fertig` gilt; Ausgabe false nach der Frist. */
function warte(buehne: Fahrzeugbuehne, fertig: () => boolean): Promise<boolean> {
  if (fertig()) return Promise.resolve(true);
  return new Promise((loese) => {
    const beginn = Date.now();
    const pruefe = () => {
      const zeitUm = Date.now() - beginn > FRIST_MS;
      if (!fertig() && !zeitUm) return;
      buehne.events.off("update", pruefe);
      loese(!zeitUm);
    };
    buehne.events.on("update", pruefe);
  });
}

/** So nah vor dem Halt (Felder) und so lange (ms) muss ein Fahrzeug stehen, um als da zu gelten. */
const KURZ_VOR_HALT = 8;
const STEHT_MS = 400;

/**
 * Prüfung je Bild: Steht das Fahrzeug an seinem Halt? Auch kurz davor, wenn es dort steht, weil
 * jemand auf der Fahrbahn wartet: Es kommt nicht weiter, bis der Dialog weitergeht, und der wartet
 * auf das Fahrzeug (Weiterprobe 22.12.2026: Der Fernbus nach Silicon Bay hielt 7 Felder vor dem Halt
 * vor Held, Mama und Juno, in Crossroads 5; beide Zeilen hingen bis zur Frist von 20 Sekunden).
 */
function stehtAmHalt(f: Fahrzeug): () => boolean {
  let seit: number | null = null;
  return () => {
    if (f.haltBei === null || f.tempo > 0) {
      seit = null;
      return false;
    }
    if (f.strecke >= f.haltBei) return true;
    if (f.haltBei - f.strecke > KURZ_VOR_HALT) return false;
    seit ??= Date.now();
    return Date.now() - seit >= STEHT_MS;
  };
}

/** Art der Route, deren Fahrzeug mit Schritt ein- und aussteigen lässt (zugtuer.ts). */
const ZUG = "zug";

/** Sprite einer Person: Held, Figur der Karte oder Begleiter („gefolge:…“), sonst null. */
function figurZu(z: Fuehrungszugang, wer: string): Phaser.GameObjects.Sprite | null {
  if (wer === "held") return z.held;
  const k = z.szene.children.getByName(wer) ?? z.szene.children.getByName(`gefolge:${wer}`);
  return k instanceof Phaser.GameObjects.Sprite ? k : null;
}

/** Feld unter den Füßen des Helden: Die Tür öffnet zu seiner Seite (fahrzeugauftrag.ts tuerfelder). */
const heldfeld = (z: Fuehrungszugang) => fusskachel(z.held, z.kachel);

/** Felder, auf denen eine Figur im Fahrzeug stünde (ohne Schicht: keine). */
const drinnen =
  (verkehr: Fahrzeugbuehne["verkehr"], f: Fahrzeug) =>
  (x: number, y: number): boolean =>
    verkehr?.imFahrzeug?.(f, x, y) === true;

/** Begehbar für das Aussteigen: Standkacheln der Wege, sonst die freien Kacheln (fuehrungsschicht.ts). */
const tuerfrei = (z: Fuehrungszugang) => (x: number, y: number) => (z.weg ?? z.frei)(x, y);

/**
 * Ankunft: Fahrzeug bis zum Halt, dann steigen die Genannten an der Tür aus (blenden ein) und gehen
 * zum Helden; steigt der Held selbst aus (Ankunft auf der Karte), geht er von dort selbst weiter.
 */
async function ankunft(b: Fahrzeugbuehne, z: Fuehrungszugang, a: Fahrzeugauftrag): Promise<void> {
  const verkehr = b.verkehr;
  if (!verkehr || !(await warte(b, () => verkehr.bereit))) return;
  const f = verkehr.ankunft(a.route);
  if (!f) return console.warn(`Story-Fahrt: Route ${a.route} fehlt oder ist zugestellt`);
  const steht = stehtAmHalt(f);
  // Abgebrochen (brichAnkunftAb): Das Fahrzeug fährt durch, niemand steigt aus.
  const abgebrochen = () => f.haltBei === null;
  if (!(await warte(b, () => steht() || abgebrochen())))
    return console.warn(`Story-Fahrt: ${a.route} kam nicht an`);
  if (abgebrochen()) return;
  const felder = tuerfelder(f, a.personen.length, tuerfrei(z), heldfeld(z), drinnen(verkehr, f));
  const zug = f.route.art === ZUG;
  await Promise.all(
    felder.map((feld, i) => {
      const wer = a.personen[i] ?? "";
      stelle(z, { wer, feld, liegt: false });
      if (wer === "held") z.held.setData(EINGESTIEGEN, false);
      // Zug: aus dem Wagen auf das Türfeld (zugtuer.ts); sonst an der Tür einblenden.
      const figur = zug ? figurZu(z, wer) : null;
      if (figur)
        return zugschritt(
          z.szene,
          figur,
          schrittInsFahrzeug(f, feld),
          z.kachel,
          false,
          wer === "held",
        );
      if (wer === "held") z.held.setAlpha(1);
      else blendeFigur(z.szene, wer, 1);
      return Promise.resolve();
    }),
  );
  // Die Tür liegt oft hinter dem Wagenbild (Gehweg oben): Wer aussteigt, kommt zum Helden hervor
  // (Probe Ironwood, 12.12.2026: Juno blieb hinter dem Fernbus unsichtbar).
  if (a.personen.includes("held")) return;
  await Promise.all(a.personen.map((wer) => fuehre(z, { wer, ziel: { name: "held" } })));
}

/**
 * So lang (Felder) darf der Weg einer Person zur Tür sein, dann geht sie ihn ganz; sonst wird sie nahe
 * der Tür aufgestellt. Weglänge statt Luftlinie (Weiterprobe 22.12.2026, Wüstenzug Port Delacroix:
 * nah in der Luftlinie, außen herum gut 4 Sekunden).
 */
const NAHE_FELDER = 6;
/** Höchstens so lang (Felder) ist der Weg vom Aufstellfeld zur Tür. */
const KURZER_WEG = 4;
/** So lange blendet eine Person beim Umstellen an die Tür aus und wieder ein (ms). */
const UMSTELLEN_MS = 200;
/** So nah (Felder) muss eine Person nach ihrem Weg an ihrem Türfeld sein, sonst fand sie keinen Weg. */
const AN_DER_TUER = 1;

/** Kamera für `>abfahrt` (useBuehne.ts): fährt zum Punkt, wenn die Zeile selbst keinen Schwenk hat. */
export type Zeige = (punkt: { readonly x: number; readonly y: number }) => void;

/** Die Abfahrt, die mit der nächsten Zeile oder dem Dialogende kommt (loeseAbfahrt). */
let ausstehend: {
  readonly verkehr: NonNullable<Fahrzeugbuehne["verkehr"]>;
  readonly route: string;
} | null = null;

/** Mitte des Fahrzeugs in Kartenpixeln. */
function fahrzeugmitte(f: Fahrzeug, kachel: number): { x: number; y: number } {
  const l = lageVon(f);
  return { x: (l.x + MITTE) * kachel, y: (l.y + MITTE) * kachel };
}

/**
 * Was nach dem Einsteigen im Bild ist: der jetzige Ausschnitt, oder, liegt das Fahrzeug außerhalb
 * und darf die Kamera hin (`zeige`), derselbe Ausschnitt um das Fahrzeug (Vorgabe S2, Punkt 1).
 */
function bildNachSchwenk(z: Fuehrungszugang, mitte: { x: number; y: number }, zeige?: Zeige) {
  const sicht = z.szene.cameras.main.worldView;
  if (sicht.contains(mitte.x, mitte.y) || !zeige) return sicht;
  zeige(mitte);
  return new Phaser.Geom.Rectangle(
    mitte.x - sicht.width / 2,
    mitte.y - sicht.height / 2,
    sicht.width,
    sicht.height,
  );
}

/**
 * Wer einen weiteren Weg als NAHE_FELDER hat oder nicht im Bild ist, steht zuerst nahe der Tür und geht den Rest
 * (Vorgabe S2, Punkt 2: am Steg kam der Held nie ins Bild, der Bus fuhr ohne ihn sichtbar ab). Steht
 * die Person jetzt im Bild, blendet sie dabei kurz aus und wieder ein (Vorbehalt des Verifizierers
 * teil22: sie sprang sichtbar 4 bis 29 Felder weit).
 */
async function holeHeran(
  z: Fuehrungszugang,
  wer: string,
  tuer: Feld,
  bild: Phaser.Geom.Rectangle,
  drin: (x: number, y: number) => boolean,
): Promise<void> {
  const figur = figurZu(z, wer);
  if (!figur) return;
  const hier = fusskachel(figur, z.kachel);
  if (weglaenge(z, hier, tuer) <= NAHE_FELDER && bild.contains(figur.x, figur.y)) return;
  // Nur ein Feld, von dem der Weg zur Tür auch kurz ist (nicht hinter einer Bank oder am Gleis).
  const abseits = (x: number, y: number) => drin(x, y) || weglaenge(z, { x, y }, tuer) > KURZER_WEG;
  const feld = feldNaheTuer(tuer, hier, tuerfrei(z), abseits);
  const sichtbar = z.szene.cameras.main.worldView.contains(figur.x, figur.y);
  if (sichtbar) await blende(z, figur, 0);
  stelle(z, { wer, feld, liegt: false });
  if (sichtbar) await blende(z, figur, 1);
}

/** Felder bis zur Tür auf dem Weg, den die Person ginge; unendlich ohne Weg. */
const weglaenge = (z: Fuehrungszugang, von: Feld, tuer: Feld): number =>
  wegZu(von, [tuer], z.weg ?? z.frei)?.length ?? Infinity;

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

/** Nach dem Weg: Wer die Tür nicht erreicht hat (kein Weg), steht jetzt an ihr (Punkt 2). */
function anDieTuer(z: Fuehrungszugang, wer: string, tuer: Feld): void {
  const figur = figurZu(z, wer);
  if (!figur) return;
  const hier = fusskachel(figur, z.kachel);
  if (Math.max(Math.abs(hier.x - tuer.x), Math.abs(hier.y - tuer.y)) <= AN_DER_TUER) return;
  stelle(z, { wer, feld: tuer, liegt: false });
}

/**
 * Abfahrt (Vorgabe S2, 22.12.2026, Foto des Autors „Ihr steigt ein“ ohne Bus): Das Fahrzeug steht
 * und ist im Bild (fehlt es, steht es gleich am Halt), die Genannten gehen sichtbar zur Tür und
 * steigen ein; dann ist „Weiter“ frei. Abfahren tut es erst mit der nächsten Zeile oder dem
 * Dialogende (loeseAbfahrt), ohne dass der Dialog darauf wartet. Vorher fuhr es schon während der
 * Zeile ab, und der Text stand bis zu 20 Sekunden über der leeren Haltestelle.
 */
async function abfahrt(
  b: Fahrzeugbuehne,
  z: Fuehrungszugang,
  a: Fahrzeugauftrag,
  zeige?: Zeige,
): Promise<void> {
  const verkehr = b.verkehr;
  if (!verkehr || !(await warte(b, () => verkehr.bereit))) return;
  const gehalten = verkehr.fahrzeuge().find((x) => x.route.name === a.route && x.haltBei !== null);
  const f = gehalten ?? verkehr.ankunft(a.route, true);
  if (!f) return console.warn(`Story-Fahrt: kein Fahrzeug steht auf ${a.route}`);
  // Fährt es noch ein, erst warten, bis es steht: Die Türfelder rechnen von seiner Lage
  // (Vorbehalt des Verifizierers teil22, Crossroads).
  const steht = stehtAmHalt(f);
  await warte(b, () => f.haltBei === null || steht());
  const drin = drinnen(verkehr, f);
  const felder = tuerfelder(f, a.personen.length, tuerfrei(z), heldfeld(z), drin);
  const tuer = (i: number) => felder[i] ?? felder[0] ?? f.route.punkte[0] ?? { x: 0, y: 0 };
  const bild = bildNachSchwenk(z, fahrzeugmitte(f, z.kachel), zeige);
  await Promise.all(a.personen.map((wer, i) => holeHeran(z, wer, tuer(i), bild, drin)));
  await Promise.all(a.personen.map((wer, i) => fuehre(z, { wer, ziel: { feld: tuer(i) } })));
  a.personen.forEach((wer, i) => anDieTuer(z, wer, tuer(i)));
  await steigeEin(z, f, a.personen, tuer);
  ausstehend = { verkehr, route: a.route };
}

/** Die Genannten steigen ein: Zug mit einem Schritt in den Wagen, sonst blenden sie aus. */
function steigeEin(
  z: Fuehrungszugang,
  f: Fahrzeug,
  personen: readonly string[],
  tuer: (i: number) => Feld,
): Promise<unknown> {
  const zug = f.route.art === ZUG;
  return Promise.all(
    personen.map((wer, i) => {
      if (wer === "held") z.held.setData(EINGESTIEGEN, true);
      z.szene.children.getByName(`gefolge:${wer}`)?.setData(EINGESTIEGEN, true);
      // Zug: vom Türfeld einen Schritt in den Wagen, dabei ausblenden (zugtuer.ts).
      const figur = zug ? figurZu(z, wer) : null;
      if (figur)
        return zugschritt(
          z.szene,
          figur,
          schrittInsFahrzeug(f, tuer(i)),
          z.kachel,
          true,
          wer === "held",
        );
      if (wer === "held") z.held.setAlpha(0);
      else blendeFigur(z.szene, wer, 0);
      return Promise.resolve();
    }),
  );
}

/**
 * Nächste Zeile oder Dialogende (useBuehne.ts): Das Fahrzeug, in das gerade eingestiegen wurde,
 * fährt jetzt ab; niemand wartet darauf. Folgt ein Szenenbild oder eine Reise, liegt sie darüber.
 */
export function loeseAbfahrt(): void {
  const offen = ausstehend;
  ausstehend = null;
  offen?.verkehr.abfahrt(offen.route);
}

/**
 * „Abbrechen“ beim Warten auf ein Fahrzeug (Befund 8 des Autors, 14.12.2026): Das ankommende
 * Fahrzeug der Route hält nicht und fährt weiter bis zum Ende; die laufende Ankunft endet sofort.
 * Beispiel: Fernbus Crossroads biegt ein, der Leser tippt „Abbrechen“ → der Bus fährt vorbei.
 */
export function brichAnkunftAb(buehne: Fahrzeugbuehne, route: string): void {
  buehne.verkehr?.abfahrt(route);
}

/** Führt eine Story-Fahrt aus; der Dialog wartet auf das Versprechen. */
export function fahrzeugfahrt(
  buehne: Fahrzeugbuehne,
  zugang: Fuehrungszugang,
  auftrag: Fahrzeugauftrag,
  zeige?: Zeige,
): Promise<void> {
  return auftrag.art === "ankunft"
    ? ankunft(buehne, zugang, auftrag)
    : abfahrt(buehne, zugang, auftrag, zeige);
}

/** Eine anstehende Ankunft im Fahrzeug (Kartenwechsel an einen Auslöser mit `fahrzeug: ROUTE`). */
let ankunftImFahrzeug: { readonly karte: string; readonly route: string } | null = null;

/**
 * Merkt beim Kartenwechsel (kern.ts), dass der Held mit dem Fahrzeug einer Story-Route ankommt
 * (orte.json: Auslöser mit `fahrzeug: "fernbus"`); null löscht. Beispiel: Raststätte, Endstation.
 */
export function merkeFahrzeugankunft(karte: string, route: string | null): void {
  ankunftImFahrzeug = route ? { karte, route } : null;
}

/**
 * Sobald die Szene der Karte steht (useWeltladen.ts): Ist eine Ankunft im Fahrzeug gemerkt, ist der
 * Held unsichtbar, bis das Fahrzeug am Halt steht, dann steigt er an der Tür aus. Kommt es nicht an,
 * steht er nach der Frist sichtbar da, wo er angekommen ist.
 */
export function starteFahrzeugankunft(
  buehne: Fahrzeugbuehne,
  z: Fuehrungszugang,
  karte: string,
): void {
  const offen = ankunftImFahrzeug;
  if (!offen || offen.karte !== karte) return;
  ankunftImFahrzeug = null;
  z.held.setAlpha(0).setData(EINGESTIEGEN, true);
  // Begleiter (Juno, Mama) sitzen mit im Bus; ihre Sprites entstehen evtl. erst nach der Szene.
  const versteckeGefolge = () =>
    gefolge(z).forEach((g) => g.setAlpha(0).setData(EINGESTIEGEN, true));
  buehne.events.on("update", versteckeGefolge);
  const auftrag: Fahrzeugauftrag = { route: offen.route, art: "ankunft", personen: ["held"] };
  void ankunft(buehne, z, auftrag).finally(() => {
    buehne.events.off("update", versteckeGefolge);
    zeigeHeldWieder(z);
  });
}

/** Die Begleiter der Karte (gefolgeschicht.ts: Sprites „gefolge:NAME“). */
function gefolge(z: Fuehrungszugang): Phaser.GameObjects.Sprite[] {
  return z.szene.children.list.filter(
    (k): k is Phaser.GameObjects.Sprite =>
      k instanceof Phaser.GameObjects.Sprite && k.name.startsWith("gefolge:"),
  );
}

/**
 * Am Dialogende: Ist der Held eingestiegen und die Karte dieselbe geblieben (keine Reise), steht er
 * wieder sichtbar da, statt unsichtbar weiterzulaufen.
 */
export function zeigeHeldWieder(zugang: Fuehrungszugang): void {
  for (const g of gefolge(zugang))
    if (g.getData(EINGESTIEGEN) === true) g.setAlpha(1).setData(EINGESTIEGEN, false);
  if (zugang.held.getData(EINGESTIEGEN) !== true) return;
  zugang.held.setAlpha(1).setData(EINGESTIEGEN, false);
}
