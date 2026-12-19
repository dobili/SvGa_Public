/**
 * Fundstücke der Sammlung nach Ort, ohne Spoiler (Erweiterung K, 5.12.2026): Gefundenes mit Namen
 * und Bild, Fehlendes nur als „?“. Der vage Hinweis auf den Ort ist die Gruppe selbst („Riverton:
 * 3 von 5“), und den gibt es nur für Orte, an denen der Leser schon war.
 *
 * Warum so: Der Leser soll wissen, wo es sich lohnt, noch einmal zu suchen, aber nicht, was dort
 * liegt. Ein Ort, an dem er noch nicht war, bleibt ungenannt (sonst verriete die Sammlung die
 * Reiseroute); Funde der Nachspiel-Abenteuer (funde.json, `nachspiel`) zählen von Anfang an mit,
 * stehen vor dem Abspann aber ohne Ort in einer eigenen Gruppe, damit niemand an der falschen Stelle
 * sucht und nichts über die Zeit nach dem Ende verraten wird.
 * Rolle im Gesamtbild: reine Regeln für oberwelt/SammlungSeite.tsx; Zählung in regeln/sammlung.ts.
 * Abhängigkeiten: daten/laden.ts (Typen), regeln/tageskalender.ts (nachDemAbspann),
 * schnittstelle/spielstand.ts.
 */
import type { Funddaten, Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { nachDemAbspann } from "./tageskalender";

/** Ein Kästchen der Fundliste. Name und Bild nur bei gefundenen Stücken (Spoiler-Schutz). */
export interface Fundkaestchen {
  /** Kennung des Funds, nur als Schlüssel für die Liste, nie angezeigt. */
  readonly kennung: string;
  readonly gefunden: boolean;
  /** Spieltextschlüssel des Namens; null, solange der Fund fehlt. */
  readonly name: string | null;
  /** Bild im Paket; null, solange der Fund fehlt oder keins hat. */
  readonly bild: string | null;
  /** FEN der Stellung einer losen Seite (funde.json `brett`); null, solange er fehlt oder ohne. */
  readonly brett: string | null;
}

/**
 * Eine Gruppe der Fundliste: ein besuchter Ort („ort“), alle noch unbekannten Orte zusammen
 * („unbekannt“) oder die Funde nach dem Abspann, solange er nicht gesehen ist („spaeter“).
 */
export interface Fundgruppe {
  readonly art: "ort" | "unbekannt" | "spaeter";
  /** Spieltextschlüssel des Ortsnamens bei „ort“, sonst null. */
  readonly ortname: string | null;
  /** Schlüssel für die Liste: Kennung des Orts oder die Art. */
  readonly schluessel: string;
  readonly kaestchen: readonly Fundkaestchen[];
  readonly anzahl: number;
  readonly gesamt: number;
}

/** Wohin ein Fund gehört: Ort, unbekannter Ort oder „später“. */
function gruppeDes(
  fund: Funddaten,
  gefunden: boolean,
  besucht: ReadonlySet<string>,
  abspann: boolean,
): string {
  if (gefunden) return fund.ort;
  if (fund.nachspiel && !abspann) return "spaeter";
  return besucht.has(fund.ort) ? fund.ort : "unbekannt";
}

/** Das Kästchen eines Funds; Name und Bild nur, wenn er gefunden ist. */
function kaestchen(fund: Funddaten, gefunden: boolean): Fundkaestchen {
  return {
    kennung: fund.kennung,
    gefunden,
    name: gefunden ? fund.name : null,
    bild: gefunden ? (fund.bild ?? null) : null,
    brett: gefunden ? (fund.brett?.fen ?? null) : null,
  };
}

/** Eine Gruppe aus ihren Kästchen. */
function gruppe(
  schluessel: string,
  liste: readonly Fundkaestchen[],
  ortname: string | null,
): Fundgruppe {
  const art = schluessel === "unbekannt" || schluessel === "spaeter" ? schluessel : "ort";
  return {
    art,
    ortname: art === "ort" ? ortname : null,
    schluessel,
    kaestchen: liste,
    anzahl: liste.filter((k) => k.gefunden).length,
    gesamt: liste.length,
  };
}

/**
 * Die Fundliste in Gruppen: erst die Orte in der Reihenfolge von orte.json, dann „unbekannt“,
 * zuletzt „später“; leere Gruppen fallen weg. Jeder Fund aus funde.json steht genau einmal darin.
 * Beispiel: Leser war in Maple Falls und hat dort 1 von 4 gefunden → Gruppe „Maple Falls“ mit
 * einem Namen und drei „?“; alle Funde der übrigen Orte stehen namenlos unter „unbekannt“.
 */
export function fundgruppen(stand: Abenteuerstand, daten: Spieldaten): readonly Fundgruppe[] {
  const gefunden = new Set(stand.funde.map((f) => f.kennung));
  const besucht = new Set(stand.besuchteOrte);
  const abspann = nachDemAbspann(stand.dialogvariablen);
  const nachGruppe = new Map<string, Fundkaestchen[]>();
  for (const fund of daten.funde) {
    const da = gefunden.has(fund.kennung);
    const schluessel = gruppeDes(fund, da, besucht, abspann);
    nachGruppe.set(schluessel, [...(nachGruppe.get(schluessel) ?? []), kaestchen(fund, da)]);
  }
  const ortsreihe = daten.orte.map((o) => o.kennung);
  const reihenfolge = [
    ...ortsreihe,
    ...[...nachGruppe.keys()].filter(
      (k) => !ortsreihe.includes(k) && k !== "unbekannt" && k !== "spaeter",
    ),
    "unbekannt",
    "spaeter",
  ];
  return reihenfolge.flatMap((schluessel) => {
    const liste = nachGruppe.get(schluessel);
    if (!liste) return [];
    const ort = daten.orte.find((o) => o.kennung === schluessel);
    // Gefundenes zuerst, dann die Fragezeichen in einer Reihe (sonst zerreißt ein Name sie).
    const geordnet = [...liste.filter((k) => k.gefunden), ...liste.filter((k) => !k.gefunden)];
    return [gruppe(schluessel, geordnet, ort?.name ?? null)];
  });
}
