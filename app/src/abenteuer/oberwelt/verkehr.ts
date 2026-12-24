/**
 * Fahrzeuge auf den Routen (Wunsch des Autors, 11.12.2026): entstehen im Takt am Anfang ihrer Route,
 * fahren bis zum Ende und verschwinden dort; halten, wenn vor ihnen jemand steht oder ein anderes
 * Fahrzeug zu nah ist, und fahren weiter, sobald frei ist.
 *
 * Rolle im Gesamtbild: reine Regeln ohne Phaser (getestet in verkehr.test.ts); verkehrsschicht.ts
 * zeichnet und ruft `schrittVerkehr` je Bild. Sparsam (Auftrag): Eine Route rechnet nur, solange
 * ein Teil von ihr in Sichtnähe des Helden liegt (`inSicht`); sonst verschwinden ihre Fahrzeuge,
 * neue entstehen später wieder am Anfang. Andere Karten rechnen nichts.
 * Abhängigkeiten: verkehrsroute.ts, verkehrssicht.ts, einfahrt.ts. Beispiel: Auto auf der Hauptstraße, Held 2
 * Felder davor auf der Fahrbahn → es bremst und steht; der Held geht weiter → es fährt an.
 */
import type { Feld } from "./belebung";
import { laenge, lageBei, type Lage, type Route } from "./verkehrsroute";
import { einfahrtbeginn, einfahrttempo, tempogrenze } from "./einfahrt";
import { ausserSicht, fahrzeugAusserSicht, hinterDemRand, imBereich } from "./verkehrssicht";

/** So viele Felder vor seiner Front prüft ein Fahrzeug auf Hindernisse (hält etwa 1 bis 2 davor). */
export const VORSCHAU = 2;
/** Lücke zum Fahrzeug davor (Felder zwischen Heck und Front). */
export const ABSTAND = 1;
/** Felder, die zum Anfahren zusätzlich zur VORSCHAU frei sein müssen (Hysterese, 12.12.2026). */
export const ANFAHRFREI = 1;
/** So weit beginnen die Routen jenseits des Kartenrands (Felder, S1 12.12.2026). */
export const RAND_FELDER = 4;
/** Abstand der Stichproben entlang eines Fahrzeugs (Felder). */
const STICHPROBE = 0.5;
/** Länge eines Fahrzeugs in Feldern, wenn sein Bild nichts anderes sagt (ein Auto). */
export const FAHRZEUGLAENGE = 2;
/** Sichtnähe: so viele Felder um den Kameraausschnitt zählt eine Route als sichtbar. */
export const SICHTRAND = 6;
/** Anfahren und Bremsen: Felder je Sekunde, um die sich das Tempo je Sekunde ändert. */
const BESCHLEUNIGUNG = 6;

/** Ein Fahrzeug auf seiner Route. */
export interface Fahrzeug {
  readonly id: number;
  readonly route: Route;
  readonly bild: string;
  /** Länge in Feldern (aus dem Bild); die Strecke zählt seine Mitte. */
  readonly laenge: number;
  /** Gefahrene Felder ab dem Anfang der Route. */
  strecke: number;
  /** Tempo jetzt (Felder je Sekunde), zwischen 0 und route.tempo. */
  tempo: number;
  /** Story-Fahrt: hält an dieser Strecke und bleibt stehen, bis `fahreAb`. */
  haltBei: number | null;
  /** Story-Ankunft: Tempo der Einfahrt, wenn es höher ist als das der Route (einfahrt.ts). */
  einfahrt?: number;
  /** Am Endpunkt auf der Karte angekommen: steht, bis es außer Sicht ist (endeInnen). */
  angekommen?: boolean;
}

/** Wer steht auf diesem Feld? Mit `f`: Muss dieses Fahrzeug darauf achten (verkehrsruecksicht.ts)? */
export type Belegt = (x: number, y: number, f?: Fahrzeug) => boolean;

