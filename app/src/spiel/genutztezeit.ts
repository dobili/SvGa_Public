/**
 * Zeitklasse einer gewerteten Partie nach der tatsächlich genutzten Bedenkzeit des Lesers.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (8.12.2026): Wer Klassisch einstellt und nach drei
 * Minuten fertig ist, hat geblitzt; die Partie gehört dann nicht in die Klassisch-Wertung. Nach
 * jeder gewerteten Partie legt speicher/partien.ts (legeAb) mit dieser Datei die Zeitklasse fest
 * und vermerkt sie an der Partie (`zeitklasse`). Wertung, besiegte Bots, Sammelalbum und Rivale
 * lesen sie über tempoDerPartie. In den Einstellungen lässt sich die Prüfung abschalten
 * (Spielvorlieben `zeitklasseNachUhr`); dann gilt immer die Klasse der eingestellten Uhr.
 * Regel (dieselbe wie im Abenteuer, abenteuer/regeln/zeitwertung.ts, 19.11.2026): genutzte Zeit =
 * Grundzeit + Zuschläge − Restzeit am Ende; Schnitt je eigenem Zug mal 40 Züge, eingeordnet mit
 * den Grenzen von Lichess wie die Uhr selbst (elomodell.ts, wertungstempo). Nur herabstufen, nie
 * in eine langsamere Klasse heben (wer in Zeitnot gerät, hat trotzdem schnell gespielt), und erst
 * ab 20 eigenen Zügen: Ein frühes Matt oder eine frühe Aufgabe sagt nichts über das Tempo.
 * Die Zeit des Bots zählt nicht: Sie ist simuliert (spiel/botzeit.ts).
 * Abhängigkeiten: spiel/elomodell.ts, spiel/partie.ts (Typ), abenteuer/regeln/zeitwertung.ts
 * (Formel der genutzten Zeit, seit der Durchsicht der Doppelstrukturen 10.12.2026 nur dort).
 */
import type { Color } from "chessops/types";
import {
  genutzteZeitMs,
  MINDESTZUEGE_ZEITWERTUNG,
  ZUEGE_JE_PARTIE,
} from "../abenteuer/regeln/zeitwertung";
import { WERTUNGSTEMPI, wertungstempo, type Wertungstempo } from "./elomodell";
import type { Partie } from "./partie";

/** Erst ab so vielen eigenen Zügen zählt die genutzte Zeit (dieselbe Zahl wie im Abenteuer). */
export const MINDESTZUEGE_GENUTZTE_ZEIT = MINDESTZUEGE_ZEITWERTUNG;

/** Was die Uhr am Ende über den Leser weiß. */
export interface Zeitbilanz {
  readonly eigeneZuege: number;
  /** Genutzte Bedenkzeit des Lesers in Millisekunden. */
  readonly genutztMs: number;
}

/** Die Farbe am Zug in der Startstellung (zweites Feld der FEN). */
function startfarbe(fen: string): Color {
  return fen.split(" ")[1] === "b" ? "black" : "white";
}

/**
 * Eigene Züge und genutzte Zeit des Lesers am Ende der Partie; null ohne Uhr.
 *
 * Beispiel: 15 + 10, Leser mit Weiß, 20 eigene Züge, am Ende 16:50 übrig → genutzt
 * 15:00 + 19 × 10 s − 16:50 = 80 s (der erste Zug bekommt keinen Zuschlag, spiel/uhr.ts).
 * Sonderfall: Eine Pause mit stehender Uhr kann einen Zuschlag kosten; die Zeit wirkt dann etwas
 * länger, die Partie also eher langsamer (nie zu Unrecht herabgestuft).
 */
export function zeitbilanz(partie: Partie): Zeitbilanz | null {
  const einstellung = partie.einstellung.uhr;
  if (!einstellung || !partie.uhr) return null;
  const eigene = partie.einstellung.eigeneFarbe;
  const begann = startfarbe(partie.einstellung.startFen) === eigene;
  const zuege = partie.zuege.length;
  const eigeneZuege = begann ? Math.ceil(zuege / 2) : Math.floor(zuege / 2);
  const restMs = partie.uhr.restMs[eigene];
  const genutztMs = genutzteZeitMs({ ...einstellung, eigeneZuege, begann, restMs });
  return { eigeneZuege, genutztMs };
}

/**
 * Die Zeitklasse, in der die Partie gewertet wird: die schnellere aus eingestellter Uhr und
 * genutzter Zeit.
 *
 * Eingaben: beendete Partie; `nachUhr` (Einstellung „immer nach der eingestellten Uhr“).
 * Beispiel: Klassisch 30 + 20, 25 eigene Züge in zusammen 3 Minuten → 7,2 s je Zug, 4,8 Minuten
 * auf 40 Züge → „blitz“. Mit `nachUhr` → „classical“.
 * Sonderfälle: ohne Uhr oder mit weniger als 20 eigenen Zügen die Klasse der Uhr; eine
 * Zeitüberschreitung nutzt die ganze Zeit, die Klasse bleibt dann die eingestellte.
 */
export function zeitklasseNachGenutzterZeit(partie: Partie, nachUhr = false): Wertungstempo {
  const eingestellt = wertungstempo(partie.einstellung.uhr);
  const bilanz = nachUhr ? null : zeitbilanz(partie);
  if (!bilanz || bilanz.eigeneZuege < MINDESTZUEGE_GENUTZTE_ZEIT) return eingestellt;
  const dauerMs = (bilanz.genutztMs / bilanz.eigeneZuege) * ZUEGE_JE_PARTIE;
  const genutzt = wertungstempo({ grundzeitMs: dauerMs, zuschlagMs: 0 });
  return WERTUNGSTEMPI.indexOf(genutzt) < WERTUNGSTEMPI.indexOf(eingestellt)
    ? genutzt
    : eingestellt;
}

/**
 * Die Zeitklasse, in der die Partie zählt: die am Ende festgelegte, sonst die der Uhr (Partien
 * von vor 0.3, ungewertete, laufende).
 * Beispiel: 30 + 20 mit Vermerk „blitz“ → „blitz“; 3 + 2 ohne Vermerk → „blitz“.
 */
export function tempoDerPartie(partie: Pick<Partie, "einstellung" | "zeitklasse">): Wertungstempo {
  return partie.zeitklasse ?? wertungstempo(partie.einstellung.uhr);
}

/**
 * Die Partie mit festgelegter Zeitklasse (nur gewertete mit Uhr; ein Vermerk bleibt, wie er ist).
 * Warum am Ende festlegen: Ändert der Leser später die Einstellung, bleibt jede alte Partie dort,
 * wo sie gezählt hat.
 */
export function mitZeitklasse(partie: Partie, nachUhr: boolean): Partie {
  if (partie.zeitklasse || !partie.ende || !partie.einstellung.gewertet) return partie;
  if (!partie.einstellung.uhr) return partie;
  return { ...partie, zeitklasse: zeitklasseNachGenutzterZeit(partie, nachUhr) };
}
