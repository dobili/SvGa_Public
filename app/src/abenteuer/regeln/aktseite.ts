/**
 * Seite am Ende eines Akts (Hauptchat, 25.12.2026, „sichtbarer Fortschritt“): „Akt N geschafft“ mit
 * bis zu fünf Zahlen und der Reiseroute. Alles kommt aus dem vorhandenen Spielstand; neu ist nur
 * `aktseiten`, die Liste der schon gezeigten Seiten, damit eine Seite ein Neuladen übersteht.
 *
 * Ein Akt reicht von der Seite des vorigen bis zu seinem Schlussgespräch. Zeitpunkte ordnen Funde und Nebenaufgaben zu;
 * Orte, Clubnadeln und Aufgaben tragen keinen, für sie merkt jede Seite den Zwischenstand. Die Spielzeit
 * gibt es nur als Summe.
 * Rolle im Gesamtbild: reine Regel für oberwelt/useSchlussseiten.tsx und oberwelt/Aktseite.tsx.
 * Abhängigkeiten: regeln/rueckblick.ts, schnittstelle/spielstand.ts.
 */
import type { Ortdaten, Spieldaten } from "../daten/laden";
import type { GezeigteAktseite } from "../schnittstelle/aktseiten";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { allePartien } from "./erfolgspartien";
import { AKTQUESTS } from "./rueckblick";
import { staerkeschaetzung, zuwachsSeit } from "./staerkeverlauf";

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
  /** Geschätzte Spielstärke mit Zuwachs im Akt und Textschlüssel eines etwa gleich starken Gegners. */
  readonly staerke: {
    readonly jetzt: number;
    readonly zuwachs: number;
    readonly wie: string | null;
  } | null;
  readonly spielzeitSekunden: number;
  readonly route: readonly Aktstation[];
}

/**
 * Die Szene, mit der das Schlussgespräch jedes Akts endet (Wirkung „szene“ in quests.json). Warum nicht
 * die erledigte Hauptquest: Die von Akt 3 läuft nach dem Bahnhof noch bis zum Highway weiter.
 */
export const SCHLUSSSZENEN = ["akt1.ende", "akt2.einladung", "akt3.ende", "akt4.abschied"] as const;

type Questdaten = Pick<Spieldaten, "quests">;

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

/** Der Abspann als fünfte Seite nach den vier Akten: So übersteht auch er ein Neuladen (N50). */
export const ABSPANNSEITE = SCHLUSSSZENEN.length + 1;

/** Die abgeschlossenen Akte. Beispiel: Schlussgespräche von Akt 1 und 2 geführt → [1, 2]. */
export function fertigeAkte(
  stand: Pick<Abenteuerstand, "quests">,
  daten: Questdaten,
): readonly number[] {
  return SCHLUSSSZENEN.map((_, i) => i + 1).filter((akt) => vorbei(stand, daten, akt));
}

/**
 * Die Seite, die noch zu zeigen ist: ein Akt oder ABSPANNSEITE; null: keine.
 * Seit dem 1.1.2027 (Punkt 22 des Autors) hat Akt 4 keine eigene Seite: Nach dem Abschied geht die
 * Geschichte in Bildern weiter, und erst nach dem Epilog kommen Glückwunsch, Zahlen und Abspann.
 * Beispiel: gezeigt Akt 1, abgeschlossen 1 und 2 → 2; alle Akte fertig und Epilog gesehen → ABSPANNSEITE.
 * Sonderfall: ältere Stände ohne `aktseiten` → null (mitAltenAktseiten übernimmt sie still).
 */
export function offeneAktseite(
  stand: Pick<Abenteuerstand, "quests" | "aktseiten" | "dialogvariablen">,
  daten: Questdaten,
): number | null {
  const gezeigt = stand.aktseiten;
  if (!gezeigt) return null;
  const akte = fertigeAkte(stand, daten).filter((akt) => akt < ABSPANNSEITE - 1);
  const seiten = stand.dialogvariablen.epilogGesehen === true ? [...akte, ABSPANNSEITE] : akte;
  return seiten.find((a) => !gezeigt.some((s) => s.akt === a)) ?? null;
}

/**
 * Ein Stand ohne Liste (neu oder älter): Alle fertigen Akte gelten als gezeigt, nie rückwirkend. Als
 * Zeitpunkt zählt das Ende der letzten Hauptquest des Akts, sonst jetzt. Der Abspann gilt erst nach
 * dem Epilog als gesehen: Wer zwischen Abschied und Abspann neu lud, verlor ihn früher.
 * Beispiel: alter Stand mitten in Akt 3 → Akt 1 und 2 gezeigt; die nächste Seite kommt nach Akt 3.
 */
export function mitAltenAktseiten(
  stand: Abenteuerstand,
  daten: Questdaten,
  jetzt: Date,
): Abenteuerstand {
  if (stand.aktseiten) return stand;
  const aktseiten: GezeigteAktseite[] = fertigeAkte(stand, daten).map((akt) => {
    const letzte = stand.quests.find((q) => q.kennung === AKTQUESTS[akt - 1]?.at(-1));
    return { akt, gezeigt: letzte?.erledigtAm ?? jetzt.toISOString() };
  });
  if (stand.dialogvariablen.epilogGesehen === true)
    aktseiten.push({ akt: ABSPANNSEITE, gezeigt: jetzt.toISOString() });
  return { ...stand, aktseiten };
}

/** Was bis jetzt zusammenkam; je Akt zählt der Unterschied zur vorigen Seite. */
type Zwischenstand = Required<Pick<GezeigteAktseite, "orte" | "nadeln" | "aufgaben">>;

