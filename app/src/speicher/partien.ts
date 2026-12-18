/**
 * Partien gegen die Engine im Speicher: laufende Partie, beendete Partien, Vorlieben.
 *
 * Rolle im Gesamtbild: Teil der Nutzerdaten ab Format 2 (Konzept 4.7 „Partien“). Die laufende
 * Partie übersteht ein Neuladen und das Schließen der App; beendete Partien bleiben mit ihrer
 * Auswertung (Wert je Stellung) für den Rückblick und den PGN-Export, höchstens MAX_PARTIEN.
 * Die Vorlieben merken sich die letzte Wahl im Spielen-Bildschirm. Das Lesen gespeicherter
 * Partien steht in speicher/partienLesen.ts.
 * Hier liegt auch der Wertungsverlauf des Lesers (spiel/wertung.ts): Er wächst mit
 * jeder fertig ausgewerteten gewerteten Partie und überlebt das Wegfallen alter Partien.
 * Abhängigkeiten: spiel/partie.ts, spiel/uhr.ts, spiel/wertung.ts, engine/fehlerart.ts,
 * engine/stufen.ts, speicher/partieeintrag.ts (Typ Partieeintrag, hier weitergereicht).
 */
import type { Reglerstufen } from "../engine/eigenstufen";
import type { Stilmix, Stilname } from "../engine/stile";
import { type BlinderFleck } from "../engine/blindeFlecken";
import { FEHLERARTEN, type Fehlerart } from "../engine/fehlerart";
import type { EigenerGegner } from "../engine/gegner";
import type { Stufennummer } from "../engine/stufen";
import type { Phase } from "../schach/phase";
import type { Buchkuerzelstand } from "../spiel/buchkuerzel";
import type { Gegnerart, Partie, Spielhilfen } from "../spiel/partie";
import type { Uhreinstellung } from "../spiel/uhr";
import { mitZeitklasse } from "../spiel/genutztezeit";
import { mitGewerteterPartie, type Wertungspunkt } from "../spiel/wertung";
import { KEINE_BESIEGTEN, mitBesiegtem, type Besiegte } from "./besiegt";
import { KEINE_ERSTEN_SIEGE, mitErstemSieg, type ErsteSiege } from "./ersterSieg";
import { gekuerzt, type Partieeintrag } from "./partieeintrag";
import { holeZurueck, ohneZweiteApppartie } from "./zurueckstellen";
export type { Partieeintrag } from "./partieeintrag";

/** So viele beendete Partien bleiben gespeichert; ältere fallen weg. */
export const MAX_PARTIEN = 50;

/** Letzte Wahl im Spielen-Bildschirm. */
export interface Spielvorlieben {
  /** Gegner, vorgefertigter Gegner, Spielhilfen und Wertung. */
  readonly gegner: Gegnerart;
  readonly bot: string | null;
  readonly hilfen: Spielhilfen;
  readonly gewertet: boolean;
  /** Stufe im Mittelspiel. */
  readonly stufe: Stufennummer;
  /** Stufe je Phase; `mittelspiel` ist gleich `stufe`. */
  readonly stufenJePhase: Readonly<Record<Phase, Stufennummer>>;
  readonly uhr: Uhreinstellung | null;
  readonly ruecknahmeErlaubt: boolean;
  /** Ruhige Ansicht: nur Brett, Zugnavigation und gespielte Züge (Wunsch des Autors). */
  readonly ruhigeAnsicht: boolean;
  /**
   * Abhakliste der Fehlerarten (Rest aus S7): welche absichtlichen Fehler die
   * Engine-Stufen 1 bis 4 und die vorgefertigten Gegner machen dürfen; Vorgabe alle.
   */
  readonly erlaubteFehlerarten: readonly Fehlerart[];
  /**
   * Blinde Flecken der eigenen Stufe (Wunsch des Autors): Zugarten, die die Engine ohne
   * vorgefertigten Gegner oft nicht sieht; Vorgabe keine. Fehlt die Angabe in älteren Daten,
   * gilt die Vorgabe.
   */
  readonly blindeFlecken: readonly BlinderFleck[];
  /**
   * Zeitklasse der Wertung immer nach der eingestellten Uhr (Einstellung, Wunsch des Autors
   * 8.12.2026). Fehlt oder false: nach der genutzten Zeit festgelegt (spiel/genutztezeit.ts).
   */
  readonly zeitklasseNachUhr?: boolean;
  /**
   * Seit 0.2.126 (Wunsch des Autors: dieselben Einstellungen wie bei eigenen Bots): Stil, Stufen je
   * Fehlerart und Fleck auf den Quantilen der Menschen, Fehlerhäufigkeit und Höchstverlust der
   * eigenen Stufe. Fehlend: Universell, wie der Median, wie Menschen, unbegrenzt.
   */
  readonly stilname?: Stilname;
  /**
   * Stil-Mischung (Wunsch des Autors, engine/stile.ts): je Stil 50 bis 125 %, je Achse
   * höchstens einer. Vorhanden: gilt statt `stilname` (der dann der erste Stil ist).
   */
  readonly stilmix?: Stilmix;
  readonly reglerstufen?: Reglerstufen;
  readonly haeufigkeit?: number;
  readonly hoechstverlust?: Readonly<Partial<Record<Fehlerart, number>>>;
}

