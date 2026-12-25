/**
 * Ambroses Sanduhr (Regelwerk R20, R25): Wiedereinstieg am Kipppunkt eines verlorenen Clubkampfs,
 * bei dem ein Sieg noch Gold geben kann.
 *
 * Rolle im Gesamtbild: Reine Regeln für usePartiestart.ts (Knopf „Mit Sanduhr ab hier“ auf der
 * Ergebniskarte, Ergebniskarten.tsx). Der Wiedereinstieg selbst geht auch ohne Karte; die Sanduhr
 * hebt nur die Grenze „höchstens Silber“ auf (regeln/karten.ts, clubnadel). Warum hier geprüft:
 * Der Knopf verspricht „Gold bleibt möglich“. Er steht deshalb nur da, wo das stimmt: im
 * Clubkampf, solange die Goldnadel fehlt und bis zum Kipppunkt keine Karte gespielt war, die für
 * die Nadel zählt.
 * Abhängigkeiten: regeln/karten.ts, schnittstelle/*.
 */
import type { Spieldaten } from "../daten/laden";
import { kartenstufeDerPartie } from "../regeln/karten";
import type { Kartensorte, Kartenspiel } from "../schnittstelle/karten";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Kennung der Karte in karten.json. */
const SANDUHR = "sanduhr";

/**
 * Darf die Ergebniskarte die Sanduhr anbieten?
 * Eingaben: Begegnung der verlorenen Partie, die bis zum Kipppunkt gespielten Karten
 * (kartenFuerWiedereinstieg), Spieldaten und Stand.
 * Beispiel: Coach Delgado verloren, keine Karte gespielt, eine Sanduhr im Besitz → true; gegen
 * Skater Jo, nach einem Fingerzeig oder ohne Sanduhr → false.
 */
export function sanduhrMoeglich(
  begegnung: string,
  gespielt: readonly Kartenspiel[],
  daten: Pick<Spieldaten, "begegnungen" | "orte">,
  stand: Pick<Abenteuerstand, "karten" | "clubs">,
): boolean {
  if (!stand.karten.some((k) => k.kennung === SANDUHR && k.anzahl > 0)) return false;
  const gegner = daten.begegnungen.find((b) => b.kennung === begegnung)?.gegner;
  const ort = daten.orte.find((o) => o.club !== undefined && o.club?.chef === gegner);
  if (!ort) return false;
  const nadel = stand.clubs.find((c) => c.kennung === ort.kennung)?.nadel;
  return nadel !== "gold" && kartenstufeDerPartie(gespielt) === "gold";
}

/** Der Stand mit einer Sanduhr weniger im Besitz. */
export function ohneSanduhr<S extends Pick<Abenteuerstand, "karten">>(stand: S): S {
  const karten = stand.karten
    .map((k) => (k.kennung === SANDUHR ? { ...k, anzahl: k.anzahl - 1 } : k))
    .filter((k) => k.anzahl > 0);
  return { ...stand, karten };
}

/**
 * Die Sanduhr als gespielte Karte des Wiedereinstiegs (Halbzug 0: vor dem ersten Zug); so findet
 * sie die Nadelregel nach der Partie. Ohne die Sorte in den Spieldaten: nichts.
 */
export function gespielteSanduhr(sorten: readonly Kartensorte[]): Kartenspiel[] {
  const sorte = sorten.find((s) => s.kennung === SANDUHR);
  return sorte ? [{ kennung: SANDUHR, stufe: sorte.stufe, halbzug: 0 }] : [];
}
