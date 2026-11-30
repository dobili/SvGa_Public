/**
 * Plan der Kartenfotos (kartenfoto.spec.ts): welche Kartendateien es gibt, mit welchem Spielstand
 * jede gezeigt wird und in welche Ausschnitte im Hochformat sie zerfällt.
 *
 * Warum: Für eine Sichtprüfung aller Karten (Auftrag des Hauptchats, 30.11.2026) soll jede
 * Kartendatei, auch jede Fassung aus `zustaende` (Musikhaus neu, Steg offen …), so belebt
 * erscheinen, wie ein Spieler sie sieht. Die Fassung wählt die App aus den Variablen
 * (oberwelt/kartenfassung.ts); hier wird der Stand gesucht, unter dem genau diese Datei gilt.
 * Stände: aktstand.cjs schreibt sie (akt1.json mit --bis ankunftGesehen, akt2 bis akt4 mit --akt,
 * wahlweise ende.json mit --bis finaleBesprochen). Der Akt eines Orts ist der erste, nach dessen
 * Ende der Ort unter den besuchten steht; Orte, die keiner dieser Stände kennt, gelten als Akt 4.
 * Findet sich kein Stand mit der gesuchten Fassung, werden die Variablen ihrer Bedingung gesetzt
 * („erzwungen“, im Index vermerkt); grob genügt, es geht um das Bild, nicht um die Handlung.
 * Abhängigkeiten: simstand.ts, welt.ts, kartenfototeile.ts, oberwelt/kartenfassung.ts.
 * Beispiel: mapleFalls.dachboden-ohne-brett → Stand akt2 (ersterAbendGesehen ist dort wahr).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { kartenfassung, zustandsname } from "../../src/abenteuer/oberwelt/kartenfassung";
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";
import { erreichbareFelder, feldNahe, type Feld } from "./kartenfototeile";
import { standAus } from "./simstand";
import { kartenwissen, lies, variablenVon, type Spieldaten } from "./welt";

/** Eine zu fotografierende Kartendatei. */
export interface Kartenauftrag {
  /** Ordnername: Kartenkennung, bei einer Fassung mit angehängtem Zustand. */
  readonly name: string;
  readonly karte: string;
  readonly ort: string;
  readonly datei: string;
  readonly akt: number;
  readonly breite: number;
  readonly hoehe: number;
}

/** Der Stand zu einem Auftrag und wie er gefunden wurde. */
export interface Standwahl {
  readonly stand: Abenteuerstand | null;
  readonly quelle: string;
  readonly erzwungen: Readonly<Record<string, unknown>>;
}

/** Linke obere Ecke eines Ausschnitts in Bildschirmpixeln, bezogen auf die Kartenecke. */
export interface Rahmen {
  readonly x: number;
  readonly y: number;
}

/** Namen der Stände in der Reihenfolge der Akte (5 = Ende, falls vorhanden). */
const STANDNAMEN: Readonly<Record<number, string>> = {
  1: "akt1",
  2: "akt2",
  3: "akt3",
  4: "akt4",
  5: "ende",
};
const LETZTER_AKT = 4;

/** Eine Karte in orte.json, so weit hier gebraucht. */
interface Karteneintrag {
  readonly kennung: string;
  readonly datei: string;
  readonly zustaende?: Readonly<Record<string, string>>;
}

/** Die Karten eines Orts mit ihren Zuständen. */
function kartenDes(daten: Spieldaten, ort: string): readonly Karteneintrag[] {
  const fund = daten.orte.find((o) => o.kennung === ort);
  return (fund?.karten ?? []) as readonly Karteneintrag[];
}

/**
 * Alle Kartendateien aus orte.json: je Karte die Grundkarte und jede Fassung.
 * Beispiel: mapleFalls.wohnzimmer → mapleFalls.wohnzimmer, …-tisch, …-ausgepackt.
 */
export function kartenauftraege(daten: Spieldaten, staende: string): Kartenauftrag[] {
  const besucht = besuchtNachAkt(staende);
  const liste: Kartenauftrag[] = [];
  for (const ort of daten.orte) {
    const akt = aktDesOrts(ort.kennung, besucht);
    for (const karte of kartenDes(daten, ort.kennung)) {
      const dateien = [karte.datei, ...Object.values(karte.zustaende ?? {})];
      for (const datei of [...new Set(dateien)]) {
        const groesse = lies<{ width: number; height: number }>(datei);
        const zusatz = datei === karte.datei ? "" : `-${zustandsname(datei, karte.datei)}`;
        liste.push({
          name: `${karte.kennung}${zusatz}`,
          karte: karte.kennung,
          ort: ort.kennung,
          datei,
          akt,
          breite: groesse.width,
          hoehe: groesse.height,
        });
      }
    }
  }
  return liste;
}