export interface Spielstand {
  readonly laufend: Partie | null;
  /**
   * Die Probepartie „von hier“ (Format 8, spiel/probepartie.ts), laufend oder beendet, bis der
   * Leser sie als Variante speichert oder verwirft. Sie steht nie in „laufend“ oder „partien“ und
   * zählt deshalb für nichts (Wunsch des Autors, 1.11.2026).
   */
  readonly probe: Partie | null;
  /**
   * Eine offene Partie der App, die eine Abenteuerpartie verdrängt hat (zurueckstellen.ts); kommt
   * zurück, sobald `laufend` frei ist. Fehlt in älteren Spielständen.
   */
  readonly zurueckgestellt?: Partie | null;
  /** Neueste zuerst. */
  readonly partien: readonly Partieeintrag[];
  readonly vorlieben: Spielvorlieben;
  /** Wertungsverlauf des Lesers, älteste zuerst. */
  readonly wertung: readonly Wertungspunkt[];
  /** Eigene Gegner des Lesers (speicher/gegner.ts). */
  readonly eigeneGegner: readonly EigenerGegner[];
  /** Je Zeitklasse die Bots, die der Leser in gewerteten Partien besiegt hat (R51, besiegt.ts). */
  readonly besiegt: Besiegte;
  /**
   * Je Bot das Datum des ersten gewerteten Siegs (Sammelalbum der Bots, 6.12.2026, ersterSieg.ts);
   * bleibt, auch wenn die Partie gelöscht wird oder aus der Liste fällt.
   */
  readonly ersterSieg: ErsteSiege;
}

/** Die Vorlieben ohne frühere Wahl: Engine auf Stufe 1, gewertet, ohne Uhr, alle Hilfen an. */
export const STANDARD_VORLIEBEN: Spielvorlieben = {
  gegner: "engine",
  bot: null,
  hilfen: { symbole: true, werkzeuge: true },
  gewertet: true,
  stufe: 1,
  stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
  uhr: null,
  ruecknahmeErlaubt: true,
  ruhigeAnsicht: false,
  erlaubteFehlerarten: FEHLERARTEN,
  blindeFlecken: [],
};

/** Der Spielstand vor der ersten Partie: nichts gespielt, keine Wertung, keine eigenen Gegner. */
export const LEERER_SPIELSTAND: Spielstand = {
  laufend: null,
  probe: null,
  partien: [],
  vorlieben: STANDARD_VORLIEBEN,
  wertung: [],
  eigeneGegner: [],
  besiegt: KEINE_BESIEGTEN,
  ersterSieg: KEINE_ERSTEN_SIEGE,
};