/** Ausschnitt der Kamera in Feldern. */
export interface Sicht {
  readonly links: number;
  readonly oben: number;
  readonly rechts: number;
  readonly unten: number;
}

/** Zustand des Verkehrs einer Karte: Fahrzeuge und je Route die Zeit bis zum nächsten. */
export interface Verkehr {
  readonly routen: readonly Route[];
  fahrzeuge: Fahrzeug[];
  /** Sekunden bis zum nächsten Fahrzeug je Route (Name). */
  readonly bisNaechstes: Map<string, number>;
  naechsteId: number;
  readonly zufall: () => number;
  /** Länge eines Fahrzeugbildes in Feldern (verkehrsschicht.ts misst das Bild). */
  readonly laengeVon: (bild: string, route: Route) => number;
}

/** Neuer Verkehr für die Routen einer Karte; das erste Fahrzeug kommt nach einem Teil des Takts. */
export function neuerVerkehr(
  routen: readonly Route[],
  zufall: () => number = Math.random,
  laengeVon: (bild: string, route: Route) => number = () => FAHRZEUGLAENGE,
): Verkehr {
  const bisNaechstes = new Map(routen.map((r) => [r.name, r.takt[0] * zufall()]));
  return { routen, fahrzeuge: [], bisNaechstes, naechsteId: 1, zufall, laengeVon };
}

/** Liegt ein Teil der Route in der Sicht (mit SICHTRAND)? Geprüft je Feld der Route. */
export function inSicht(r: Route, s: Sicht): boolean {
  const gesamt = laenge(r);
  for (let strecke = 0; strecke <= gesamt; strecke += 1) {
    const l = lageBei(r, strecke);
    const drin =
      l.x >= s.links - SICHTRAND &&
      l.x <= s.rechts + SICHTRAND &&
      l.y >= s.oben - SICHTRAND &&
      l.y <= s.unten + SICHTRAND;
    if (drin) return true;
  }
  return false;
}

/** Felder, die ein Fahrzeug an dieser Lage bedeckt (seine Mitte gerundet). */
export function feldVon(l: Pick<Lage, "x" | "y">): Feld {
  return { x: Math.round(l.x), y: Math.round(l.y) };
}

/** Abstand der Mitten, den zwei Fahrzeuge hintereinander mindestens halten. */
export function mittenabstand(a: Pick<Fahrzeug, "laenge">, b: Pick<Fahrzeug, "laenge">): number {
  return (a.laenge + b.laenge) / 2 + ABSTAND;
}

/**
 * Ist der Weg vor dem Fahrzeug frei? Prüft VORSCHAU Felder vor seiner Front auf Belegte (Held,
 * Figuren, Tiere, Begleiter), ab der eigenen Mitte, und den Mittenabstand zum nächsten Fahrzeug derselben Route davor.
 */
export function wegFrei(f: Fahrzeug, v: Verkehr, belegt: Belegt, zusatz = 0): boolean {
  if (hindernis(f, belegt, f.laenge / 2 + VORSCHAU + zusatz) !== null) return false;
  const vorn = vordermann(f, v);
  return !vorn || vorn.strecke - f.strecke >= mittenabstand(f, vorn) + zusatz;
}

/**
 * Abstand (Felder ab der Mitte) zum ersten belegten Feld bis `bis`, oder null. Von der Mitte an:
 * Wer seitlich an die Front tritt, zählt auch. Beispiel: Figur 3 Felder vor der Mitte → 3.
 */
function hindernis(f: Fahrzeug, belegt: Belegt, bis: number): number | null {
  for (let voraus = 0; voraus < bis + 1; voraus++) {
    const weit = Math.min(voraus, bis);
    const feld = feldVon(lageBei(f.route, f.strecke + weit));
    if (belegt(feld.x, feld.y, f)) return weit;
  }
  return null;
}

