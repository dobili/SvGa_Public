/**
 * Münzen und Läden (docs/spiel/08, G1 bis G6): wie viele Münzen es wofür gibt und was ein Kauf
 * am Spielstand ändert. Münzen sind reine Spielwährung, es gibt keine Echtgeld-Käufe.
 *
 * Rolle im Gesamtbild: Reine Funktionen; der Rückweg aus Partie und Runde (regeln/rueckweg.ts)
 * schreibt Münzen gut, das Ladenfenster (oberwelt/Laden.tsx) ruft `kaufe`. Gold gibt es weiter
 * nur ohne Karten (R17), deshalb verschiebt ein gekaufter Fingerzeig nichts an den Nadelregeln.
 * Beispiel: 30 Münzen, Kauf „Zweite Chance“ für 20 → 10 Münzen, eine Zweite Chance mehr.
 */
import type { Kartensorte } from "../schnittstelle/karten";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { wendeWirkungenAn } from "./quests";

/** Münzen je Anlass (G1, G4: ein Clubbesuch bringt etwa 60 bis 100). */
export const MUENZEN = {
  /** Nur der erste Sieg gegen einen Straßengegner (Entscheidung des Autors, 8.12.2026). */
  strassensieg: 10,
  /**
   * Erster Sieg gegen einen Bully (Gegner mit Bully-Modus, Bullies 10.12.2026, Entscheidung 4 in
   * docs/spiel/auftraege/bullies_auftraege_10-12.md): mehr, weil Blitz und Bullet unter Druck schwer sind.
   */
  bullysieg: 40,
  rundeBestanden: 10,
  ersteNadel: 50,
} as const;

/** Eine Ware im Laden (laeden.json). */
export interface Ware {
  readonly art: "karte" | "gegenstand";
  readonly kennung: string;
  readonly preis: number;
}

/**
 * Warum eine Ware gerade nicht zu kaufen ist; null, wenn sie es ist. Dauerhafte Karten und
 * Gegenstände gibt es nur einmal.
 */
export function kaufhindernis(
  stand: Abenteuerstand,
  ware: Ware,
  sorten: readonly Kartensorte[],
): "zuTeuer" | "schonDa" | null {
  if (ware.art === "gegenstand" && stand.gegenstaende.includes(ware.kennung)) return "schonDa";
  if (ware.art === "karte") {
    const dauerhaft = sorten.find((s) => s.kennung === ware.kennung)?.art === "dauerhaft";
    if (dauerhaft && stand.karten.some((k) => k.kennung === ware.kennung)) return "schonDa";
  }
  return stand.muenzen < ware.preis ? "zuTeuer" : null;
}

/**
 * Wie viele Stück einer Ware der Held schon hat (Befund des Autors, 25.11.2026: Im Laden sah man
 * nicht, was im Rucksack ist, und kaufte eine Karte mehrmals). Karte: Anzahl im Besitz;
 * Gegenstand: 1 oder 0. Beispiel: zwei Zweite Chancen → 2.
 */
export function imRucksack(stand: Abenteuerstand, ware: Ware): number {
  if (ware.art === "gegenstand") return stand.gegenstaende.includes(ware.kennung) ? 1 : 0;
  return stand.karten.find((k) => k.kennung === ware.kennung)?.anzahl ?? 0;
}

/**
 * Braucht der Kauf eine Rückfrage? Ja bei einer Verbrauchskarte, die schon im Rucksack ist: Sie
 * darf mehrfach im Besitz sein (je Partie verbraucht), aber ein zweiter Kauf geschieht nur mit
 * einem zweiten Tippen. Dauerhafte Karten und Gegenstände gibt es ohnehin nur einmal
 * (kaufhindernis „schonDa“). Beispiel: eine Zweite Chance im Rucksack → true; keine → false.
 */
export function brauchtRueckfrage(
  stand: Abenteuerstand,
  ware: Ware,
  sorten: readonly Kartensorte[],
): boolean {
  if (ware.art !== "karte" || imRucksack(stand, ware) === 0) return false;
  return sorten.find((s) => s.kennung === ware.kennung)?.art === "verbrauch";
}

/** Der Stand nach dem Kauf; nicht kaufbar → unverändert (derselbe Stand). */
export function kaufe(
  stand: Abenteuerstand,
  ware: Ware,
  sorten: readonly Kartensorte[],
  jetzt: Date,
): Abenteuerstand {
  if (kaufhindernis(stand, ware, sorten) !== null) return stand;
  const bezahlt = { ...stand, muenzen: stand.muenzen - ware.preis };
  const wirkung =
    ware.art === "karte"
      ? ({ art: "karte", karte: ware.kennung } as const)
      : ({ art: "gegenstand", gegenstand: ware.kennung } as const);
  return wendeWirkungenAn(bezahlt, [wirkung], jetzt);
}

/**
 * Der Stand nach dem Bezahlen eines festen Preises (Fahrt mit dem Lastkahn, Ink `zahle`). Reicht
 * das Geld nicht, bleibt der Stand unverändert: Der Dialog fragt vorher `muenzen` ab und sagt
 * dann „nicht genug“; die App gerät so nie unter null. Beispiel: 12 Münzen, Preis 5 → 7 Münzen;
 * 3 Münzen, Preis 5 → derselbe Stand. Ein Preis unter eins ändert nichts.
 */
export function bezahle(stand: Abenteuerstand, preis: number): Abenteuerstand {
  if (!(preis >= 1) || stand.muenzen < preis) return stand;
  return { ...stand, muenzen: stand.muenzen - preis };
}

/**
 * Münzen für einen Sieg gegen einen Straßengegner: nur der erste Sieg gegen ihn bringt Münzen,
 * jede Revanche keine (Entscheidung des Autors, 8.12.2026; vorher der erste Sieg je Tag voll und
 * jeder weitere 2). Warum: Münzen sollen nicht durch Wiederholen des leichtesten Gegners entstehen;
 * die Revanche zählt weiter für die Spielstärke, das sagt die Ergebniskarte
 * (regeln/wertungshinweis.ts). Die Wirtschaft reicht trotzdem für alle Käufe (Gesamtsimulation
 * 8.12.2026, ENTSCHEIDUNGEN).
 * `protokoll`: nur Partien derselben Art, also gewöhnliches Schach oder Varianten (regeln/rueckweg.ts).
 * Beispiel: Jo noch nie besiegt → 10; Jo gestern besiegt → 0; Zane (Bully) zum ersten Mal → 40.
 */
export function strassensiegMuenzen(
  protokoll: readonly {
    readonly gegner: string;
    readonly ergebnis: { readonly ausgang: string };
  }[],
  gegner: string,
  bully = false,
): number {
  const schon = protokoll.some((e) => e.gegner === gegner && e.ergebnis.ausgang === "sieg");
  if (schon) return 0;
  return bully ? MUENZEN.bullysieg : MUENZEN.strassensieg;
}