/** Die Partie mit dieser Kennung, laufend oder beendet; null, wenn es sie nicht (mehr) gibt. */
export function findePartie(stand: Spielstand, id: string): Partie | null {
  if (stand.laufend?.id === id) return stand.laufend;
  if (stand.probe?.id === id) return stand.probe;
  return stand.partien.find((e) => e.partie.id === id)?.partie ?? null;
}

/** Merkt die Probepartie (null: verworfen oder als Variante gespeichert). */
export function mitProbe(stand: Spielstand, partie: Partie | null): Spielstand {
  return { ...stand, probe: partie };
}

/** Merkt die laufende Partie (null: keine mehr). */
export function mitLaufender(stand: Spielstand, partie: Partie | null): Spielstand {
  // holeZurueck greift nur bei null: Wird die laufende Partie frei (Abbruch), kommt eine
  // zurückgestellte App-Partie zurück; mit einer Partie bleibt alles, wie es ist.
  return holeZurueck({ ...stand, laufend: partie });
}

/** Hat die Partie dieselben Züge wie die abgelegte? Dann gilt deren Auswertung weiter. */
function gleicheZuege(a: Partie, b: Partie): boolean {
  return a.zuege.length === b.zuege.length && a.zuege.every((z, i) => z.san === b.zuege[i]?.san);
}

/**
 * Legt eine beendete Partie ab: vorne in die Liste, die laufende Partie wird frei.
 *
 * Sonderfall: Liegt die Partie schon in der Liste (gleiche Kennung), wird sie ersetzt. Hat sie
 * dieselben Züge, bleibt ihre Auswertung (seit 26.11.2026: Die Spielhülle des Abenteuers schreibt
 * eine beendete Partie noch einmal, etwa mit dem Nachwort, nachdem der Nachlauf der Auswertung
 * schon gespeichert hat; vorher gingen die Werte dabei verloren).
 */
export function legeAb(stand: Spielstand, beendet: Partie): Spielstand {
  // Zeitklasse nach der genutzten Zeit, bevor besiegte Bots und Wertung sie lesen.
  const partie = mitZeitklasse(beendet, stand.vorlieben.zeitklasseNachUhr === true);
  const alt = stand.partien.find((e) => e.partie.id === partie.id);
  const andere = stand.partien.filter((e) => e.partie.id !== partie.id);
  const laufend = stand.laufend?.id === partie.id ? null : stand.laufend;
  const neu =
    alt && gleicheZuege(alt.partie, partie)
      ? { ...alt, partie }
      : { partie, werte: [], beste: [], abstaende: [], varianten: [] };
  // Abenteuerpartien fallen zuerst (partieeintrag.ts, gekuerzt).
  const partien = gekuerzt([neu, ...andere], MAX_PARTIEN);
  // Ist die laufende Partie damit frei, kommt eine zurückgestellte App-Partie zurück.
  return holeZurueck({
    ...stand,
    laufend,
    partien,
    besiegt: mitBesiegtem(stand.besiegt, partie),
    ersterSieg: mitErstemSieg(stand.ersterSieg, partie),
  });
}

/**
 * Schreibt den neuen Stand einer Partie: beendet → abgelegt, sonst die laufende Partie.
 *
 * Sonderfall: Eine schon beendete Partie wird nie wieder die laufende (Entscheidung des Autors
 * Q12-2, 1.11.2026: nach dem Ende kein Zurücknehmen). Ein Stand ohne Ende zu einer abgelegten
 * Partie bleibt deshalb ohne Wirkung; sonst zählten Tagesprotokoll, Siege und Rekorde die Partie
 * beim zweiten Ende doppelt.
 */
export function mitPartie(stand: Spielstand, partie: Partie): Spielstand {
  // Eine Probepartie bleibt in ihrem eigenen Platz, auch beendet (zählt für nichts).
  if (partie.einstellung.probe) return { ...stand, probe: partie };
  if (partie.ende) return legeAb(stand, partie);
  if (stand.partien.some((e) => e.partie.id === partie.id && e.partie.ende)) return stand;
  const partien = stand.partien.filter((e) => e.partie.id !== partie.id);
  return ohneZweiteApppartie({ ...stand, laufend: partie, partien }, partie);
}

