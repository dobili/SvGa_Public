/**
 * Gegnergalerie im Tagebuch (Wunsch des Autors, 6.12.2026): alle Gegner des Spiels (Figuren der
 * Geschichte, Clubchefs, {rivale}, die Bots der App) mit Porträt, Ort und Bilanz aus Siegen, Remis
 * und Niederlagen; wer noch nicht getroffen ist, steht als Schattenriss ohne Namen da.
 *
 * Woher die Bilanz kommt: aus dem Partieprotokoll des Spielstands (jede Partie des Abenteuers seit
 * Beginn, regeln/rueckweg.ts, auch die schon gespielten) und den Revanchen (regeln/revanche.ts).
 * Abgebrochene Partien zählen nicht. Eine Person mit mehreren Gegnerprofilen ({rivale} in fünf
 * Begegnungen, Nova im Club und im Turnier, die Bläserin mit drei Sätzen) ist ein Eintrag: Die
 * Profile gehören über ihren Namen zusammen.
 * Getroffen ist, wer gegen den Helden gespielt hat, über wen der Held etwas weiß (Figurenstand:
 * Steckbrief, Zustand) oder, bei einem Bot, wen der Held angesprochen hat (`getroffenBot…`).
 * Rolle im Gesamtbild: reine Regeln für oberwelt/Gegnergalerie.tsx und regeln/erfolge.ts.
 * Abhängigkeiten: daten/laden.ts (Typen), regeln/herausforderer.ts, regeln/revanche.ts,
 * regeln/erfolgspartien.ts.
 */
import type { Gegnerdaten, Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { allePartien, type Gespielte } from "./erfolgspartien";
import { botDerBegegnung, figurDesBots, getroffenVariable, zahlDesBots } from "./herausforderer";
import { OHNE_REVANCHE } from "./revanche";

/** Siege, Remis und Niederlagen des Helden gegen einen Gegner. */
export interface Bilanz {
  readonly siege: number;
  readonly remis: number;
  readonly niederlagen: number;
}

/** Ein Eintrag der Galerie. */
export interface Galerieeintrag {
  /** Schlüssel des Eintrags: Textschlüssel des Namens (Bots: Kennung des Profils). */
  readonly schluessel: string;
  /** Textschlüssel des Namens. */
  readonly name: string;
  readonly bereich: "geschichte" | "herausforderer";
  /** Die Gegnerprofile dieser Person in der Reihenfolge von gegner.json. */
  readonly gegner: readonly string[];
  /** Sprecher des Porträts (dialog/Portraet.tsx), etwa „big-joe“. */
  readonly sprecher: string;
  /** Textschlüssel des Orts, an dem der Held ihn traf (sonst der erste Ort des Profils), oder null. */
  readonly ort: string | null;
  readonly getroffen: boolean;
  readonly bilanz: Bilanz;
  /** Profil für die Revanche (das zuletzt gespielte), oder null: noch nie gespielt oder ausgenommen. */
  readonly revanche: string | null;
}

/** Rolle der Bots der App in gegner.json. */
const BOTROLLE = "herausforderer";

/** Bilanz aus Partien. Beispiel: Sieg, Sieg, Remis, abgebrochen → 2 · 1 · 0. */
export function bilanzAus(partien: readonly Pick<Gespielte, "ausgang">[]): Bilanz {
  return {
    siege: partien.filter((p) => p.ausgang === "sieg").length,
    remis: partien.filter((p) => p.ausgang === "remis").length,
    niederlagen: partien.filter((p) => p.ausgang === "niederlage").length,
  };
}

/** Sprecher aus dem Porträtpfad: „portraets/big-joe.svg“ → „big-joe“. */
function sprecherAus(pfad: string): string {
  return (pfad.split("/").pop() ?? pfad).replace(/\.[a-z]+$/, "");
}

/** Textschlüssel des Orts eines Profils: Bot nach seinem Wohnort in orte.json, sonst Vorsilbe. */
function ortDes(gegner: string, daten: Pick<Spieldaten, "orte">): string | null {
  const bot = botDerBegegnung(gegner);
  const ort = bot
    ? daten.orte.find((o) =>
        o.figuren.some((f) => f.kennung.endsWith(`.${figurDesBots(bot.kennung)}`)),
      )
    : daten.orte.find((o) => o.kennung === gegner.split(".")[0]);
  return ort?.name ?? null;
}

/** Die Profile je Person: Bots einzeln, sonst nach Namen gebündelt, in der Reihenfolge der Daten. */
function personen(gegner: readonly Gegnerdaten[]): Map<string, Gegnerdaten[]> {
  const gruppen = new Map<string, Gegnerdaten[]>();
  for (const g of gegner) {
    const schluessel = g.rolle === BOTROLLE ? g.kennung : g.name;
    gruppen.set(schluessel, [...(gruppen.get(schluessel) ?? []), g]);
  }
  return gruppen;
}

/** Ein Eintrag aus den Profilen einer Person und den Partien des Stands. */
function eintrag(
  schluessel: string,
  profile: readonly Gegnerdaten[],
  stand: Abenteuerstand,
  daten: Pick<Spieldaten, "orte">,
  partien: readonly Gespielte[],
): Galerieeintrag {
  const kennungen = profile.map((p) => p.kennung);
  const eigene = partien.filter((p) => kennungen.includes(p.gegner));
  const bot = profile[0]?.rolle === BOTROLLE;
  const botTreffen =
    bot &&
    stand.dialogvariablen[getroffenVariable(botDerBegegnung(schluessel)?.kennung ?? "")] === true;
  const getroffen =
    eigene.length > 0 || botTreffen || stand.figuren.some((f) => kennungen.includes(f.kennung));
  const zuletzt = eigene.filter((p) => p.ausgang !== "abgebrochen").at(-1)?.gegner ?? null;
  return {
    schluessel,
    name: profile[0]?.name ?? schluessel,
    bereich: bot ? "herausforderer" : "geschichte",
    gegner: kennungen,
    sprecher: sprecherAus(profile[0]?.portraet ?? ""),
    ort: ortDes(eigene[0]?.gegner ?? kennungen[0] ?? "", daten),
    getroffen,
    bilanz: bilanzAus(eigene),
    revanche: zuletzt && !(zuletzt in OHNE_REVANCHE) ? zuletzt : null,
  };
}

/** Rang eines Bots in der Galerie: nach seiner gemessenen Zahl, wie die Liste der Herausforderungen. */
function botrang(e: Galerieeintrag): number {
  return zahlDesBots(botDerBegegnung(e.schluessel)?.kennung ?? "") ?? 0;
}

/**
 * Die ganze Galerie: erst die Figuren der Geschichte in der Reihenfolge von gegner.json, dann die
 * Bots nach Stärke. Beispiel: neuer Stand → alle Einträge ungetroffen mit Bilanz 0 · 0 · 0.
 */
export function gegnergalerie(
  stand: Abenteuerstand,
  daten: Pick<Spieldaten, "gegner" | "orte">,
): readonly Galerieeintrag[] {
  const partien = allePartien(stand);
  const alle = [...personen(daten.gegner)].map(([schluessel, profile]) =>
    eintrag(schluessel, profile, stand, daten, partien),
  );
  const geschichte = alle.filter((e) => e.bereich === "geschichte");
  const bots = alle
    .filter((e) => e.bereich === "herausforderer")
    .sort((a, b) => botrang(a) - botrang(b));
  return [...geschichte, ...bots];
}