/** Besuchte Orte je Stand (Akt → Liste), nur für vorhandene Stände. */
function besuchtNachAkt(staende: string): Map<number, readonly string[]> {
  const ergebnis = new Map<number, readonly string[]>();
  for (const [akt, name] of Object.entries(STANDNAMEN)) {
    const datei = join(staende, `${name}.json`);
    if (!existsSync(datei)) continue;
    const sim = JSON.parse(readFileSync(datei, "utf8")) as { besucht?: string[] };
    ergebnis.set(Number(akt), sim.besucht ?? []);
  }
  return ergebnis;
}

/** Akt N, wenn der Ort im Stand zu Beginn von Akt N + 1 schon besucht ist; sonst Akt 4. */
function aktDesOrts(ort: string, besucht: Map<number, readonly string[]>): number {
  for (let akt = 1; akt < LETZTER_AKT; akt++) {
    if (besucht.get(akt + 1)?.includes(ort)) return akt;
  }
  return LETZTER_AKT;
}

/** Stände in der Reihenfolge: eigener Akt, spätere, dann frühere. */
function standfolge(akt: number): number[] {
  const alle = Object.keys(STANDNAMEN).map(Number);
  const spaeter = alle.filter((a) => a >= akt);
  const frueher = alle.filter((a) => a < akt).reverse();
  return [...spaeter, ...frueher];
}

/** Der Spielstand eines Akts mit dem Helden auf `karte`, oder null ohne Standdatei. */
function standFuer(
  daten: Spieldaten,
  staende: string,
  akt: number,
  karte: string,
  ablage: string,
): Abenteuerstand | null {
  const datei = join(staende, `${STANDNAMEN[akt]}.json`);
  if (!existsSync(datei)) return null;
  const sim = JSON.parse(readFileSync(datei, "utf8")) as Record<string, unknown>;
  const ziel = join(ablage, `${karte}.${STANDNAMEN[akt]}.stand.json`);
  writeFileSync(ziel, JSON.stringify({ ...sim, karte }));
  return standAus(daten, ziel);
}

/** Gilt unter diesem Stand genau die Datei des Auftrags? */
function zeigtDatei(daten: Spieldaten, a: Kartenauftrag, stand: Abenteuerstand): boolean {
  const karte = kartenDes(daten, a.ort).find((k) => k.kennung === a.karte);
  return karte ? kartenfassung(karte, variablenVon(stand)).datei === a.datei : false;
}

/**
 * Sucht den Stand zum Auftrag: zuerst ein Aktstand, der die Fassung schon zeigt, sonst der Stand
 * des eigenen Akts mit gesetzten Variablen (versuche). Ohne Erfolg: stand null mit Grund.
 */
export function waehleStand(
  daten: Spieldaten,
  staende: string,
  a: Kartenauftrag,
  ablage: string,
): Standwahl {
  for (const akt of standfolge(a.akt)) {
    const stand = standFuer(daten, staende, akt, a.karte, ablage);
    if (stand && zeigtDatei(daten, a, stand)) {
      return { stand, quelle: STANDNAMEN[akt] ?? "", erzwungen: {} };
    }
  }
  const basis = standFuer(daten, staende, a.akt, a.karte, ablage);
  if (!basis) return { stand: null, quelle: "kein Stand", erzwungen: {} };
  for (const erzwungen of versuche(daten, a)) {
    const dialogvariablen = { ...basis.dialogvariablen, ...erzwungen };
    const stand = { ...basis, dialogvariablen } as Abenteuerstand;
    if (zeigtDatei(daten, a, stand)) {
      return { stand, quelle: `${STANDNAMEN[a.akt] ?? ""}+erzwungen`, erzwungen };
    }
  }
  return { stand: null, quelle: "Fassung nicht erreichbar", erzwungen: {} };
}

/**
 * Variablensätze, die die Fassung herbeiführen sollen: die Bedingung der Fassung wahr, dazu alle
 * späteren Bedingungen falsch (der letzte passende Zustand gilt); für die Grundkarte alle falsch.
 */
function versuche(daten: Spieldaten, a: Kartenauftrag): Record<string, unknown>[] {
  const karte = kartenDes(daten, a.ort).find((k) => k.kennung === a.karte);
  const liste = Object.entries(karte?.zustaende ?? {});
  const eigene = liste.findIndex(([, datei]) => datei === a.datei);
  const wahr = eigene >= 0 ? erfuelle(liste[eigene]?.[0] ?? "", true) : {};
  const spaeter = liste.slice(eigene + 1).map(([b]) => erfuelle(b, false));
  const allesFalsch = Object.assign({}, ...spaeter) as Record<string, unknown>;
  return [wahr, { ...allesFalsch, ...wahr }];
}