/** So nah am Halt (Felder) gilt ein Fahrzeug als angekommen. */
const HALT_TOLERANZ = 0.01;

/**
 * Wartet das Fahrzeug im Stand auf dieses Feld (meist das des Helden)? Dann sperrt sein Körper den
 * Helden nicht (verkehrsschicht.ts): Sonst stünde der Held vor dem Wagen und der Wagen vor ihm
 * (Wegsperre S17 am Diner, die Autobahn liegt auf dem Weg zum Rand; CI 0.4.3, 19.12.2026).
 * Beispiel: Pkw steht, Held 2 Felder vor der Front → ja; Pkw fährt → nein; Bus am Halt → nein.
 */
export function wartetAufFeld(f: Fahrzeug, feld: Feld): boolean {
  // Am eigenen Halt steht es für die Geschichte, nicht für den Helden: Dort sperrt es weiter.
  const amHalt = f.haltBei !== null && f.strecke >= f.haltBei - HALT_TOLERANZ;
  if (f.tempo > 0 || amHalt) return false;
  const gleich = (x: number, y: number) => x === feld.x && y === feld.y;
  return hindernis(f, gleich, f.laenge / 2 + VORSCHAU + 1) !== null;
}

/**
 * Notbremse (Wunsch des Autors 12.12.2026, „niemand wird überfahren“): Wer kurz vor der Front auf die
 * Fahrbahn tritt (Statist, Tier, Figur im Tagesablauf), wäre im Bremsweg. Die Front bleibt immer
 * mindestens ein Feld vor dem belegten Feld (dessen Rand liegt ein halbes Feld vor seiner Mitte);
 * rückwärts fährt niemand. Ausgabe: die erlaubte neue Strecke.
 */
function vorHindernis(f: Fahrzeug, belegt: Belegt, neu: number): number {
  const weit = hindernis(f, belegt, f.laenge / 2 + VORSCHAU);
  if (weit === null) return neu;
  const grenze = f.strecke + weit - 1 / 2 - ABSTAND - f.laenge / 2;
  return Math.min(neu, Math.max(f.strecke, grenze));
}

/** Das nächste Fahrzeug derselben Route vor diesem, oder null. */
function vordermann(f: Fahrzeug, v: Verkehr): Fahrzeug | null {
  let naechster: Fahrzeug | null = null;
  for (const a of v.fahrzeuge) {
    const davor = a !== f && a.route.name === f.route.name && a.strecke > f.strecke;
    if (davor && (!naechster || a.strecke < naechster.strecke)) naechster = a;
  }
  return naechster;
}

/** Tempo nach Bremsen oder Anfahren (sanft, BESCHLEUNIGUNG je Sekunde). */
function neuesTempo(f: Fahrzeug, frei: boolean, dt: number): number {
  if (!frei) return Math.max(0, f.tempo - BESCHLEUNIGUNG * 2 * dt);
  return Math.min(tempogrenze(f, BESCHLEUNIGUNG), f.tempo + BESCHLEUNIGUNG * dt);
}

/** Bewegt ein Fahrzeug; hält an `haltBei` (Story-Fahrt). Ausgabe: true, wenn es ganz am Ende ist. */
/**
 * Felder unter den Fahrzeugen anderer Routen (Kreuzungen, Einfahrten über die Gegenspur), die `f`
 * beachten muss. Warum (Foto 12.12.2026, Tankstelle Desert Springs): Zwei Autos verschiedener
 * Routen fuhren übereinander. Damit sich zwei an einer Kreuzung nicht gegenseitig festhalten, gibt
 * das jüngere (höhere id) einem stehenden älteren nicht nach: Das ältere fährt zuerst.
 */
