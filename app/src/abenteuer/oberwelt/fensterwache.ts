/**
 * Leuchtende Fenster (22.12.2026, erst drei Häuser, dann alle mit Innenraum): Hinter welchen Fenstern
 * einer Außenkarte ist gerade jemand wach?
 *
 * Regel: Ein Raum ist wach, wenn man beim Betreten jemanden Waches anträfe. Dieselben Quellen wie
 * die Aufstellung der Figuren (tagesaufstellung.ts): der Tagesablauf zur Stunde, und die Geschichte
 * geht vor (Mama bleibt am ersten Abend auf, auch wenn sie sonst schliefe). Wer schläft oder
 * liegt, zählt nicht; wer nachts nur „zu Hause“ ist, ohne auf einer Karte zu stehen (Kinder,
 * regeln/nachtsheim.ts), auch nicht; Statisten auch nicht. Juno und andere ohne Tagesablauf zählen nicht: Sie
 * stehen zu jeder Stunde an ihrem Platz, das Schulhaus leuchtete sonst die ganze Nacht.
 * Wohnhäuser ohne Innenraum (Auftrag 23.12.2026): Dort kennt das Spiel niemanden; ein bis zwei
 * Fenster brennen nach festen Zeiten je Haus (wohnhauslicht.json), leere Häuser bleiben dunkel,
 * Hotel, Polizeiwache und Fähre brennen die ganze Nacht (`offen`, 26.12.2026).
 * Welche Räume und Personen zu einem Haus gehören, steht in fensterglas.json (`aussen`).
 * Rolle im Gesamtbild: ergänzt das Licht (toenung.ts, `wach`) für glasschicht.ts, gerufen von
 * kern.ts und useWeltladen.ts, also bei jedem Lichtschritt der Uhr und nach Dialogen.
 * Abhängigkeiten: regeln/tagesablauf.ts, tagesaufstellung.ts, fensterglas.json.
 * Beispiel: 23 Uhr → Diner (Hector) und Wohnzimmer (Mama) wach, Clubraum nicht; 3 Uhr → nur Diner.
 */
import type { Ortdaten, Spieldaten } from "../daten/laden";
import { erfuellt } from "../regeln/bedingung";
import { variablenAusBesitz } from "../regeln/dialogvariablen";
import {
  MINUTEN_JE_STUNDE,
  MINUTEN_JE_TAG,
  spielminuteJetzt,
  stundeJetzt,
} from "../regeln/spieluhr";
import { blockZur, type Ortsfigur, type Tagesablaeufe } from "../regeln/tagesablauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import glasdaten from "./fensterglas.json" with { type: "json" };
import { hausraum } from "./hausraum";
import wohnhauslicht from "./wohnhauslicht.json" with { type: "json" };
import { geladeneAblaeufe, geschichtslage, type Geschichtslage } from "./tagesaufstellung";
import type { Licht } from "./toenung";

/** Ein Raum hinter Fenstern: Karte und Figuren (Objektnamen), die die Geschichte dort hinstellt. */
export interface Fensterraum {
  readonly raum: string;
  readonly personen: readonly string[];
}

/** Wann in einem Wohnhaus morgens das Licht angeht und abends aus („22:30“, Spieluhr). */
export interface Hauszeit {
  readonly an: string;
  readonly aus: string;
}

/** Die Räume hinter leuchtenden Fenstern. */
const RAEUME: readonly Fensterraum[] = Object.values(glasdaten.aussen);
/** Häuser mit Innenraum, deren Bild mehrmals vorkommt: je Ort und „Möbel@x,y“ der Raum dahinter. */
const BEWOHNT: Readonly<Record<string, Readonly<Record<string, Fensterraum>>>> =
  wohnhauslicht.bewohnt;
/** Feste Zeiten der Wohnhäuser ohne Innenraum, je Ort und Möbelname. */
const ZEITEN: Readonly<Record<string, Readonly<Record<string, Hauszeit>>>> = wohnhauslicht.zeiten;
/** Häuser ohne Innenraum, in denen auch nachts gearbeitet wird (Hotel, Polizeiwache), mit Grund. */
const OFFEN: Readonly<Record<string, Readonly<Record<string, string>>>> = wohnhauslicht.offen;
/** Arten und Haltungen, in denen niemand wach ist. */
const SCHLAF = "schlaf";
const LIEGT = "liegt";

type Variablen = Readonly<Record<string, unknown>>;

/** Alles, wonach sich die Wache richtet. */
export interface Wachlage extends Pick<
  Geschichtslage,
  "zuordnung" | "fest" | "anderswo" | "fehlt" | "fort"
> {
  readonly figuren: readonly Ortsfigur[];
  readonly ablaeufe: Tagesablaeufe;
  readonly variablen: Variablen;
  readonly stunde: number;
}

/**
 * Ist in dem Raum jemand wach? Beispiel: Wohnzimmer um 20 Uhr → true (Mama), ab 23 Uhr → false,
 * am ersten Abend auch um 3 Uhr → true (sie wartet, `fest_wenn`).
 */
