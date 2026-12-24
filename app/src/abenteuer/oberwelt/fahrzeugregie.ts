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
import { GEHALTEN } from "./begleiterweg";
import { blendeFigur } from "./figurblende";
import type { Feld } from "./belebung";
import { anDieTuer, holeHeran, unbeteiligte } from "./einsteigen";
import {
  freieTuerfelder,
  schrittInsFahrzeug,
  tuerfelder,
  type Fahrzeugauftrag,
} from "./fahrzeugauftrag";
import { fuehre, type Fuehrungszugang } from "./fuehrungsschicht";
import { fusskachel } from "./heldkoerper";
import type { Fahrzeugkamera } from "./fahrzeugkamera";
import { EINGESTIEGEN } from "./fahrzeugkoerper";
import { lassVorbei, raeumeHalteweg, tretenZurSeite } from "./haltweg";
import { stehtAmHalt, warte, type Fahrzeugbuehne } from "./haltwarten";
import { stelle } from "./stellschicht";
import { lageVon, type Fahrzeug } from "./verkehr";
import { DA_FRIST_MS, fahreVorbei, FORT_FRIST_MS, istDa, istFort } from "./vorbeifahrt";
import { zugschritt } from "./zugtuer";

export type { Fahrzeugbuehne } from "./haltwarten";

/** Mitte einer Kachel. */
const MITTE = 0.5;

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
 * Wartet, bis das Fahrzeug am Halt steht oder die Ankunft abgebrochen ist; wer so lange auf der
 * Fahrbahn steht, tritt zur Seite (haltweg.ts). Ausgabe false nach der Frist.
 */
async function bisZumHalt(
  b: Fahrzeugbuehne,
  z: Fuehrungszugang,
  f: Fahrzeug,
  mitfahrende: readonly string[],
): Promise<boolean> {
  const verkehr = b.verkehr;
  if (!verkehr) return false;
  const steht = stehtAmHalt(f, verkehr);
  const halteweg = () => verkehr.halteweg?.(f) ?? null;
  const beende = raeumeHalteweg(z, { events: b.events, fahrzeug: f, halteweg, mitfahrende });
  const da = await warte(b, () => f.haltBei === null || steht());
  await beende();
  return da;
}

/**
 * Ankunft: Fahrzeug bis zum Halt, dann steigen die Genannten an der Tür aus (blenden ein) und gehen
 * zum Helden (oder auf das Feld aus `>zu:x,y`); steigt der Held selbst aus (Ankunft auf der Karte), geht er von dort selbst weiter.
 */
async function ankunft(
  b: Fahrzeugbuehne,
  z: Fuehrungszugang,
  a: Fahrzeugauftrag,
  kamera?: Fahrzeugkamera,
): Promise<void> {
  await steigeAus(b, z, a, kamera);
  kamera?.gibFrei();
}

