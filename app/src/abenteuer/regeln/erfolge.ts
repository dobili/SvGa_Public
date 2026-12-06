/**
 * Erkennung der Erfolge (Wunsch des Autors, 6.12.2026; Liste in regeln/erfolgsliste.ts): je Erfolg
 * eine Prüfung über Spielstand, Spieldaten und die Kartensorten, die der Leser je besessen hat.
 *
 * Warum alles aus dem Stand: Jede Prüfung liest nur, was der Spielstand ohnehin hält (Akt,
 * Quests, Nadeln, Protokoll mit PGN, Funde, Orte, Dialogvariablen). So erkennt das Spiel Erfolge
 * auch nachträglich, wenn der Leser einen älteren Stand lädt, und kein Ereignis kann verloren
 * gehen. Was der Stand nicht hält, steht im Erfolgsstand selbst (gesehene Karten,
 * schnittstelle/erfolge.ts) oder seit 6.12.2026 im Protokolleintrag (Stärkevergleich für „Mut“;
 * ältere Partien zählen dafür nicht).
 * Viele Zielzahlen kommen aus der Sammlung (regeln/sammlung.ts), damit Tagebuch und Erfolge
 * dasselbe zählen.
 * Rolle im Gesamtbild: reine Regeln für oberwelt/Erfolgsmelder.tsx.
 * Abhängigkeiten: regeln/sammlung.ts, regeln/gegnergalerie.ts, regeln/erfolgspartien.ts,
 * regeln/durchlauf.ts, regeln/erfolgsliste.ts.
 */
import type { Spieldaten } from "../daten/laden";
import type { Erfolgsstand } from "../schnittstelle/erfolge";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { ABSCHIED_GESEHEN, durchlaufDes, ZWEITER_DURCHLAUF } from "./durchlauf";
import { ERFOLGE, type Erfolgskennung } from "./erfolgsliste";
import {
  allePartien,
  groessterMut,
  hartnaeckigGesiegt,
  kurzerProzess,
  mattMitWenigMaterial,
  type Gespielte,
} from "./erfolgspartien";
import { gegnergalerie } from "./gegnergalerie";
import { sammelziele, type Sammelzielname } from "./sammlung";

/** Was jede Prüfung liest. */
export interface Erfolgslage {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
  /** Kartensorten, die der Leser je besessen hat (mit denen des Stands). */
  readonly kartenGesehen: ReadonlySet<string>;
}

/** Was die Prüfungen aus der Lage vorrechnen (einmal je Prüflauf). */
interface Vorrat extends Erfolgslage {
  readonly partien: readonly Gespielte[];
  readonly ziel: (name: Sammelzielname) => { readonly anzahl: number; readonly voll: boolean };
  readonly getroffen: number;
}

/** Zielzahlen der Erfolge; Gründe stehen bei den Prüfungen. */
const ZAHL = {
  nebenquestsWenig: 10,
  nebenquestsViel: 30,
  siegeWenig: 25,
  siegeViel: 100,
  bots: 10,
  mut: 200,
  mutViel: 400,
  funde: 50,
  karten: 10,
  muenzen: 500,
  galerie: 30,
  galerieViel: 50,
  orte: 10,
  blick: 10,
  blickViel: 50,
} as const;

/** Akte der Haupthandlung: Akt n ist abgeschlossen, sobald Akt n + 1 begonnen hat. */
const AKT = { zwei: 2, drei: 3, vier: 4 } as const;
/** Textschlüssel des Rivalen in gegner.json (alle fünf Begegnungen mit {rivale}). */
const RIVALE = "figur.victor.name";
/** Rolle der Gegner der Landesmeisterschaft. */
const TURNIER = "turnier";
/** Dialogvariable eines gesehenen Blickpunkts: `blick_<…>_gesehen` (regeln/blickpunkte.ts). */
const BLICKPUNKT = /^blick_.+_gesehen$/;

/** Zahl der Siege; mit `wer` nur gegen diese Gegner. */
function siege(v: Vorrat, wer: (gegner: string) => boolean = () => true): number {
  return v.partien.filter((p) => p.ausgang === "sieg" && wer(p.gegner)).length;
}

