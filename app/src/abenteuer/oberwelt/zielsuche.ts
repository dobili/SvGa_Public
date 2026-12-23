/**
 * Zielsuche für den Zielhinweis auf der Karte (Spieltest „einstieg“, 15.11.2026, R1): Wohin soll
 * der Held als Nächstes? Aus dem laufenden Questschritt (oder „Was jetzt?“) wird eine Zielangabe
 * (Karte und Objekt der Tiled-Karte); liegt das Ziel auf einer anderen Karte, zeigt der Hinweis
 * auf den Ausgang, der auf dem kürzesten Weg dorthin führt.
 *
 * Warum: Ein Kind von 11 Jahren fand Mama in der Küche, die Schule 45 Kacheln weiter und Juno an
 * der Bushaltestelle nicht. Gute Einsteigerspiele zeigen das nächste Ziel im Bild; die
 * Questtexte allein reichen nicht.
 * Rolle im Gesamtbild: Reine Funktionen ohne Phaser und React; oberwelt/useZielhinweis.ts lädt die
 * Karten und gibt das Feld an die Szene (oberwelt/zielmarker.ts zeichnet es).
 * Seit dem 19.11.2026 zeigt der Pfeil nur auf das Ziel der verfolgten Quest (verfolgtesZiel);
 * zielangaben bleibt für den Planer des Spieler-Durchlaufs (tests/durchlauf/planer.ts).
 * Abhängigkeiten: daten/laden.ts (Typen), schnittstelle/spielstand.ts, oberwelt/wasjetzt.ts,
 * regeln/verfolgung.ts.
 */