/** Der Ablauf einer Ankunft; `kamera` begleitet das Fahrzeug und dann den ersten Aussteigenden. */
async function steigeAus(
  b: Fahrzeugbuehne,
  z: Fuehrungszugang,
  a: Fahrzeugauftrag,
  kamera?: Fahrzeugkamera,
): Promise<void> {
  const verkehr = b.verkehr;
  if (!verkehr || !(await warte(b, () => verkehr.bereit))) return;
  const f = verkehr.ankunft(a.route);
  if (!f) return console.warn(`Story-Fahrt: Route ${a.route} fehlt oder ist zugestellt`);
  kamera?.begleite(f);
  // Abgebrochen (brichAnkunftAb): Das Fahrzeug fährt durch, niemand steigt aus.
  const abgebrochen = () => f.haltBei === null;
  if (!(await bisZumHalt(b, z, f, a.personen)))
    return console.warn(`Story-Fahrt: ${a.route} kam nicht an`);
  if (abgebrochen()) {
    const halteweg = () => verkehr.halteweg?.(f) ?? null;
    const raeumung = { events: b.events, fahrzeug: f, halteweg, mitfahrende: [] };
    return lassVorbei(z, raeumung, () => verkehr.fahrzeuge().includes(f));
  }
  // Mit dem Held steigen seine Begleiter aus (Juno stand sonst im Bus, Raststätte 22.12.2026).
  const mitHeld = a.personen.includes("held") ? gefolge(z).map(begleitername) : [];
  const personen = [...new Set([...a.personen, ...mitHeld])];
  const felder = tuerfelder(f, personen.length, tuerfrei(z), heldfeld(z), drinnen(verkehr, f));
  const zug = f.route.art === ZUG;
  await Promise.all(
    felder.map((feld, i) => {
      const wer = personen[i] ?? "";
      stelle(z, { wer, feld, liegt: false });
      if (mitHeld.includes(wer)) figurZu(z, wer)?.setData(EINGESTIEGEN, false);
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
  if (a.personen.includes("held")) {
    const weg = verkehr.halteweg?.(f);
    if (weg) await tretenZurSeite(z, weg, personen);
    return;
  }
  const ziel = a.zu ? { feld: a.zu } : { name: "held" };
  if (a.personen[0]) kamera?.folge(a.personen[0]);
  await Promise.all(a.personen.map((wer) => fuehre(z, { wer, ziel })));
}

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
  kamera?: Fahrzeugkamera,
): Promise<void> {
  const verkehr = b.verkehr;
  if (!verkehr || !(await warte(b, () => verkehr.bereit))) return;
  const gehalten = verkehr.fahrzeuge().find((x) => x.route.name === a.route && x.haltBei !== null);
  const f = gehalten ?? verkehr.ankunft(a.route, true);
  if (!f) return console.warn(`Story-Fahrt: kein Fahrzeug steht auf ${a.route}`);
  // Fährt es noch ein, erst warten, bis es steht: Die Türfelder rechnen von seiner Lage
  // (Vorbehalt des Verifizierers teil22, Crossroads).
  if (gehalten && gehalten.strecke < (gehalten.haltBei ?? 0)) kamera?.begleite(f);
  await bisZumHalt(b, z, f, a.personen);
  const drin = drinnen(verkehr, f);
  const gruppe = a.personen.flatMap((wer) => {
    const figur = figurZu(z, wer);
    return figur ? [{ wer, figur }] : [];
  });
  const andere = unbeteiligte(z, gruppe);
  const felder = freieTuerfelder(f, a.personen.length, tuerfrei(z), heldfeld(z), drin, (x, y) =>
    andere.has(`${x},${y}`),
  );
  const tuer = (i: number) => felder[i] ?? felder[0] ?? f.route.punkte[0] ?? { x: 0, y: 0 };
  const leute = gruppe.map((p) => ({ ...p, tuer: tuer(a.personen.indexOf(p.wer)) }));
  const bild = bildNachSchwenk(z, fahrzeugmitte(f, z.kachel), zeige);
  await holeHeran(z, leute, bild, drin);
  await Promise.all(a.personen.map((wer, i) => fuehre(z, { wer, ziel: { feld: tuer(i) } })));
  leute.forEach((p) => anDieTuer(z, p));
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

/** `>vorbei` setzt das Fahrzeug ein, ohne zu warten; `>da` wartet auf seine Front, `>fort` auf sein Ende. */
async function vorbeifahrt(
  b: Fahrzeugbuehne,
  z: Fuehrungszugang,
  a: Fahrzeugauftrag,
): Promise<void> {
  const schicht = b.verkehr;
  if (!schicht || !(await warte(b, () => schicht.bereit))) return;
  const { verkehr } = schicht;
  if (!verkehr) return;
  if (a.art === "vorbei") {
    if (!fahreVorbei(verkehr, a.route, heldfeld(z)))
      console.warn(`Story-Fahrt: Route ${a.route} fehlt oder ist besetzt`);
    return;
  }
  if (a.art === "da") {
    await warte(b, () => istDa(verkehr, a.route, heldfeld(z)), DA_FRIST_MS);
    return;
  }
  await warte(b, () => !schicht.sicht || istFort(verkehr, a.route, schicht.sicht()), FORT_FRIST_MS);
}

/**
 * Führt eine Story-Fahrt aus; der Dialog wartet auf das Versprechen. `kamera` (fahrzeugkamera.ts)
 * begleitet das Fahrzeug, solange er wartet; ohne sie bleibt der Ausschnitt.
 */
export function fahrzeugfahrt(
  buehne: Fahrzeugbuehne,
  zugang: Fuehrungszugang,
  auftrag: Fahrzeugauftrag,
  zeige?: Zeige,
  kamera?: Fahrzeugkamera,
): Promise<void> {
  if (auftrag.art === "vorbei" || auftrag.art === "da" || auftrag.art === "fort")
    return vorbeifahrt(buehne, zugang, auftrag);
  return auftrag.art === "ankunft"
    ? ankunft(buehne, zugang, auftrag, kamera)
    : abfahrt(buehne, zugang, auftrag, zeige, kamera);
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
  kamera?: Fahrzeugkamera,
): void {
  const offen = ankunftImFahrzeug;
  if (!offen || offen.karte !== karte) return;
  ankunftImFahrzeug = null;
  z.held.setAlpha(0).setData(EINGESTIEGEN, true);
  // Begleiter (Juno, Mama) sitzen mit im Bus; ihre Sprites entstehen evtl. erst nach der Szene.
  const versteckeGefolge = () => {
    if (z.held.getData(EINGESTIEGEN) !== true) return; // ausgestiegen, sie sind mit draußen
    gefolge(z).forEach((g) => g.setAlpha(0).setData(EINGESTIEGEN, true));
  };
  buehne.events.on("update", versteckeGefolge);
  const auftrag: Fahrzeugauftrag = { route: offen.route, art: "ankunft", personen: ["held"] };
  void ankunft(buehne, z, auftrag, kamera).finally(() => {
    buehne.events.off("update", versteckeGefolge);
    zeigeHeldWieder(z);
    gefolge(z).forEach((g) => g.setData(GEHALTEN, false)); // sie folgen dem Helden wieder
  });
}

/** Name eines Begleiters für `#gehe` und `#stelle` („gefolge:juno“ → „juno“). */
const begleitername = (g: Phaser.GameObjects.Sprite): string => g.name.slice("gefolge:".length);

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
