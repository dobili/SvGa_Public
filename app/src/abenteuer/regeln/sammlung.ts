/**
 * Sammelziele im Tagebuch (Erweiterung K, vom Autor freigegeben, 5.12.2026): Was es im Spiel zu
 * sammeln gibt und wie weit der Leser ist, etwa „Fundstücke 37 von 118“ oder „Clubnadeln 8 von 8“.
 *
 * Warum: Der Leser soll sehen, was noch fehlt; das ist ein Grund, nach dem Abspann weiterzuspielen.
 * Alles ist aus dem vorhandenen Spielstand abgeleitet, kein neues Speicherfeld: Ältere Stände
 * zeigen sofort ihren Fortschritt, und der Spielstand bleibt, wie er ist.
 * Was nicht ableitbar ist, fehlt bewusst: Gegner des Tages (der Stand merkt nur den letzten Sieg,
 * und das Protokoll unterscheidet die Tagespartie nicht von der Partie der Geschichte) und Ambroses
 * Blickpunkte (nach seinem Abschied nicht mehr zu erreichen, also keine Sammlung zum Vervollständigen).
 * Rolle im Gesamtbild: reine Regeln für oberwelt/SammlungSeite.tsx; die Fundstücke nach Ort mit
 * Spoiler-Schutz stehen in regeln/sammlungfunde.ts.
 * Abhängigkeiten: daten/laden.ts (Typen), regeln/finchjagd.ts, regeln/herausforderer.ts,
 * regeln/dialogvariablen.ts, schnittstelle/spielstand.ts.
 */
