/**
 * Tagesaufstellung beim Kartenaufbau: verbindet die reine Regel (regeln/tagesablauf.ts) mit Uhr,
 * Quests und Paket. Die Uhr (regeln/spieluhr.ts) nennt die Stunde, die Zielsuche (zielsuche.ts)
 * die Figuren, die ein laufender Questschritt braucht (Regel 1: Sie bleiben, wo die Szene sie
 * stellt).
 *
 * Rolle im Gesamtbild: Hilfe für oberwelt/weltdaten.ts (ladeWelt). Abhängigkeiten: paketlader.ts,
 * regeln/spieluhr.ts, regeln/tagesablauf.ts, zielsuche.ts.
 */
import type { Ortdaten, Spieldaten } from "../daten/laden";
import { liesPaketJson } from "../paket/paketlader";
import { stundeJetzt } from "../regeln/spieluhr";
import {
  festAuf,
  festgehaltene,
  fortgeschickte,
  nachTagesablauf,
  personenDerFiguren,
  type Aufstellung,
  type Tagesablaeufe,
} from "../regeln/tagesablauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { geschichteRuht, nachtsheim } from "../regeln/nachtsheim";
import { zielangabe, zielangaben } from "./zielsuche";

let vorrat: Promise<Tagesablaeufe> | null = null;
/** Die Abläufe, sobald sie da sind (geladeneAblaeufe). */
let geladen: Tagesablaeufe | null = null;

/** Die Abläufe aus dem Paket, einmal je Sitzung (daten/tagesablaeufe.json). */
export function ladeTagesablaeufe(): Promise<Tagesablaeufe> {
  vorrat ??= liesPaketJson<Tagesablaeufe>("daten/tagesablaeufe.json")
    .then((ablaeufe) => (geladen = ablaeufe))
    .catch((fehler: unknown) => {
      vorrat = null;
      throw fehler;
    });
  return vorrat;
}

/** Die Abläufe ohne Warten; null, bevor die erste Karte mit Uhr geladen ist (fensterwache.ts). */
export function geladeneAblaeufe(): Tagesablaeufe | null {
  return geladen;
}

/** Wen die Geschichte auf einer Karte festhält, fernhält oder fortgeschickt hat (Regel 1). */
export type Geschichtslage = Required<
  Pick<Aufstellung, "zuordnung" | "fest" | "anderswo" | "fehlt" | "fort">
>;

/**
 * Die Lage der Geschichte für eine Karte des Orts zur Stunde, ohne sie zu laden: für die Aufstellung
 * (nachUhr) und die leuchtenden Fenster (fensterwache.ts), damit beide dasselbe sagen.
 */
export function geschichtslage(
  kennung: string,
  ort: Pick<Ortdaten, "kennung" | "figuren" | "nachtszenen">,
  stand: Abenteuerstand,
  daten: Spieldaten,
  variablen: Readonly<Record<string, unknown>>,
  ablaeufe: Tagesablaeufe,
  stunde: number,
): Geschichtslage {
  const zuordnung = personenDerFiguren(ort.figuren, ablaeufe);
  // Regel 1: Ziele laufender und nächster Schritte und der erste Schritt jeder noch nicht begonnenen
  // Hauptquest (sonst träfe man Odile draußen, bevor die Quest in der Turnhalle beginnt, und ihr
  // Vorwurf wäre vorbei; der Schritt wartete dann vergeblich, Lauf der Simulation mit Uhr). Nur wenn
  // sie beim Betreten eines Orts beginnt: Beginnt sie mit einem Gespräch, läuft sie schon, bevor man
  // zu ihrer Figur kommt (Mama blieb sonst den ganzen Akt 1 lang jede Nacht im Wohnzimmer stehen).
  const kommende = daten.quests
    .filter(
      (q) => q.haupt && q.start.art === "ort" && !stand.quests.some((s) => s.kennung === q.kennung),
    )
    .flatMap((q) => (q.schritte[0] ? [zielangabe(q.schritte[0], daten, variablen)] : []));
  // Die Umwege der Ziele lesen auch, was erst das Protokoll weiß (bullyJojoBesiegt gleich nach dem
  // Sieg): Sonst galt Jojo noch als Ziel und blieb stehen, während die anderen gingen (23.12.2026).
  const jetzt = { ...stand, dialogvariablen: variablen as Abenteuerstand["dialogvariablen"] };
  const ziele = new Set(
    [...zielangaben(jetzt, daten), ...kommende, ...naechsteZiele(stand, daten, variablen)].flatMap(
      (z) => (z?.objekt ? [z.objekt] : []),
    ),
  );
  const fest = festgehaltene(ort.figuren, zuordnung, ziele, variablen, ablaeufe);
  // Nachts nach Hause (Befund N6, 22.12.2026): Das `wenn` der Szene hält diese Personen nicht mehr.
  const heim = nachtsheim(ort, zuordnung, ziele, variablen, ablaeufe, stunde);
  for (const p of heim.frei) fest.delete(p);
  // Ortsgebunden festgehalten (fest_auf): hier fest, anderswo nicht da (12.12.2026, Musikhaus-Saal).
  const gebunden = festAuf(ablaeufe, kennung, variablen);
  for (const p of gebunden.hier) if (!heim.ruht || !heim.frei.has(p)) fest.add(p);
  for (const p of gebunden.anderswo) fest.delete(p);
  const fort = fortgeschickte(ort.figuren, zuordnung, variablen);
  return { zuordnung, fest, anderswo: gebunden.anderswo, fehlt: heim.fehlt, fort };
}

