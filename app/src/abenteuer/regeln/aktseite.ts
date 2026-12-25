/**
 * Seite am Ende eines Akts (Hauptchat, 25.12.2026, „sichtbarer Fortschritt“): „Akt N geschafft“ mit
 * bis zu fünf Zahlen und der Reiseroute. Alles kommt aus dem vorhandenen Spielstand; neu ist nur
 * `aktseiten`, die Liste der schon gezeigten Seiten, damit eine Seite ein Neuladen übersteht.
 *
 * Ein Akt reicht von der Seite des vorigen bis zu seinem Schlussgespräch. Zeitpunkte ordnen Funde und Nebenaufgaben zu, Orte die
 * Clubnadeln und Aufgaben (Runden tragen keinen Zeitpunkt). Die Spielzeit gibt es nur als Summe.
 * Rolle im Gesamtbild: reine Regel für oberwelt/useSchlussseiten.tsx und oberwelt/Aktseite.tsx.
 * Abhängigkeiten: regeln/rueckblick.ts, schnittstelle/spielstand.ts.
 */
import type { Ortdaten, Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { AKTQUESTS } from "./rueckblick";

/** Eine Zahl der Seite; `von` nur bei „X von Y“. */
export interface Aktzahl {
  readonly name: "nadeln" | "aufgaben" | "nebenaufgaben" | "funde";
  readonly wert: number;
  readonly von?: number;
}

/** Eine Stadt der Route (Textschlüssel des Namens) und wie viele Wege danach kamen. */
export interface Aktstation {
  readonly kennung: string;
  readonly name: string;
  readonly wege: number;
}

/** Was die Seite zeigt. */
export interface Aktbilanz {
  readonly akt: number;
  readonly zahlen: readonly Aktzahl[];
  readonly spielzeitSekunden: number;
  readonly route: readonly Aktstation[];
}

/**
 * Die Szene, mit der das Schlussgespräch jedes Akts endet (Wirkung „szene“ in quests.json). Warum nicht
 * die erledigte Hauptquest: Die von Akt 3 läuft nach dem Bahnhof noch bis zum Highway weiter.
 */
export const SCHLUSSSZENEN = ["akt1.ende", "akt2.einladung", "akt3.ende", "akt4.abschied"] as const;

type Questdaten = Pick<Spieldaten, "quests">;
/** Eine gezeigte Seite: Akt und Zeitpunkt (ISO); von da an zählt der nächste Akt. */
export type GezeigteAktseite = NonNullable<Abenteuerstand["aktseiten"]>[number];

/** Ist der Questschritt mit der Schlussszene des Akts vorbei? */
function vorbei(stand: Pick<Abenteuerstand, "quests">, daten: Questdaten, akt: number): boolean {
  const szene = SCHLUSSSZENEN[akt - 1];
  return daten.quests.some((q) => {
    const nummer = q.schritte.findIndex((s) =>
      s.wirkungen?.some((w) => w.art === "szene" && w.szene === szene),
    );
    const eigene = stand.quests.find((x) => x.kennung === q.kennung);
    return nummer >= 0 && eigene !== undefined && (eigene.erledigt || eigene.schritt > nummer);
  });
}

/** Die abgeschlossenen Akte. Beispiel: Schlussgespräche von Akt 1 und 2 geführt → [1, 2]. */
export function fertigeAkte(
  stand: Pick<Abenteuerstand, "quests">,
  daten: Questdaten,
): readonly number[] {
  return SCHLUSSSZENEN.map((_, i) => i + 1).filter((akt) => vorbei(stand, daten, akt));
}

/**
 * Der Akt, dessen Seite noch zu zeigen ist; null: keiner.
 * Beispiel: gezeigt Akt 1, abgeschlossen 1 und 2 → 2.
 * Sonderfall: ältere Stände ohne `aktseiten` → null (mitAltenAktseiten übernimmt sie still).
 */
export function offeneAktseite(
  stand: Pick<Abenteuerstand, "quests" | "aktseiten">,
  daten: Questdaten,
): number | null {
  const gezeigt = stand.aktseiten;
  if (!gezeigt) return null;
  return fertigeAkte(stand, daten).find((a) => !gezeigt.some((s) => s.akt === a)) ?? null;
}

/**
 * Ein Stand ohne Liste (neu oder älter): Alle fertigen Akte gelten als gezeigt, nie rückwirkend. Als
 * Zeitpunkt zählt das Ende der letzten Hauptquest des Akts, sonst jetzt.
 * Beispiel: alter Stand mitten in Akt 3 → Akt 1 und 2 gezeigt; die nächste Seite kommt nach Akt 3.
 */
export function mitAltenAktseiten(
  stand: Abenteuerstand,
  daten: Questdaten,
  jetzt: Date,
): Abenteuerstand {
  if (stand.aktseiten) return stand;
  const aktseiten = fertigeAkte(stand, daten).map((akt) => {
    const letzte = stand.quests.find((q) => q.kennung === AKTQUESTS[akt - 1]?.at(-1));
    return { akt, gezeigt: letzte?.erledigtAm ?? jetzt.toISOString() };
  });
  return { ...stand, aktseiten };
}

/** Merkt die Seite des Akts als gezeigt. Beispiel: Akt 1 gezeigt, jetzt 2 → beide. */
export function mitGezeigterAktseite(
  stand: Abenteuerstand,
  akt: number,
  jetzt: Date,
): Abenteuerstand {
  const gezeigt = stand.aktseiten ?? [];
  if (gezeigt.some((s) => s.akt === akt)) return stand;
  return { ...stand, aktseiten: [...gezeigt, { akt, gezeigt: jetzt.toISOString() }] };
}

/** Ort einer Kennung. Beispiel: „cedarCreek.reiheDex“ → „cedarCreek“. */
function ortVon(kennung: string): string {
  return kennung.split(".")[0] ?? "";
}

/**
 * Die Orte des Akts in der Reihenfolge des ersten Besuchs, vom Ziel des vorigen Akts an.
 * Beispiel: Akt 2 → [cedarCreek, wegCedarRiverton, riverton, …].
 */
function orteDesAkts(stand: Abenteuerstand, akt: number): readonly string[] {
  const vorige = AKTQUESTS[akt - 2]?.at(-1);
  const beginn = vorige ? stand.besuchteOrte.indexOf(ortVon(vorige)) : 0;
  return stand.besuchteOrte.slice(Math.max(0, beginn));
}

/** Städte mit Namen und die Zahl der Wege dazwischen; Erinnerungen sind keine Reise. */
function route(besucht: readonly string[], orte: readonly Ortdaten[]): readonly Aktstation[] {
  const stationen: Aktstation[] = [];
  for (const kennung of besucht) {
    const ort = orte.find((o) => o.kennung === kennung);
    if (!ort || ort.art === "erinnerung") continue;
    if (ort.art !== "weg") stationen.push({ kennung, name: ort.name, wege: 0 });
    else {
      const letzte = stationen.pop();
      if (letzte) stationen.push({ ...letzte, wege: letzte.wege + 1 });
    }
  }
  return stationen;
}

/**
 * Die Bilanz des Akts, der gerade zu Ende ging. Zahlen mit 0 fehlen.
 * Beispiel: Akt 1 → Nadeln 2, Aufgaben 31, Nebenaufgaben 6 von 7, Funde 4; Route Maple Falls,
 * Cedar Creek (zwei Wege dazwischen).
 * Nebenaufgaben „von“ zählt nur angenommene: Nie begonnene kennt der Spieler nicht.
 */
export function aktbilanz(
  stand: Abenteuerstand,
  daten: Pick<Spieldaten, "orte" | "quests">,
  akt: number,
): Aktbilanz {
  // Die Seite steht genau am Ende des Akts: Alles seit der vorigen gehört dazu.
  const von = stand.aktseiten?.find((s) => s.akt === akt - 1)?.gezeigt ?? "";
  const imAkt = (zeit: string | null): boolean => zeit !== null && zeit > von;
  const besucht = orteDesAkts(stand, akt);
  // Das Ziel des vorigen Akts steht am Anfang der Route, seine Erfolge zählten schon dort.
  const orte = new Set(akt > 1 ? besucht.slice(1) : besucht);
  const neben = new Set(daten.quests.filter((q) => !q.haupt).map((q) => q.kennung));
  const angenommen = stand.quests.filter((q) => neben.has(q.kennung));
  const erledigt = angenommen.filter((q) => q.erledigt && imAkt(q.erledigtAm)).length;
  const offen = angenommen.filter((q) => !q.erledigt).length;
  const zahlen: Aktzahl[] = [
    {
      name: "nadeln",
      wert: stand.clubs.filter((c) => c.nadel !== null && orte.has(c.kennung)).length,
    },
    {
      name: "aufgaben",
      wert: stand.runden
        .filter((r) => orte.has(ortVon(r.kennung)))
        .reduce((summe, r) => summe + r.punkte, 0),
    },
    { name: "nebenaufgaben", wert: erledigt, von: erledigt + offen },
    { name: "funde", wert: stand.funde.filter((f) => imAkt(f.gefunden)).length },
  ];
  return {
    akt,
    zahlen: zahlen.filter((z) => z.wert > 0),
    spielzeitSekunden: stand.spielzeitSekunden,
    route: route(besucht, daten.orte),
  };
}