/**
 * Werte, die eine Bedingung wahr (oder, bei `wahr` false, falsch) machen. Kennt die Formen der
 * Zustände in orte.json: „X“, „nicht X“, „X >= n“, „X < n“, „X == n“, „nicht X == ""“, mit „und“.
 * Falsch machen genügt mit dem ersten Glied einer „und“-Kette.
 * Beispiel: erfuelle("nadelMapleFalls >= 1 und dinerAbendGesehen", true) →
 * { nadelMapleFalls: 1, dinerAbendGesehen: true }.
 */
function erfuelle(bedingung: string, wahr: boolean): Record<string, unknown> {
  const glieder = bedingung.split(" und ").map((g) => g.trim());
  const werte: Record<string, unknown> = {};
  for (const glied of wahr ? glieder : glieder.slice(0, 1))
    Object.assign(werte, wertFuer(glied, wahr));
  return werte;
}

/** Werte für ein Glied einer Bedingung (siehe erfuelle). */
function wertFuer(glied: string, wahr: boolean): Record<string, unknown> {
  const leer = /^nicht (\w+) == ""$/.exec(glied);
  if (leer?.[1]) return { [leer[1]]: wahr ? "x" : "" };
  const vergleich = /^(\w+) (>=|<|==) (\d+)$/.exec(glied);
  if (vergleich?.[1] && vergleich[2]) {
    const n = Number(vergleich[3]);
    const treffer = vergleich[2] === "<" ? Math.max(0, n - 1) : n;
    const daneben = vergleich[2] === ">=" ? Math.max(0, n - 1) : n + 1;
    return { [vergleich[1]]: wahr ? treffer : daneben };
  }
  const nicht = /^nicht (\w+)$/.exec(glied);
  if (nicht?.[1]) return { [nicht[1]]: !wahr };
  return { [glied]: wahr };
}

/**
 * Linke obere Ecken der Ausschnitte (Rahmengröße) über einer Fläche, mit Überlappung; ist die
 * Fläche in einer Richtung kleiner als der Rahmen, steht er dort mittig.
 * Beispiel: Fläche 1000 breit, Rahmen 390, Überlappung 96 → x 0, 294, 588, 610.
 */
export function rahmen(
  flaeche: { readonly breite: number; readonly hoehe: number },
  groesse: { readonly breite: number; readonly hoehe: number },
  ueberlappung: number,
): Rahmen[] {
  const achse = (laenge: number, rahmenLaenge: number): number[] => {
    if (laenge <= rahmenLaenge) return [Math.round((laenge - rahmenLaenge) / 2)];
    const schritt = rahmenLaenge - ueberlappung;
    const lagen: number[] = [];
    for (let p = 0; p < laenge - rahmenLaenge; p += schritt) lagen.push(p);
    lagen.push(laenge - rahmenLaenge);
    return lagen;
  };
  const xs = achse(flaeche.breite, groesse.breite);
  const ys = achse(flaeche.hoehe, groesse.hoehe);
  return ys.flatMap((y) => xs.map((x) => ({ x, y })));
}

/**
 * Felder für den Helden in den weiteren Teilen einer langen Karte (kartenfotobild.ts): zu Fuß vom
 * Platz des Stands erreichbar, ohne Auslöser (ein Übergang unter den Füßen könnte die Karte
 * wechseln). Ausgabe: zu einer Kachel entlang der Achse das nächste solche Feld, oder null.
 * Warum: Ein Feld in einer Nische setzt die App zurück vor einen Übergang (Kanalweg, 30.11.2026).
 */
export function teilfeld(
  daten: Spieldaten,
  stand: Abenteuerstand,
  achse: "x" | "y" | null,
): (kachel: number) => Feld | null {
  const w = kartenwissen(daten, stand.position.karte, stand);
  const ausloeser = new Set(w.ausloeser.map((a) => `${a.x},${a.y}`));
  const frei = (x: number, y: number) => w.freiStreng(x, y) && !ausloeser.has(`${x},${y}`);
  const felder = erreichbareFelder(frei, stand.position, { breite: w.breite, hoehe: w.hoehe });
  const lang = achse ?? "x";
  const mitte = (lang === "x" ? w.hoehe : w.breite) / 2;
  return (kachel) => feldNahe(felder, lang, kachel, mitte);
}