function fremdeFahrzeuge(f: Fahrzeug, v: Verkehr): Belegt {
  const felder = new Set<string>();
  for (const a of v.fahrzeuge) {
    if (a === f || a.route.name === f.route.name) continue;
    if (a.tempo === 0 && a.id > f.id) continue;
    for (let d = -a.laenge / 2; d <= a.laenge / 2; d += 1) {
      const feld = feldVon(lageBei(a.route, a.strecke + d));
      felder.add(`${feld.x},${feld.y}`);
    }
  }
  return (x, y) => felder.has(`${x},${y}`);
}

/**
 * Darf das Fahrzeug von seiner Strecke bis `neu` fahren? verkehrsschicht.ts prüft den Grundriss
 * aller Wagen an der neuen Stelle gegen den Helden, Figuren und Begleiter (fahrzeugkoerper.ts):
 * Niemand wird überfahren oder geschoben, auch nicht neben der Routenreihe (Befund des Autors
 * 21.12.2026, Juno im Bus). Ohne Prüfung (Tests, Pipeline) darf es.
 */
export type Darf = (f: Fahrzeug, neu: number) => boolean;

function bewege(f: Fahrzeug, v: Verkehr, belegt: Belegt, dt: number, darf?: Darf): boolean {
  const fremd = fremdeFahrzeuge(f, v);
  // Hysterese: Wer steht, fährt erst an, wenn ein Feld mehr frei ist (kein Zucken an der Grenze).
  const zusatz = f.tempo === 0 ? ANFAHRFREI : 0;
  const alle = (x: number, y: number) => belegt(x, y, f) || fremd(x, y);
  f.tempo = neuesTempo(f, wegFrei(f, v, alle, zusatz), dt);
  const gewollt = f.strecke + f.tempo * dt;
  let neu = vorHindernis(f, alle, gewollt);
  if (neu < gewollt) f.tempo = 0;
  // Nie näher als der Mittenabstand an das Fahrzeug davor, auch nicht mit dem Bremsweg.
  const vorn = vordermann(f, v);
  if (vorn && neu > vorn.strecke - mittenabstand(f, vorn)) {
    neu = Math.max(f.strecke, vorn.strecke - mittenabstand(f, vorn));
    f.tempo = 0;
  }
  if (f.haltBei !== null && f.strecke <= f.haltBei && neu >= f.haltBei) {
    neu = f.haltBei;
    f.tempo = 0;
  }
  if (neu > f.strecke && darf && !darf(f, neu)) {
    neu = f.strecke; // vor dem Helden, einer Figur oder einem Begleiter anhalten
    f.tempo = 0;
  }
  // Endpunkt auf der Karte: mit der Front am Ende halten, außer Sicht verschwinden (schrittVerkehr).
  const amEnde = laenge(f.route) - f.laenge / 2;
  if (f.route.endeInnen && neu >= amEnde) {
    neu = Math.max(f.strecke, amEnde);
    f.tempo = 0;
    f.angekommen = true;
  }
  f.strecke = neu;
  if (f.route.endeInnen) return false;
  return f.strecke - f.laenge / 2 >= laenge(f.route); // erst, wenn auch das Heck am Ende ist
}

/**
 * Steht jemand auf den ersten Feldern der Route (Anfang jenseits des Rands, RAND_FELDER, dazu Länge
 * und Vorschau)? Dann fährt kein Wagen ein. Warum (Oberflächentest S17 am Diner, Dezember 2026):
 * Seit die Routen vier Felder vor dem Rand beginnen, sah der Anfang den Helden am Übergang nicht;
 * ein Wagen kam herein und hielt direkt vor ihm. Mit `darf` zählt auch der Grundriss (21.12.2026):
 * Ein Wagen, der vor dem Helden am Übergang hielte, wartete im Bild und versperrte ihn für immer.
 */
function einfahrtBelegt(f: Fahrzeug, belegt: Belegt, darf?: Darf): boolean {
  const bis = Math.min(laenge(f.route), f.strecke + RAND_FELDER + f.laenge + VORSCHAU);
  for (let s = f.strecke; s <= bis; s += STICHPROBE) {
    const feld = feldVon(lageBei(f.route, s));
    if (belegt(feld.x, feld.y, f) || (darf && !darf(f, s))) return true;
  }
  return false;
}

