/**
 * Brief des Tages (Auftrag G, 5.12.2026): Nach dem Epilog meldet die Oberwelt einmal je
 * Kalendertag, wer heute herausfordert („Ein Brief im Tagebuch: …“), und richtet den Zielpfeil auf
 * den Gegner, wenn gerade keine andere Aufgabe verfolgt wird. Im Tagebuch steht der Gegner oben bei
 * den Aufgaben (oberwelt/TagebuchSeiten.tsx), mit demselben Pfeilknopf wie jede Aufgabe.
 *
 * Warum erst nach dem Epilog: Der Abschied (abschiedGesehen) führt über den Abspann auf den
 * Dachboden; eine Meldung mitten im Epilog stört die letzte Szene der Geschichte.
 * Rolle im Gesamtbild: aus oberwelt/useZielhinweis.ts gerufen (Oberwelt.tsx ist an der
 * Größengrenze); Regeln in regeln/tagesgegner.ts, Verfolgung in regeln/verfolgung.ts.
 * Abhängigkeiten: React, kern.ts, regeln/tagesgegner.ts, regeln/verfolgung.ts, texte/texte.ts.
 */
import { useEffect } from "react";
import type { Spieldaten } from "../daten/laden";
import {
  TAGESGEGNER,
  TAGESVARIABLEN,
  gegnerDesTages,
  herausforderungOffen,
  tagDesGeraets,
} from "../regeln/tagesgegner";
import { verfolgteLaufendeQuest } from "../regeln/verfolgung";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import type { Oberweltkern } from "./kern";

/**
 * Der Stand mit gemeldetem Brief (und Zielpfeil, wenn nichts verfolgt wird), oder null, wenn heute
 * nichts zu melden ist: vor dem Epilog, heute schon besiegt oder schon gemeldet.
 * Beispiel: Epilog gesehen, 5.12., nichts verfolgt → tagesgegnerGemeldet „2026-12-05“, verfolgt
 * „tagesgegner“.
 */
export function mitTagesbrief(stand: Abenteuerstand, jetzt: Date): Abenteuerstand | null {
  const v = stand.dialogvariablen;
  const tag = tagDesGeraets(jetzt);
  if (v.epilogGesehen !== true || !herausforderungOffen(v, tag)) return null;
  if (v[TAGESVARIABLEN.gemeldet] === tag) return null;
  const frei = verfolgteLaufendeQuest(stand, jetzt) === null;
  return {
    ...stand,
    dialogvariablen: { ...v, [TAGESVARIABLEN.gemeldet]: tag },
    ...(frei ? { verfolgteQuest: TAGESGEGNER } : {}),
  };
}

/** Der Name des heutigen Gegners für Meldung und Tagebuch („Coach Delgado“), sonst seine Kennung. */
export function nameDesTagesgegners(daten: Pick<Spieldaten, "gegner">, jetzt: Date): string {
  const gegner = gegnerDesTages(tagDesGeraets(jetzt));
  const eintrag = daten.gegner.find((g) => g.kennung === gegner);
  return eintrag ? tSpiel(eintrag.name) : gegner;
}

/** Meldet den Brief beim Laden einer Karte, einmal je Tag. */
export function useTagesbrief(k: Oberweltkern): void {
  const karte = k.welt?.kennung ?? "";
  useEffect(() => {
    const stand = k.standRef.current;
    const welt = k.weltRef.current;
    if (!stand || !welt) return;
    const jetzt = new Date();
    const neu = mitTagesbrief(stand, jetzt);
    if (!neu) return;
    k.schreibe(neu);
    k.setzeMeldung(tSpiel("tagesgegner.brief", { name: nameDesTagesgegners(welt.daten, jetzt) }));
    // Nur die Karte zählt; Kern und Refs sind über die Sitzung gleich.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [karte]);
}