/** Nadeln und Aufgaben an den genannten Orten; `orte` ist ihre Zahl. */
function zaehle(stand: Abenteuerstand, orte: readonly string[]): Zwischenstand {
  return {
    orte: orte.length,
    nadeln: stand.clubs.filter((c) => c.nadel !== null && orte.includes(c.kennung)).length,
    aufgaben: stand.runden
      .filter((r) => orte.includes(ortVon(r.kennung)))
      .reduce((summe, r) => summe + r.punkte, 0),
  };
}

/**
 * Merkt die Seite als gezeigt, mit Zeitpunkt und Zwischenstand: Von da an zählt der nächste Akt.
 * Beispiel: Akt 1 gezeigt, jetzt 2 → beide.
 */
export function mitGezeigterAktseite(
  stand: Abenteuerstand,
  akt: number,
  jetzt: Date,
): Abenteuerstand {
  const gezeigt = stand.aktseiten ?? [];
  if (gezeigt.some((s) => s.akt === akt)) return stand;
  const seite = { akt, gezeigt: jetzt.toISOString(), ...zaehle(stand, stand.besuchteOrte) };
  return { ...stand, aktseiten: [...gezeigt, seite] };
}

/** Ort einer Kennung. Beispiel: „cedarCreek.reiheDex“ → „cedarCreek“. */
function ortVon(kennung: string): string {
  return kennung.split(".")[0] ?? "";
}

/**
 * Der Zwischenstand zu Beginn des Akts: von der vorigen Seite gemerkt; bei übernommenen Ständen
 * geschätzt aus den Orten bis zum Ziel des vorigen Akts.
 * Beispiel: Akt 1 → alles 0; Akt 2 nach gemerkter Seite 1 → deren Zahlen.
 */
function zuBeginn(stand: Abenteuerstand, akt: number): Zwischenstand {
  const vorige = AKTQUESTS[akt - 2]?.at(-1);
  if (!vorige) return zaehle(stand, []);
  const seite = stand.aktseiten?.find((s) => s.akt === akt - 1);
  if (seite?.orte !== undefined && seite.nadeln !== undefined && seite.aufgaben !== undefined)
    return { orte: seite.orte, nadeln: seite.nadeln, aufgaben: seite.aufgaben };
  const ziel = stand.besuchteOrte.indexOf(ortVon(vorige));
  return zaehle(stand, stand.besuchteOrte.slice(0, ziel + 1));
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
  daten: Pick<Spieldaten, "orte" | "quests" | "gegner">,
  akt: number,
): Aktbilanz {
  // Die Seite steht genau am Ende des Akts: Alles seit der vorigen gehört dazu.
  // Akt 1 beginnt mit dem Stand: Ins Neue Spiel+ mitgenommene Funde sind keine neuen.
  const von = stand.aktseiten?.find((s) => s.akt === akt - 1)?.gezeigt ?? stand.begonnen;
  const imAkt = (zeit: string | null): boolean => zeit !== null && zeit >= von;
  const beginn = zuBeginn(stand, akt);
  const jetzt = zaehle(stand, stand.besuchteOrte);
  // Die Route beginnt am Ziel des vorigen Akts.
  const vorige = AKTQUESTS[akt - 2]?.at(-1);
  const besucht = [...(vorige ? [ortVon(vorige)] : []), ...stand.besuchteOrte.slice(beginn.orte)];
  const neben = new Set(daten.quests.filter((q) => !q.haupt).map((q) => q.kennung));
  const angenommen = stand.quests.filter((q) => neben.has(q.kennung));
  const erledigt = angenommen.filter((q) => q.erledigt && imAkt(q.erledigtAm)).length;
  const offen = angenommen.filter((q) => !q.erledigt).length;
  const zahlen: Aktzahl[] = [
    { name: "nadeln", wert: jetzt.nadeln - beginn.nadeln },
    { name: "aufgaben", wert: jetzt.aufgaben - beginn.aufgaben },
    { name: "nebenaufgaben", wert: erledigt, von: erledigt + offen },
    { name: "funde", wert: stand.funde.filter((f) => imAkt(f.gefunden)).length },
  ];
  const schaetzung = staerkeschaetzung(stand);
  return {
    akt,
    zahlen: zahlen.filter((z) => z.wert > 0),
    staerke: schaetzung && {
      jetzt: schaetzung.jetzt,
      zuwachs: zuwachsSeit(stand, von),
      wie: daten.gegner.find((g) => g.kennung === schaetzung.wie)?.name ?? null,
    },
    spielzeitSekunden: stand.spielzeitSekunden,
    route: route(besucht, daten.orte),
  };
}

/** Zahlen für „Geschafft!“ über das ganze Spiel. */
export interface Gesamtbilanz {
  readonly nadeln: number;
  readonly partien: number;
  readonly aufgaben: number;
  readonly funde: number;
  readonly staerke: number | null;
  readonly spielzeitSekunden: number;
}

/**
 * Was im ganzen Spiel zusammenkam (Glückwunsch vor dem Abspann).
 * Beispiel: 8 Nadeln, 120 Partien, 260 Aufgaben, 30 Funde, Stärke 1450, 31 Stunden.
 */
export function gesamtbilanz(stand: Abenteuerstand): Gesamtbilanz {
  const { nadeln, aufgaben } = zaehle(stand, stand.besuchteOrte);
  return {
    nadeln,
    aufgaben,
    partien: allePartien(stand).length,
    funde: stand.funde.length,
    staerke: staerkeschaetzung(stand)?.jetzt ?? null,
    spielzeitSekunden: stand.spielzeitSekunden,
  };
}