/** Setzt ein neues Fahrzeug an den Anfang der Route, wenn der Anfang frei ist. */
export function setzeEin(
  v: Verkehr,
  r: Route,
  belegt: Belegt,
  haltBei: number | null = null,
  beginn = 0,
  darf?: Darf,
): Fahrzeug | null {
  const bild = r.bilder[Math.floor(v.zufall() * r.bilder.length)] ?? r.art;
  const f: Fahrzeug = {
    id: v.naechsteId,
    route: r,
    bild,
    laenge: v.laengeVon(bild, r),
    strecke: beginn,
    tempo: r.tempo,
    haltBei,
  };
  const zuNah = v.fahrzeuge.some(
    (g) => g.route.name === r.name && Math.abs(g.strecke - beginn) < mittenabstand(g, f),
  );
  if (zuNah || einfahrtBelegt(f, belegt, darf)) return null;
  v.naechsteId++;
  v.fahrzeuge.push(f);
  return f;
}

/**
 * Story-Fahrzeug, das beim Betreten schon am Halt steht (Routeneigenschaft `steht`, Wunsch S2
 * 19.12.2026: Schulbus in Cedar Creek nach der Ankunft): an derselben Stelle wie nach einer
 * Ankunft (setzeZumHalt), stehend, bis `fahreAb`. Ausgabe: das Fahrzeug, oder null (Halt besetzt).
 */
export function stelleAnDenHalt(v: Verkehr, r: Route, haltBei: number): Fahrzeug | null {
  const f = setzeEin(v, r, () => false, haltBei, haltBei);
  if (f) f.tempo = 0;
  return f;
}

/**
 * Story-Ankunft (fahrzeugregie.ts): ein Fahrzeug, das kurz vor dem Halt außer Sicht einsetzt
 * (einfahrt.ts) und dort stehen bleibt. Ohne Halt fährt es vom Anfang bis zum Ende.
 * Beispiel: Fernbus Crossroads, Halt nach 105 Feldern → Beginn bei etwa 89, Ankunft nach 4 s.
 */
export function setzeZumHalt(v: Verkehr, r: Route, haltBei: number | null): Fahrzeug | null {
  if (haltBei === null) return setzeEin(v, r, () => false);
  const bild = r.bilder[0] ?? r.art;
  const beginn = einfahrtbeginn(haltBei, v.laengeVon(bild, r));
  const f = setzeEin(v, r, () => false, haltBei, beginn);
  if (f) f.tempo = f.einfahrt = einfahrttempo(r.tempo, haltBei - beginn);
  return f;
}

/** Nächster Takt der Route: zufällig zwischen takt[0] und takt[1] Sekunden. */
function naechsterTakt(v: Verkehr, r: Route): number {
  return r.takt[0] + (r.takt[1] - r.takt[0]) * v.zufall();
}

/**
 * Ein Schritt des Verkehrs: Fahrzeuge bewegen und am Ende entfernen, auf Routen außer Sicht alles
 * entfernen, im Takt neue einsetzen (höchstens `hoechstens` je Route). `aktiv` sagt, ob eine Route
 * fahren darf (Bedingung `wenn`). Ausgabe: die entfernten Fahrzeuge (für die Schicht).
 */