import type { Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { ausgangvariable } from "./dialogvariablen";
import { FINCH_FIGUREN, finchKarteSichtbar } from "./finchjagd";
import { alleHerausforderer, herausforderungen } from "./herausforderer";

/** Die Sammelziele in der Reihenfolge der Seite. */
export const SAMMELZIELE = [
  "funde",
  "finch",
  "seiten",
  "spuren",
  "kreide",
  "nadeln",
  "goldnadeln",
  "strassengegner",
  "herausforderer",
  "varianten",
  "karten",
  "raetsel",
  "orte",
  "aufgaben",
] as const;

export type Sammelzielname = (typeof SAMMELZIELE)[number];

/** Eine Zeile der Sammlung. */
export interface Sammelziel {
  readonly kennung: Sammelzielname;
  /** Spieltextschlüssel des Namens (eigener Text oder Titel der Quest einer Fundreihe). */
  readonly titel: string;
  readonly anzahl: number;
  readonly gesamt: number;
  /** Alles gesammelt (dann der Glanzpunkt). */
  readonly voll: boolean;
  /**
   * Steht die Zeile auf der Seite? Fundreihen erst, wenn ihre Suche begonnen hat (sonst verriete
   * die Zeile, dass es sie gibt); Herausforderer und Varianten ab dem ersten Kontakt.
   */
  readonly sichtbar: boolean;
  /** Gesammeltes, das die Seite mit Namen zeigen darf (Spieltextschlüssel), etwa gespielte Varianten. */
  readonly namen: readonly string[];
}

/**
 * Fundreihen innerhalb der Funde, je mit der Quest, die sie ausruft (quests.json): Finchs 16
 * Buchsbaumfiguren, 13 lose Buchseiten, 6 Spuren von Perfect Move, 5 Kreidespringer.
 */
export const FUNDREIHEN: readonly {
  readonly kennung: Extract<Sammelzielname, "finch" | "seiten" | "spuren" | "kreide">;
  readonly quest: string;
  readonly gehoertDazu: (fund: string) => boolean;
}[] = [
  {
    kennung: "finch",
    quest: "wegGhostCapital.finchJagd",
    gehoertDazu: (fund) => FINCH_FIGUREN.some((f) => f.fund === fund),
  },
  {
    kennung: "seiten",
    quest: "capitalArena.verloreneSeiten",
    gehoertDazu: (fund) => /^seite\d{2}$/.test(fund),
  },
  {
    kennung: "spuren",
    quest: "capitalArena.spurenPerfectMove",
    gehoertDazu: (fund) => /^spurPM\d+$/.test(fund),
  },
  {
    kennung: "kreide",
    quest: "capitalArena.kreidespringer",
    gehoertDazu: (fund) => /^kreide\d+$/.test(fund),
  },
];

/** Ausgänge, die als „gespielt“ zählen (abgebrochene Partien nicht). */
const GESPIELT: ReadonlySet<unknown> = new Set(["sieg", "remis", "niederlage"]);

/** Eine Zeile aus Kennungen: gesammelt ist, was in `gesamt` steht und in `vorhanden` vorkommt. */
function zeile(
  kennung: Sammelzielname,
  gesamt: readonly string[],
  vorhanden: ReadonlySet<string>,
  extra: {
    readonly sichtbar?: boolean;
    readonly titel?: string;
    readonly namen?: readonly string[];
  } = {},
): Sammelziel {
  const anzahl = new Set(gesamt.filter((k) => vorhanden.has(k))).size;
  const alle = new Set(gesamt).size;
  return {
    kennung,
    titel: extra.titel ?? `tagebuch.sammlung.ziel.${kennung}`,
    anzahl,
    gesamt: alle,
    voll: alle > 0 && anzahl === alle,
    sichtbar: extra.sichtbar ?? true,
    namen: extra.namen ?? [],
  };
}

/** Kennungen der gefundenen Funde (Doppelte im Stand zählen einmal). */
function gefundeneFunde(stand: Abenteuerstand): ReadonlySet<string> {
  return new Set(stand.funde.map((f) => f.kennung));
}

/** Die Fundreihen: sichtbar ab dem ersten Stück, mit begonnener Quest oder (Finch) mit Odettes Karte. */
function fundreihen(stand: Abenteuerstand, daten: Spieldaten): Sammelziel[] {
  const gefunden = gefundeneFunde(stand);
  return FUNDREIHEN.map((reihe) => {
    const glieder = daten.funde.map((f) => f.kennung).filter(reihe.gehoertDazu);
    const begonnen =
      glieder.some((k) => gefunden.has(k)) ||
      stand.quests.some((q) => q.kennung === reihe.quest) ||
      (reihe.kennung === "finch" && finchKarteSichtbar(stand.funde, stand.dialogvariablen));
    const quest = daten.quests.find((q) => q.kennung === reihe.quest);
    return zeile(reihe.kennung, glieder, gefunden, { sichtbar: begonnen, titel: quest?.titel });
  });
}

/** Clubnadeln (irgendeine Stufe) und Goldnadeln je Club aus orte.json. */
function nadeln(stand: Abenteuerstand, daten: Spieldaten): Sammelziel[] {
  const clubs = daten.orte.filter((o) => o.club).map((o) => o.kennung);
  const mitNadel = new Set(stand.clubs.filter((c) => c.nadel).map((c) => c.kennung));
  const mitGold = new Set(stand.clubs.filter((c) => c.nadel === "gold").map((c) => c.kennung));
  return [
    zeile("nadeln", clubs, mitNadel),
    zeile("goldnadeln", clubs, mitGold, { sichtbar: mitNadel.size > 0 }),
  ];
}

/** Straßengegner (gegner.json, Rolle „strasse“), die der Leser mindestens einmal besiegt hat. */
function strassengegner(stand: Abenteuerstand, daten: Spieldaten): Sammelziel {
  const alle = daten.gegner.filter((g) => g.rolle === "strasse").map((g) => g.kennung);
  const besiegt = new Set(
    stand.protokoll.filter((e) => e.ergebnis.ausgang === "sieg").map((e) => e.gegner),
  );
  return zeile("strassengegner", alle, besiegt);
}

/** Herausforderer (Bots der App, Dokument 33): besiegt, sichtbar ab dem ersten getroffenen. */
function herausforderer(stand: Abenteuerstand): Sammelziel {
  const getroffen = herausforderungen(stand.dialogvariablen);
  const siege = getroffen.filter((h) => h.siege > 0).length;
  const gesamt = alleHerausforderer();
  return {
    kennung: "herausforderer",
    titel: "tagebuch.sammlung.ziel.herausforderer",
    anzahl: siege,
    gesamt,
    voll: gesamt > 0 && siege === gesamt,
    sichtbar: getroffen.length > 0,
    namen: [],
  };
}

/**
 * Schachvarianten (Feld `variante` der Begegnungen): gespielt, wenn eine ihrer Begegnungen einen
 * Ausgang hat. Die Namen der gespielten stehen dabei (variante.<kennung>.name).
 * Beispiel: `ausgangCrossroadsAtomschach` = „niederlage“ → Atomschach gespielt.
 */
function varianten(stand: Abenteuerstand, daten: Spieldaten): Sammelziel {
  const alle = [...new Set(daten.begegnungen.flatMap((b) => (b.variante ? [b.variante] : [])))];
  const gespielt = new Set(
    daten.begegnungen
      .filter((b) => b.variante && GESPIELT.has(stand.dialogvariablen[ausgangvariable(b.kennung)]))
      .map((b) => b.variante ?? ""),
  );
  const namen = alle.filter((v) => gespielt.has(v)).map((v) => `variante.${v}.name`);
  return zeile("varianten", alle, gespielt, { sichtbar: gespielt.size > 0, namen });
}

/** Die übrigen Zeilen: dauerhafte Karten, Rätselrunden, Orte (ohne Erinnerungen), Aufgaben. */
function bestand(stand: Abenteuerstand, daten: Spieldaten): Sammelziel[] {
  const dauerhaft = daten.karten.filter((k) => k.art === "dauerhaft").map((k) => k.kennung);
  const runden = new Set(stand.runden.filter((r) => r.bestanden).map((r) => r.kennung));
  const orte = daten.orte.filter((o) => o.art !== "erinnerung").map((o) => o.kennung);
  const quests = new Set(stand.quests.filter((q) => q.erledigt).map((q) => q.kennung));
  return [
    zeile("karten", dauerhaft, new Set(stand.karten.map((k) => k.kennung))),
    zeile(
      "raetsel",
      // Proben (`einmal`, Ambrose auf dem Dachboden) gibt es nur einmal: kein Sammelziel.
      daten.runden.filter((r) => !r.einmal).map((r) => r.kennung),
      runden,
    ),
    zeile("orte", orte, new Set(stand.besuchteOrte)),
    zeile(
      "aufgaben",
      daten.quests.map((q) => q.kennung),
      quests,
    ),
  ];
}

/**
 * Alle Sammelziele in der Reihenfolge von SAMMELZIELE, auch die unsichtbaren (die Seite filtert).
 * Beispiel: neuer Stand → „funde“ 0 von 118, sichtbar; „finch“ 0 von 16, unsichtbar.
 */
export function sammelziele(stand: Abenteuerstand, daten: Spieldaten): readonly Sammelziel[] {
  const zeilen = [
    zeile(
      "funde",
      daten.funde.map((f) => f.kennung),
      gefundeneFunde(stand),
    ),
    ...fundreihen(stand, daten),
    ...nadeln(stand, daten),
    strassengegner(stand, daten),
    herausforderer(stand),
    varianten(stand, daten),
    ...bestand(stand, daten),
  ];
  return SAMMELZIELE.flatMap((name) => zeilen.filter((z) => z.kennung === name));
}