export function istWach(r: Fensterraum, l: Wachlage): boolean {
  const nachUhr = Object.entries(l.ablaeufe.figuren).some(([person, ablauf]) => {
    if (l.fest.has(person) || l.anderswo.has(person) || l.fort.has(person)) return false;
    const block = blockZur(ablauf, l.stunde, l.variablen);
    if (!block?.feld || block.karte !== r.raum) return false; // zu Hause, aber auf keiner Karte
    return block.art !== SCHLAF && block.tut !== LIEGT;
  });
  if (nachUhr) return true;
  return l.figuren.some((f) => {
    const name = f.kennung.slice(f.kennung.indexOf(".") + 1);
    const person = l.zuordnung.get(name);
    if (!r.personen.includes(name) || !person || l.fehlt.has(name)) return false;
    const steht = f.wenn === undefined || erfuellt(f.wenn, l.variablen);
    return l.fest.has(person) && !l.anderswo.has(person) && steht && !schlaeft(person, l);
  });
}

/**
 * Schläft eine festgehaltene Person nach ihrem Tagesablauf? Nur `fest_wenn` hält wach. Warum: Eine
 * Figur mit erfülltem `wenn` gilt dauernd als festgehalten; Mama stünde im Alltag jede Nacht am
 * Fenster, und das Haus bliebe hell. Beispiel: Mama um 3 Uhr im Alltag → true, am ersten Abend → false.
 */
function schlaeft(person: string, l: Wachlage): boolean {
  const ablauf = l.ablaeufe.figuren[person];
  if (ablauf?.fest_wenn !== undefined && erfuellt(ablauf.fest_wenn, l.variablen)) return false;
  return blockZur(ablauf, l.stunde, l.variablen)?.art === SCHLAF;
}

/** „22:30“ → 1350 Minuten seit Mitternacht. */
function minuteAus(uhrzeit: string): number {
  const [stunde = 0, minute = 0] = uhrzeit.split(":").map(Number);
  return stunde * MINUTEN_JE_STUNDE + minute;
}

/**
 * Brennt in einem Wohnhaus ohne Innenraum Licht? Von `an` am Morgen bis `aus` am Abend; dass es
 * tagsüber nicht zu sehen ist, macht die Stärke des Lichts (lampenscheinstaerke.ts).
 * Beispiel: { an: "06:15", aus: "22:30" } → 22:15 ja, 22:30 nein, 3 Uhr nein, 6:15 ja.
 */
export function hausBrennt(zeit: Hauszeit, spielminute: number): boolean {
  const imTag = spielminute % MINUTEN_JE_TAG;
  return imTag >= minuteAus(zeit.an) && imTag < minuteAus(zeit.aus);
}

/** Was von der Welt gebraucht wird (Weltdaten). */
interface Wachwelt {
  readonly ort: Pick<Ortdaten, "kennung" | "figuren">;
  readonly daten: Spieldaten;
  readonly innen: boolean;
}

/**
 * Das Licht mit den Räumen, in denen jemand wach ist. Innen, in Orten ohne leuchtende Fenster und
 * bevor die Tagesabläufe geladen sind, bleibt es, wie es ist.
 */
export function mitWache(licht: Licht, w: Wachwelt, stand: Abenteuerstand): Licht {
  const ablaeufe = geladeneAblaeufe();
  const raeume = RAEUME.filter((r) => r.raum.startsWith(`${w.ort.kennung}.`));
  const haeuser = Object.entries(ZEITEN[w.ort.kennung] ?? {});
  const bewohnt = Object.entries(BEWOHNT[w.ort.kennung] ?? {});
  const offen = Object.keys(OFFEN[w.ort.kennung] ?? {}).map(hausraum);
  const anzahl = raeume.length + haeuser.length + bewohnt.length + offen.length;
  if (w.innen || !ablaeufe || anzahl === 0) return licht;
  // Mit den Werten aus dem Besitz wie die Karte selbst: Bedingungen fragen auch nach `stunde`.
  const variablen = { ...stand.dialogvariablen, ...variablenAusBesitz(stand) };
  const stunde = stundeJetzt(stand);
  const brennt = (r: Fensterraum) => {
    const lage = geschichtslage(r.raum, w.ort, stand, w.daten, variablen, ablaeufe, stunde);
    return istWach(r, { ...lage, figuren: w.ort.figuren, ablaeufe, variablen, stunde });
  };
  const minute = spielminuteJetzt(stand);
  const hell = haeuser.filter(([, zeit]) => hausBrennt(zeit, minute)).map(([n]) => hausraum(n));
  const wach = raeume.filter(brennt).map((r) => r.raum);
  const daheim = bewohnt.filter(([, r]) => brennt(r)).map(([n]) => hausraum(n));
  return { ...licht, wach: [...wach, ...daheim, ...hell, ...offen] };
}