export function schrittVerkehr(
  v: Verkehr,
  dt: number,
  sicht: Sicht,
  belegt: Belegt,
  aktiv: (r: Route) => boolean = () => true,
  darf?: Darf,
): Fahrzeug[] {
  const sichtbar = new Set(
    v.routen.filter((r) => aktiv(r) && inSicht(r, sicht)).map((r) => r.name),
  );
  const weg: Fahrzeug[] = [];
  // Vorderste zuerst: Wer dahinter fährt, sieht schon die neue Lage des Vordermanns.
  for (const f of [...v.fahrzeuge].sort((a, b) => b.strecke - a.strecke)) {
    const faehrt = sichtbar.has(f.route.name) || f.haltBei !== null;
    const zurueck = darf && hinterDemRand(f, RAND_FELDER) && einfahrtBelegt(f, () => false, darf);
    const ende = zurueck || (faehrt ? bewege(f, v, belegt, dt, darf) : true);
    // Am Endpunkt auf der Karte angekommen: erst außer Sicht weg (Wunsch des Autors 21.12.2026).
    // Ebenso, wenn der Held den Bereich der Route verlässt (nurBei, Bahndamm vor der S-Kurve).
    const darfWeg = f.angekommen || !imBereich(f.route, sicht);
    if (ende || (darfWeg && fahrzeugAusserSicht(f, sicht))) weg.push(f);
  }
  v.fahrzeuge = v.fahrzeuge.filter((f) => !weg.includes(f));
  for (const r of v.routen) {
    if (!sichtbar.has(r.name) || r.story) continue; // Story-Routen nur auf Ansage (fahrzeugregie.ts)
    const rest = (v.bisNaechstes.get(r.name) ?? 0) - dt;
    const anzahl = v.fahrzeuge.filter((f) => f.route.name === r.name).length;
    if (rest > 0 || anzahl >= r.hoechstens || !einsatzUnsichtbar(v, r, sicht)) {
      v.bisNaechstes.set(r.name, Math.max(0, rest));
      continue;
    }
    if (setzeEin(v, r, belegt, null, 0, darf)) v.bisNaechstes.set(r.name, naechsterTakt(v, r));
  }
  return weg;
}

/**
 * Darf auf der Route jetzt eines auftauchen, ohne dass man es sieht? Beginnt die Route auf der Karte
 * (startInnen), nur wenn ihr Anfang außer Sicht ist; endet sie auf der Karte, erst wenn das
 * angekommene Fahrzeug fort ist (sonst käme das nächste aus dem Nichts hinterher); `nurBei` der Route.
 */
function einsatzUnsichtbar(v: Verkehr, r: Route, sicht: Sicht): boolean {
  if (r.endeInnen && v.fahrzeuge.some((f) => f.route.name === r.name && f.angekommen)) return false;
  if (!imBereich(r, sicht)) return false;
  return !r.startInnen || ausserSicht(lageBei(r, 0), sicht);
}

/** Lage eines Fahrzeugs jetzt (für die Schicht). */
export function lageVon(f: Fahrzeug): Lage {
  return lageBei(f.route, f.strecke);
}

/** Story-Fahrt: Das gehaltene Fahrzeug fährt weiter bis zum Ende der Route. */
export function fahreAb(f: Fahrzeug): void {
  f.haltBei = null;
}

/**
 * Felder unter den Fahrzeugen (fahrend oder stehend; verkehrsbelegung.ts): eine Reihe (waagrecht) oder Spalte
 * (senkrecht) über die Länge, wie der Körper, der den Helden sperrt. Schräg: das Feld der Mitte
 * und je eines vorn und hinten. Beispiel: Pkw 2,7 Felder lang, Mitte (10,4; 7), nach rechts →
 * (9, 7), (10, 7), (11, 7).
 */
export function fahrzeugfelder(fahrzeuge: readonly Fahrzeug[]): Set<string> {
  const felder = new Set<string>();
  for (const f of fahrzeuge) {
    const l = lageVon(f);
    const dx = Math.cos(l.winkel);
    const dy = Math.sin(l.winkel);
    const halb = f.laenge / 2;
    for (let s = -halb; s <= halb + 1e-6; s += STICHPROBE) {
      felder.add(`${Math.round(l.x + dx * s)},${Math.round(l.y + dy * s)}`);
    }
  }
  return felder;
}