import type { Questdaten, Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { erfuellt } from "../regeln/bedingung";
import { verfolgteLaufendeQuest } from "../regeln/verfolgung";
import { TAGESGEGNER, gegnerDesTages, tagDesGeraets } from "../regeln/tageskalender";
import { HAUPTLUECKEN, wasJetzt } from "./wasjetzt";

/** Kantenlänge einer Kachel der Tiled-Karten in Pixeln. */
const KACHEL = 16;

/** Wohin der Hinweis will: Karte (falls bekannt), Objekt (falls bekannt), Ort zum Suchen. */
export interface Zielangabe {
  readonly karte?: string;
  readonly objekt?: string;
  readonly ort?: string;
}

/** Ein Feld in Kachelkoordinaten. */
export interface Feld {
  readonly x: number;
  readonly y: number;
}

/** Was die Zielsuche von einer Karte braucht: Objekte mit Feld und Ausgänge zu anderen Karten. */
export interface Kartenbild {
  readonly kennung: string;
  readonly objekte: ReadonlyMap<string, Feld>;
  /** Ausgänge: Name des Auslösers auf dieser Karte und die Karte, zu der er führt. */
  readonly ausgaenge: readonly { readonly name: string; readonly nach: string }[];
}

type Schritt = Questdaten["schritte"][number];

/**
 * Ziele für die Lücken zwischen den Quests (wasjetzt.ts), nach Textschlüssel; die Lücken zwischen
 * zwei Hauptquests zeigen auf die Startkarte der nächsten (ohne Objekt: der Pfeil führt zum Ausgang
 * dorthin, das Betreten der Karte beginnt die Quest).
 */
const LUECKENZIELE: Readonly<Record<string, Zielangabe>> = {
  "tagebuch.wasJetzt.ersteNacht": { karte: "mapleFalls.zimmer", objekt: "brettSchreibtisch" },
  "tagebuch.wasJetzt.juno": { karte: "mapleFalls.aussen", objekt: "juno" },
  "tagebuch.wasJetzt.club": { karte: "mapleFalls.clubraum", objekt: "coachDelgado" },
  ...Object.fromEntries(HAUPTLUECKEN.map((l) => [l.text, l.ziel])),
};

/**
 * Umwege in einer Lücke wie `umwege` im Questschritt: Der Weg vom Leuchtturm zur Capital Arena
 * öffnet erst nach dem Gespräch mit Abe (orte.json weiterCapital, `wenn: abeGetroffen`). Spieler-
 * Durchlauf Akt 4 (8.12.2026): Der Pfeil zeigte auf die Arena, der Läufer pendelte am gesperrten
 * Übergang; jetzt zeigt er zuerst auf Abe.
 */
const LUECKENUMWEGE: Readonly<
  Record<string, readonly { readonly wenn: string; readonly ziel: Zielangabe }[]>
> = {
  "tagebuch.wasJetzt.capitalArena": [
    { wenn: "nicht abeGetroffen", ziel: { karte: "wegGhostCapital.leuchtturm", objekt: "abe" } },
  ],
};

/** Figur nach Kennung („mapleFalls.sam“) als Zielangabe: Objektname „sam“ im Ort. */
function figurangabe(kennung: string | undefined): Zielangabe | null {
  if (!kennung) return null;
  const punkt = kennung.indexOf(".");
  return { ort: kennung.slice(0, punkt), objekt: kennung.slice(punkt + 1) };
}

/** Ein Dialogknoten als Zielangabe: Auslöser oder Figur mit genau diesem Knoten, sonst die Karte. */
function dialogangabe(knoten: string, daten: Spieldaten): Zielangabe | null {
  const datei = knoten.split(".")[0] ?? "";
  // Unterknoten (13.12.2026): „uhr_schlag“ hat keinen eigenen Auslöser, aber „uhr“ führt hinein
  // (Riverton, flashbackLondon beginnt beim Glockenschlag). Erst der Knoten, dann seine Vorsilben.
  const teile = knoten.split("_");
  const kandidaten = teile.map((_, i) => teile.slice(0, teile.length - i).join("_"));
  for (const ort of daten.orte) {
    const karte = ort.karten.find((k) => k.datei.endsWith(`/${datei}.json`))?.kennung;
    const ausloeser = kandidaten
      .map((k) => ort.ausloeser.find((a) => a.dialog === k))
      .find((a) => a !== undefined);
    const ausloeserkarte = ausloeser?.karte ?? karte;
    if (ausloeser) {
      return {
        ort: ort.kennung,
        objekt: ausloeser.name,
        ...(ausloeserkarte ? { karte: ausloeserkarte } : {}),
      };
    }
    const figur = ort.figuren.find((f) => f.dialog === knoten);
    if (figur) return { ...figurangabe(figur.kennung), ...(karte ? { karte } : {}) };
    if (karte) return { karte };
  }
  return null;
}

/**
 * Die Zielangabe eines Questschritts: ein passender Umweg (`umwege`, erste Bedingung, die für die
 * Dialogvariablen gilt), sonst das Feld `ziel` der Questdaten, sonst aus dem Ereignis abgeleitet
 * (Ort und Auslöser, Steller der Runde, Gegner der Begegnung, Dialogknoten).
 * Warum Umwege: Der Clubkampf gegen Mira wartet auf den Brief von Mr. Okoro; der Pfeil zeigte auf
 * Mira, und sie schickte einen nur weiter (20.11.2026, pipeline/abenteuer/pfeilziel.cjs).
 * Beispiel: Schritt „Aufgabenrunde mapleFalls.reiheSam“ → { ort: "mapleFalls", objekt: "sam" }.
 * Sonderfall: Nichts ableitbar → null (dann kein Hinweis). Ohne Variablen gelten keine Umwege.
 */
export function zielangabe(
  schritt: Schritt,
  daten: Spieldaten,
  variablen: Readonly<Record<string, unknown>> = {},
): Zielangabe | null {
  const umweg = (schritt.umwege ?? []).find((u) => erfuellt(u.wenn, variablen));
  if (umweg) return umweg.ziel;
  if (schritt.ziel) return schritt.ziel;
  const e = schritt.ereignis;
  if (e.art === "ort") return { karte: e.karte, ...(e.ausloeser ? { objekt: e.ausloeser } : {}) };
  if (e.art === "aufgaben") {
    return figurangabe(daten.runden.find((r) => r.kennung === e.runde)?.steller);
  }
  if (e.art === "partie") {
    return figurangabe(daten.begegnungen.find((b) => b.kennung === e.begegnung)?.gegner);
  }
  return dialogangabe(e.knoten, daten);
}

/**
 * Die Zielangaben der laufenden Quests in der Reihenfolge, in der der Hinweis sie versucht:
 * Hauptquests vor Nebenquests, jeweils die zuletzt angenommene zuerst; ohne laufende Hauptquest
 * zuerst das Ziel aus „Was jetzt?“ (Durchlauf 1.12.2026: sonst führten alte Nebenquests aus Akt 1
 * zwischen zwei Hauptquests in die Irre). Beispiel: nach dem Abend mit Mama ohne Quest → Brett im
 * Zimmer.
 */
export function zielangaben(stand: Abenteuerstand, daten: Spieldaten): Zielangabe[] {
  const laufend = stand.quests
    .filter((q) => !q.erledigt)
    .map((q) => ({ q, d: daten.quests.find((x) => x.kennung === q.kennung) }))
    .filter((x) => x.d !== undefined)
    .sort((a, b) => {
      const haupt = Number(b.d?.haupt === true) - Number(a.d?.haupt === true);
      return haupt !== 0 ? haupt : b.q.angenommen.localeCompare(a.q.angenommen);
    });
  const angaben = laufend.flatMap(({ q, d }) => {
    const schritt = d?.schritte[q.schritt];
    const angabe = schritt ? zielangabe(schritt, daten, stand.dialogvariablen) : null;
    return angabe ? [angabe] : [];
  });
  if (laufend.some(({ d }) => d?.haupt === true)) return angaben;
  const ziel = lueckenziel(stand.dialogvariablen, stand.quests)?.angabe;
  return ziel ? [ziel, ...angaben] : angaben;
}

/**
 * Hat diese Aufgabe im Tagebuch einen Pfeil? Nur, wenn sie läuft und ihr Schritt ein Ziel hat.
 * Für die Seite „Aufgaben“ (TagebuchSeiten.tsx) und den Hinweis auf den Pfeil (steuerhinweise.ts),
 * damit beide dasselbe meinen. Beispiel: erster Abend, Schritt „mit Mama“ → true; erledigt → false.
 */
export function hatPfeil(q: Abenteuerstand["quests"][number], daten: Spieldaten): boolean {
  const schritt = daten.quests.find((x) => x.kennung === q.kennung)?.schritte[q.schritt];
  return !q.erledigt && schritt !== undefined && zielangabe(schritt, daten) !== null;
}

/**
 * Das Ziel zwischen zwei Quests (wasjetzt.ts) mit seinem Textschlüssel, oder null.
 * Beispiel: erste Nacht vorbei, Juno noch nicht getroffen → „tagebuch.wasJetzt.juno“, Juno draußen;
 * „Wieder zusammen“ erledigt → „tagebuch.wasJetzt.summitCity“, Diner an der Wüstenstraße.
 */
export function lueckenziel(
  variablen: Readonly<Record<string, number | string | boolean>>,
  quests: Parameters<typeof wasJetzt>[1] = [],
): { readonly luecke: string; readonly angabe: Zielangabe } | null {
  const luecke = wasJetzt(variablen, quests);
  const umweg = luecke
    ? (LUECKENUMWEGE[luecke] ?? []).find((u) => erfuellt(u.wenn, variablen))
    : undefined;
  const angabe = umweg?.ziel ?? (luecke ? LUECKENZIELE[luecke] : undefined);
  return luecke && angabe ? { luecke, angabe } : null;
}

/**
 * Die Zielangabe der verfolgten Quest (regeln/verfolgung.ts): ihr laufender Schritt, oder null,
 * wenn nichts verfolgt wird, die Quest erledigt ist oder der Schritt kein Ziel hat. Der Pfeil zeigt
 * seit dem 19.11.2026 nur noch hierhin (Wunsch des Autors: Pfeile nur auf Wunsch).
 * Beispiel: verfolgt „mapleFalls.ersterAbend“ im ersten Schritt → { karte: „mapleFalls.wohnzimmer“,
 * objekt: „mutter“ }.
 */
export function verfolgtesZiel(stand: Abenteuerstand, daten: Spieldaten): Zielangabe | null {
  return verfolgteZiele(stand, daten)[0] ?? null;
}

/**
 * Der Einstieg einer Quest als Zielangabe: der Startauslöser (`start.art` „ort“) oder die Figur
 * bzw. der Auslöser mit dem Startknoten (`start.art` „dialog“). Beispiel: „riverton.flashbackLondon“
 * → { karte: „riverton.bahnhofshalle“, objekt: „grosseUhr“ } (die große Uhr führt in die Erinnerung).
 */
export function questeinstieg(quest: Questdaten, daten: Spieldaten): Zielangabe | null {
  const start = quest.start;
  if (start.art === "ort") {
    return { karte: start.karte, ...(start.ausloeser ? { objekt: start.ausloeser } : {}) };
  }
  return "knoten" in start ? dialogangabe(start.knoten, daten) : null;
}

/**
 * Die Ziele der verfolgten Quest in der Reihenfolge, in der der Pfeil sie versucht: das Ziel des
 * laufenden Schritts, danach der Einstieg der Quest. Warum (Befund des Autors, 10.12.2026,
 * „Erinnerung: London, 1851“ gewählt, kein Pfeil): Liegt das Schrittziel auf einer Karte, die man
 * nicht zu Fuß erreicht (Erinnerung, nur über eine Reise), oder fehlt es, zeigt der Pfeil auf den
 * Auslöser, der dorthin führt. Steht der Held schon auf der Zielkarte, gilt das erste Ziel.
 * Sonderfälle: Gegner des Tages → nur seine Figur; nichts verfolgt oder erledigt → [].
 */
export function verfolgteZiele(stand: Abenteuerstand, daten: Spieldaten): Zielangabe[] {
  const kennung = verfolgteLaufendeQuest(stand);
  // Gegner des Tages (regeln/tageskalender.ts): der Pfeil zeigt auf die Figur des heutigen Gegners.
  if (kennung === TAGESGEGNER) {
    const figur = figurangabe(gegnerDesTages(tagDesGeraets(new Date())));
    return figur ? [figur] : [];
  }
  const q = stand.quests.find((x) => x.kennung === kennung && !x.erledigt);
  const d = q ? daten.quests.find((x) => x.kennung === q.kennung) : undefined;
  const schritt = q && d ? d.schritte[q.schritt] : undefined;
  if (!d || !schritt) return [];
  const ziel = zielangabe(schritt, daten, stand.dialogvariablen);
  const einstieg = questeinstieg(d, daten);
  return [ziel, einstieg].filter((a): a is Zielangabe => a !== null);
}

/** Rohe Tiled-Objekte einer Karte (alle Objektebenen). */
function tiledObjekte(karte: object): readonly { name?: string; x?: number; y?: number }[] {
  const ebenen = (karte as { layers?: readonly { type?: string; objects?: readonly object[] }[] })
    .layers;
  return (ebenen ?? []).flatMap((e) => (e.type === "objectgroup" ? (e.objects ?? []) : []));
}

/**
 * Das Kartenbild einer geladenen Tiled-Karte. `ausgangVon(name)` sagt, wohin ein Auslöser dieses
 * Namens führt (orte.json, nur Übergänge mit Ziel), sonst null. Mehrere Objekte gleichen Namens
 * (breite Türen) zählen mit dem ersten. Mehrere Fassungen einer Karte werden vereinigt.
 */
export function kartenbildAus(
  kennung: string,
  fassungen: readonly object[],
  ausgangVon: (name: string) => string | null,
): Kartenbild {
  const objekte = new Map<string, Feld>();
  for (const o of fassungen.flatMap(tiledObjekte)) {
    if (!o.name || objekte.has(o.name)) continue;
    objekte.set(o.name, {
      x: Math.floor((o.x ?? 0) / KACHEL),
      y: Math.floor((o.y ?? 0) / KACHEL),
    });
  }
  const ausgaenge = [...objekte.keys()].flatMap((name) => {
    const nach = ausgangVon(name);
    return nach && nach !== kennung ? [{ name, nach }] : [];
  });
  return { kennung, objekte, ausgaenge };
}

/** Die Karte, auf der eine Zielangabe liegt: angegeben, sonst die erste mit dem Objekt. */
export function zielkarte(angabe: Zielangabe, karten: readonly Kartenbild[]): string | null {
  if (angabe.karte) return angabe.karte;
  const objekt = angabe.objekt;
  if (!objekt) return null;
  const imOrt = (k: Kartenbild) => !angabe.ort || k.kennung.startsWith(`${angabe.ort}.`);
  return karten.find((k) => imOrt(k) && k.objekte.has(objekt))?.kennung ?? null;
}

/**
 * Das Feld, auf das der Hinweis auf der Karte `start` zeigt: das Zielobjekt selbst, oder der erste
 * Ausgang auf dem kürzesten Weg (Breitensuche über die Ausgänge) zur Zielkarte.
 * Beispiel: Held im Zimmer, Ziel Mama im Wohnzimmer → Feld des Auslösers „treppeUnten“.
 * Sonderfälle: Ziel auf dieser Karte ohne Objekt (nur die Karte) → null; kein Weg → null.
 */
export function wegweiser(
  start: string,
  angabe: Zielangabe,
  karten: readonly Kartenbild[],
): Feld | null {
  const ziel = zielkarte(angabe, karten);
  const hier = karten.find((k) => k.kennung === start);
  if (!ziel || !hier) return null;
  if (ziel === start) return angabe.objekt ? (hier.objekte.get(angabe.objekt) ?? null) : null;
  const erster = new Map<string, string>(hier.ausgaenge.map((a) => [a.nach, a.name]));
  const schlange = [...new Set(hier.ausgaenge.map((a) => a.nach))];
  const besucht = new Set([start, ...schlange]);
  while (schlange.length > 0) {
    const karte = schlange.shift() ?? "";
    if (karte === ziel) return hier.objekte.get(erster.get(karte) ?? "") ?? null;
    for (const a of karten.find((k) => k.kennung === karte)?.ausgaenge ?? []) {
      if (besucht.has(a.nach)) continue;
      besucht.add(a.nach);
      erster.set(a.nach, erster.get(karte) ?? "");
      schlange.push(a.nach);
    }
  }
  return null;
}
