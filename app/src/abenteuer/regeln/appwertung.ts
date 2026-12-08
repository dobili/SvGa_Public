/**
 * Partien gegen Bots der App im Abenteuer zählen für die Wertung der App (Entscheidung A2,
 * geändert am 8.12.2026 nach Wunsch des Autors, mit dem App-Chat abgestimmt).
 *
 * Rolle im Gesamtbild: Ein Herausforderer (regeln/herausforderer.ts, gegner.json `staerke.art`
 * „bot“) spielt genau wie der Bot in der App. Eine ganze Partie aus der Grundstellung ohne eigene
 * Karte ist deshalb so viel wert wie eine gewertete Partie der App. Die App bucht sie auf ihrem
 * gewohnten Weg (Partieeinstellung `gewertet`, speicher/partien.ts mitWerten, spiel/wertung.ts
 * wertungspunktFuer) in der Zeitklasse ihrer Uhr. Diese Datei hält die Regeln dazu:
 * oberwelt/partiestart.ts (beim Start), anbindung/partiestart.ts (Einstellung),
 * anbindung/KartenleisteAnzeige.tsx (Karte in der Partie), regeln/rueckweg.ts (keine doppelte
 * Zählung für die Abenteuerwertung A) und oberwelt/Ergebniskarten.tsx (Hinweis) lesen sie.
 * Story-Gegner zählen weiter nur für A: Ihre Stärke passt sich dem Helden an und ist keine feste
 * Zahl, gegen die die App rechnen könnte.
 * Karten (Entscheidung des Autors, 8.12.2026): keine Karte außer freien oder leichten, wie R38
 * (herausforderer.ts, kartenLassenWertung); für A und die App gleich. Zweite Chance (leicht) nimmt
 * zurück; die App wertet Partien mit Rücknahme nie, A rechnet sie dann selbst.
 * Abhängigkeiten: regeln/wertung.ts (zaehltFuerA), regeln/herausforderer.ts, spiel/elomodell.ts.
 */
import { wertungstempo, type Wertungstempo } from "../../spiel/elomodell";
import { zeitwertung, type Uhrbilanz } from "./zeitwertung";
import type { Kartenspiel } from "../schnittstelle/karten";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { kartenLassenWertung } from "./herausforderer";
import { zaehltFuerA } from "./wertung";

const MS_JE_SEKUNDE = 1000;

/** Die Felder eines Auftrags, nach denen sich die App-Wertung richtet. */
type Appauftrag = Pick<
  Partieauftrag,
  "profil" | "format" | "startstellung" | "zaehltFuerApp" | "variante" | "uhr"
>;

/**
 * Die Zeitklasse, in der die App diese Partie wertet, oder null, wenn sie nicht zählt.
 * Warum: Nur ein Bot der App hat eine feste, gemessene Zahl (engine/botstaerke.ts); nur eine
 * ganze Partie aus der Grundstellung ohne mittlere oder starke Karte misst den Leser so wie in
 * der App.
 * Eingaben: Auftrag nach den Karten „vorher“, die schon gespielten Karten (Vorgabe, Farbwahl,
 * Schmeichelei; freie und leichte Karten lassen sie gewertet).
 * Ausgabe: „blitz“, „rapid“ oder „classical“ nach der Uhr wie in der App (ohne Uhr „rapid“).
 * Beispiel: Herausforderung Tom, Grundstellung, 10 + 0, keine Karte → „rapid“; Clubkampf gegen
 * Big Joe → null (Story-Gegner); Tom mit Bauernvorgabe (stark) → null; mit Farbwahl (leicht) →
 * „rapid“. Regel: Entscheidung A2 und Karten nach R38 (beide 8.12.2026).
 */