/**
 * Die Karte nach Uhr und Geschichte. Eingaben: geladene Karte (Bedingungen schon angewandt),
 * Kennung, Ort, Spielstand, Spieldaten, Dialogvariablen, Abläufe und die Stunde der Aufstellung
 * (Vorgabe: die Uhr des Stands; auf derselben Karte die des letzten Aufbaus, regeln/auftritt.ts).
 * Beispiel: Maple Falls außen um 23 Uhr: Carla sitzt im Park statt vor ihrem Haus, außer ein
 * Questschritt braucht sie dort.
 */
export function nachUhr<T extends object>(
  karte: T,
  kennung: string,
  ort: Ortdaten,
  stand: Abenteuerstand,
  daten: Spieldaten,
  variablen: Readonly<Record<string, unknown>>,
  ablaeufe: Tagesablaeufe,
  stunde: number = stundeJetzt(stand),
): T {
  const lage = geschichtslage(kennung, ort, stand, daten, variablen, ablaeufe, stunde);
  return nachTagesablauf(karte, {
    karte: kennung,
    stunde,
    ...lage,
    ablaeufe,
    innen: ort.karten.find((k) => k.kennung === kennung)?.innen === true,
    variablen,
  });
}

/**
 * Schläft gerade, wer als Nächstes gebraucht wird? Dann sagt das Tagebuch, dass man warten kann
 * (Hauptchat, 23.12.2026: Der Pfeil zeigt weiter auf den Ort, dort steht nachts aber niemand).
 * Beispiel: Schritt „Partie gegen Sam“, 3 Uhr → true; Ziel ist das Brett im Zimmer → false.
 */
export function zielRuht(stand: Abenteuerstand, daten: Spieldaten): boolean {
  const ziel = zielangaben(stand, daten)[0];
  const kennung = ziel?.ort ?? ziel?.karte?.split(".")[0];
  const ort = daten.orte.find((o) => o.kennung === kennung);
  if (!ort || !ziel?.objekt) return false;
  const figur = ort.figuren.some((f) => f.kennung === `${ort.kennung}.${ziel.objekt}`);
  const variablen = { ...stand.dialogvariablen, stunde: stundeJetzt(stand) };
  return figur && geschichteRuht(ort, variablen, stundeJetzt(stand));
}

/**
 * Die Ziele des nächsten Schritts jeder laufenden Hauptquest (Regel 1, 29.11.2026): Wer gleich
 * gebraucht wird, geht nicht vorher nach seinem Tagesablauf fort. Warum: Im Pavillon in Riverton
 * schlug die Uhr während der Runde bei Ray fünf, Slick ging hinaus; danach war der Clubkampf gegen
 * ihn dran, aber auf derselben Karte kam er nicht zurück (Spieler-Durchlauf, kein Aktionsknopf).
 * Beispiel: Parkclub im Schritt „Reihe Ray“ → Gegner des Clubkampfs, Slick.
 */
function naechsteZiele(
  stand: Abenteuerstand,
  daten: Spieldaten,
  variablen: Readonly<Record<string, unknown>>,
): ReturnType<typeof zielangabe>[] {
  return stand.quests
    .filter((s) => !s.erledigt)
    .flatMap((s) => {
      const quest = daten.quests.find((q) => q.kennung === s.kennung);
      const naechster = quest?.haupt ? quest.schritte[s.schritt + 1] : undefined;
      return naechster ? [zielangabe(naechster, daten, variablen)] : [];
    });
}