/**
 * Schreibt die Auswertung einer abgelegten Partie: Werte, beste Züge, Abstände und Hauptvarianten
 * je Stellung. Zählt die Partie für die Wertung, kommt zugleich ihr Wertungspunkt dazu
 * (spiel/wertung.ts).
 */
export function mitWerten(
  stand: Spielstand,
  id: string,
  werte: readonly number[],
  beste: readonly string[],
  abstaende: readonly number[] = [],
  varianten: readonly (readonly string[])[] = [],
): Spielstand {
  // Neue Werte machen alte Kürzel ungültig (spiel/buchkuerzel.ts); sie werden nachgerechnet.
  const partien = stand.partien.map((e) =>
    e.partie.id === id ? { partie: e.partie, werte, beste, abstaende, varianten } : e,
  );
  const eintrag = partien.find((e) => e.partie.id === id);
  const wertung = eintrag ? mitGewerteterPartie(stand.wertung, eintrag, partien) : stand.wertung;
  return { ...stand, partien, wertung };
}

/**
 * Legt die Kürzel „Fehler mit Buchbezug“ zu einer ausgewerteten Partie (Format 10,
 * spiel/buchkuerzel.ts). Sonderfall: Gibt es die Partie nicht mehr, bleibt alles, wie es war.
 */
export function mitBuchkuerzeln(
  stand: Spielstand,
  id: string,
  buchbezug: Buchkuerzelstand,
): Spielstand {
  if (!stand.partien.some((e) => e.partie.id === id)) return stand;
  const partien = stand.partien.map((e) => (e.partie.id === id ? { ...e, buchbezug } : e));
  return { ...stand, partien };
}

/**
 * Löscht beendete, ungewertete Partien (Wunsch des Autors; auch mehrere auf einmal
 * aus dem Löschmodus der Partienliste). Gewertete Partien bleiben: Sie tragen die Wertung und die
 * besiegten Bots. Beispiel: zwei Übungspartien mit Rücknahmen ausgewählt → beide weg.
 */
export function ohnePartien(stand: Spielstand, ids: ReadonlySet<string>): Spielstand {
  const partien = stand.partien.filter(
    (e) => !ids.has(e.partie.id) || e.partie.einstellung.gewertet,
  );
  return { ...stand, partien };
}

/**
 * Merkt sich im Spielstand die letzte Wahl im Spielen-Bildschirm (Gegner, Stufen, Uhr und weitere).
 */
export function mitVorlieben(stand: Spielstand, vorlieben: Spielvorlieben): Spielstand {
  return { ...stand, vorlieben };
}

/** Schreibt die Liste der eigenen Gegner (speicher/gegner.ts rechnet sie aus). */
export function mitEigenenGegnern(
  stand: Spielstand,
  eigeneGegner: readonly EigenerGegner[],
): Spielstand {
  return { ...stand, eigeneGegner };
}

/**
 * Setzt die Wertung zurück (Wunsch des Autors, 17.10.2026): Der Verlauf wird leer, und alle bis
 * dahin gespielten Partien (auch die laufende) gelten dauerhaft als ungewertet, damit sie nicht
 * beim nächsten Speichern einer Auswertung wieder zählen. Die Daten der ersten Siege fallen mit
 * den besiegten Bots weg, damit das Album dieselbe Zahl zeigt wie die Siegmarken.
 */
export function setzeWertungZurueck(stand: Spielstand): Spielstand {
  const ungewertet = (p: Partie): Partie => ({
    ...p,
    einstellung: { ...p.einstellung, gewertet: false },
  });
  return {
    ...stand,
    laufend: stand.laufend ? ungewertet(stand.laufend) : null,
    partien: stand.partien.map((e) => ({ ...e, partie: ungewertet(e.partie) })),
    wertung: [],
    besiegt: KEINE_BESIEGTEN,
    ersterSieg: KEINE_ERSTEN_SIEGE,
  };
}