export function appWertungsklasse(
  auftrag: Appauftrag,
  gespielt: readonly Pick<Kartenspiel, "frei" | "stufe">[] = [],
): Wertungstempo | null {
  if (auftrag.profil.staerke.art !== "bot" || auftrag.variante) return null;
  if (!zaehltFuerA(auftrag) || !kartenLassenWertung(gespielt)) return null;
  const uhr = auftrag.uhr;
  return wertungstempo(
    uhr
      ? { grundzeitMs: uhr.sekunden * MS_JE_SEKUNDE, zuschlagMs: uhr.zuschlag * MS_JE_SEKUNDE }
      : null,
  );
}

/**
 * Zählt die eben beendete Partie für A nur über die App-Wertung (mitAppWertung)? Ja, wenn die App
 * sie in Schnellschach wertet (A steht auf diesem Maßstab und folgt der Schnellschach-Wertung der
 * App), keine mittlere oder starke Karte gespielt und nichts zurückgenommen wurde. Dann rechnet der Rückweg
 * keinen eigenen Schritt, sonst zählte die Partie doppelt.
 * Beispiel: Tom, 10 + 0, ohne Karte → true; Tom, 3 + 2 (Blitz) → false (die App wertet sie in
 * Blitz, A rechnet selbst wie bisher); Tom mit Fingerzeig → true; mit Flüstern → false (zählt
 * nirgends).
 * Sonderfall: Stuft die App die Partie nach der genutzten Zeit herab (spiel/genutztezeit.ts, Regel
 * wie regeln/zeitwertung.ts, ab 20 eigenen Zügen), wertet sie sie nicht mehr in Schnellschach;
 * dann rechnet A wieder selbst (false), sonst fehlte die Partie in A.
 */
export function zaehltNurUeberApp(
  stand: Pick<Abenteuerstand, "laufendeWertung">,
  ergebnis: {
    readonly gespielteKarten: readonly Pick<Kartenspiel, "frei" | "stufe">[];
    readonly ruecknahmen: number;
    readonly uhrbilanz?: Uhrbilanz | null;
  },
): boolean {
  const gewertet = ergebnis.uhrbilanz ? zeitwertung(ergebnis.uhrbilanz)?.gewertet : undefined;
  if (gewertet !== undefined && gewertet !== "schnell" && gewertet !== "klassisch") return false;
  return (
    stand.laufendeWertung?.appKlasse === "rapid" &&
    ergebnis.ruecknahmen === 0 &&
    kartenLassenWertung(ergebnis.gespielteKarten)
  );
}

/**
 * Wertet die App diese Partie (für die Ergebniskarte)? Wie zaehltNurUeberApp, aber in jeder
 * Zeitklasse. Beispiel: Tom, 3 + 2, ohne Karte, Sieg → true.
 */
export function zaehltFuerAppWertung(
  appKlasse: Wertungstempo | undefined,
  gespielteKarten: readonly Pick<Kartenspiel, "frei" | "stufe">[],
  ruecknahmen: number,
): boolean {
  return appKlasse !== undefined && ruecknahmen === 0 && kartenLassenWertung(gespielteKarten);
}

/**
 * Die ganze Uhrbilanz der eben beendeten Partie für regeln/zeitwertung.ts: eingestellte Uhr aus
 * den Partiekarten, Restzeit und Züge aus dem Ergebnis. Ohne Uhr oder ohne Bilanz null.
 * Beispiel: Uhr 10 + 0, 30 Züge, 9 Minuten übrig → grundzeitMs 600000, restMs 540000.
 */
export function volleUhrbilanz(
  stand: Pick<Abenteuerstand, "partiekarten">,
  ergebnis: { readonly uhrbilanz?: Omit<Uhrbilanz, "grundzeitMs" | "zuschlagMs"> | null },
): Uhrbilanz | null {
  const uhr = stand.partiekarten?.uhr;
  if (!uhr || !ergebnis.uhrbilanz) return null;
  return {
    grundzeitMs: uhr.sekunden * MS_JE_SEKUNDE,
    zuschlagMs: uhr.zuschlag * MS_JE_SEKUNDE,
    ...ergebnis.uhrbilanz,
  };
}