/** Erledigte Nebenquests (Quests ohne `haupt`). */
function nebenquests(v: Vorrat): number {
  const neben = new Set(v.daten.quests.filter((q) => !q.haupt).map((q) => q.kennung));
  return v.stand.quests.filter((q) => q.erledigt && neben.has(q.kennung)).length;
}

/** Gegner mit dieser Eigenschaft in gegner.json. */
function gegnerMit(v: Vorrat, passt: (g: Spieldaten["gegner"][number]) => boolean): Set<string> {
  return new Set(v.daten.gegner.filter(passt).map((g) => g.kennung));
}

/** Ein Sieg gegen einen Gegner der Landesmeisterschaft ohne eine einzige gespielte Karte? */
function turnierOhneKarten(v: Vorrat): boolean {
  const turnier = gegnerMit(v, (g) => g.rolle === TURNIER);
  return v.partien.some(
    (p) =>
      p.ausgang === "sieg" &&
      turnier.has(p.gegner) &&
      p.ergebnis !== null &&
      p.ergebnis.gespielteKarten.length === 0,
  );
}

/** Gesehene Blickpunkte (Variablen `blick_…_gesehen`). */
function blickpunkte(stand: Abenteuerstand): number {
  return Object.entries(stand.dialogvariablen).filter(([k, w]) => BLICKPUNKT.test(k) && w === true)
    .length;
}

/** Die Prüfung je Erfolg. */
const PRUEFUNGEN: Readonly<Record<Erfolgskennung, (v: Vorrat) => boolean>> = {
  akt1: (v) => v.stand.handlung.akt >= AKT.zwei,
  akt2: (v) => v.stand.handlung.akt >= AKT.drei,
  akt3: (v) => v.stand.handlung.akt >= AKT.vier,
  abspann: (v) => v.stand.dialogvariablen[ABSCHIED_GESEHEN] === true,
  neuesSpielPlus: (v) => durchlaufDes(v.stand) >= ZWEITER_DURCHLAUF,
  nebenquests10: (v) => nebenquests(v) >= ZAHL.nebenquestsWenig,
  nebenquests30: (v) => nebenquests(v) >= ZAHL.nebenquestsViel,
  alleQuests: (v) => v.ziel("aufgaben").voll,
  ersterSieg: (v) => siege(v) >= 1,
  siege25: (v) => siege(v) >= ZAHL.siegeWenig,
  siege100: (v) => siege(v) >= ZAHL.siegeViel,
  ersteNadel: (v) => v.ziel("nadeln").anzahl >= 1,
  alleNadeln: (v) => v.ziel("nadeln").voll,
  goldnadel: (v) => v.ziel("goldnadeln").anzahl >= 1,
  alleGoldnadeln: (v) => v.ziel("goldnadeln").voll,
  rivale: (v) => {
    const rivale = gegnerMit(v, (g) => g.name === RIVALE);
    return siege(v, (g) => rivale.has(g)) >= 1;
  },
  mattWenig: (v) => v.partien.some((p) => p.ergebnis !== null && mattMitWenigMaterial(p.ergebnis)),
  kurzerProzess: (v) => v.partien.some((p) => p.ergebnis !== null && kurzerProzess(p.ergebnis)),
  ohneKarten: turnierOhneKarten,
  varianten: (v) => v.ziel("varianten").voll,
  bots10: (v) => v.ziel("herausforderer").anzahl >= ZAHL.bots,
  alleBots: (v) => v.ziel("herausforderer").voll,
  mut200: (v) => groessterMut(v.partien) >= ZAHL.mut,
  mut400: (v) => groessterMut(v.partien) >= ZAHL.mutViel,
  hartnaeckig: (v) => hartnaeckigGesiegt(v.partien),
  wiedereinstieg: (v) => v.partien.some((p) => p.wiedereinstieg && p.ausgang === "sieg"),
  revanche: (v) => (v.stand.revanchen ?? []).some((r) => r.ausgang === "sieg"),
  funde50: (v) => v.ziel("funde").anzahl >= ZAHL.funde,
  alleFunde: (v) => v.ziel("funde").voll,
  finch: (v) => v.ziel("finch").voll,
  karten10: (v) => v.kartenGesehen.size >= ZAHL.karten,
  alleKarten: (v) => v.daten.karten.every((k) => v.kartenGesehen.has(k.kennung)),
  muenzen500: (v) => v.stand.muenzen >= ZAHL.muenzen,
  galerie30: (v) => v.getroffen >= ZAHL.galerie,
  galerie50: (v) => v.getroffen >= ZAHL.galerieViel,
  orte10: (v) => v.ziel("orte").anzahl >= ZAHL.orte,
  alleOrte: (v) => v.ziel("orte").voll,
  blick10: (v) => blickpunkte(v.stand) >= ZAHL.blick,
  blick50: (v) => blickpunkte(v.stand) >= ZAHL.blickViel,
};

/** Die Lage mit allem, was mehrere Prüfungen brauchen. */
function vorrat(lage: Erfolgslage): Vorrat {
  const ziele = sammelziele(lage.stand, lage.daten);
  const leer = { anzahl: 0, voll: false };
  const getroffen = gegnergalerie(lage.stand, lage.daten).filter(
    (e) => e.bereich === "geschichte" && e.getroffen,
  ).length;
  return {
    ...lage,
    partien: allePartien(lage.stand),
    ziel: (name) => ziele.find((z) => z.kennung === name) ?? leer,
    getroffen,
  };
}

/**
 * Alle Erfolge, die in dieser Lage erreicht sind, in der Reihenfolge der Liste.
 * Beispiel: Stand mit einem Sieg gegen Jo und Akt 2 → [„akt1“, „ersterSieg“, …].
 */
export function erreichteErfolge(lage: Erfolgslage): readonly Erfolgskennung[] {
  const v = vorrat(lage);
  return ERFOLGE.map((e) => e.kennung).filter((k) => PRUEFUNGEN[k](v));
}

/**
 * Die Kartensorten, die der Leser je besessen hat: die gemerkten und die des Stands.
 * Beispiel: gemerkt [„fingerzeig“], Stand mit „schutzengel“ → beide.
 */
export function kartenGesehenMit(
  gemerkt: readonly string[],
  stand: Pick<Abenteuerstand, "karten">,
): readonly string[] {
  return [...new Set([...gemerkt, ...stand.karten.map((k) => k.kennung)])];
}

/** Was ein Prüflauf am Erfolgsstand ändert. */
export interface Erfolgsfortschritt {
  readonly stand: Erfolgsstand;
  /** Neu erreichte Erfolge in der Reihenfolge der Liste. */
  readonly neue: readonly Erfolgskennung[];
}

/**
 * Ein Prüflauf: gesehene Karten ergänzen, neu erreichte Erfolge mit Zeitpunkt anhängen. Null, wenn
 * sich nichts ändert (dann schreibt der Speicher nichts). Erreichte Erfolge gehen nie verloren,
 * auch wenn der Stand sie nicht mehr zeigt (älterer Spielstand geladen).
 * Beispiel: leerer Erfolgsstand, Stand mit erstem Sieg → neue [„ersterSieg“].
 */
export function erfolgsfortschritt(
  bisher: Erfolgsstand,
  stand: Abenteuerstand,
  daten: Spieldaten,
  jetzt: Date,
): Erfolgsfortschritt | null {
  const kartenGesehen = kartenGesehenMit(bisher.kartenGesehen, stand);
  const schon = new Set(bisher.erreicht.map((e) => e.kennung));
  const neue = erreichteErfolge({ stand, daten, kartenGesehen: new Set(kartenGesehen) }).filter(
    (k) => !schon.has(k),
  );
  if (neue.length === 0 && kartenGesehen.length === bisher.kartenGesehen.length) return null;
  const erreicht = jetzt.toISOString();
  return {
    neue,
    stand: {
      erreicht: [...bisher.erreicht, ...neue.map((kennung) => ({ kennung, erreicht }))],
      kartenGesehen,
    },
  };
}
