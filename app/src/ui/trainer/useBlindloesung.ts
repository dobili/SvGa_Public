/**
 * Zustand einer Aufgabe „Blind ziehen“: gespielte Züge, Meldung und ob blind gelöst.
 *
 * Rolle im Gesamtbild: Rechenteil von BlindZiehen.tsx, getrennt von der Darstellung. Jeder Zug
 * wird gelesen (training/blindzuege.ts, leseBlindzug) und geprüft wie im Taktiktrainer
 * (pruefeTaktikzug); die Antwort der Gegenseite kommt in die Zugfolge. Blind gelöst ist die
 * Aufgabe nur ohne Fehlversuch und ohne Blick aufs Brett.
 * Abhängigkeiten: training/blindzuege.ts, training/taktiktrainer.ts, training/uebungsaufgabe.ts.
 */
import { useState } from "react";
import { leseBlindzug, type Blindaufgabe } from "../../training/blindzuege";
import { pruefeTaktikzug } from "../../training/taktiktrainer";
import { stellungNach } from "../../training/uebungsaufgabe";
import type { Runde } from "./useRunde";

/** Was nach dem letzten Prüfen unter der Eingabe steht. */
export type Blindmeldung =
  | "unmoeglich"
  | "mehrdeutig"
  | "falsch"
  | { readonly antwort: string; readonly farbe: "w" | "b" }
  | null;

/** Die Seite, die in der FEN am Zug ist. Beispiel: „… b - - 0 1“ → „b“. */
export function amZug(fen: string): "w" | "b" {
  return fen.split(" ")[1] === "b" ? "b" : "w";
}

/**
 * Der Ablauf einer Aufgabe ohne Brett.
 *
 * Eingaben: Aufgabe und Runde. Ausgabe: Züge, aktuelle Stellung, Meldung, ob Fehler, Hilfe oder
 * Lösung im Spiel waren, und die Handlungen prüfen, Hilfe (Brett zeigen) und Lösung zeigen.
 * Beispiel: Grundreihenmatt, Eingabe „Td8“ → gelöst, die Runde zählt die Aufgabe richtig.
 * Sonderfall: Ein unmöglicher oder mehrdeutiger Zug zählt nicht als Fehler (wie ein Zug, den das
 * Brett nicht annimmt); nur ein möglicher, aber falscher Zug.
 */
export function useBlindloesung(aufgabe: Blindaufgabe, runde: Runde) {
  const { zugaufgabe } = aufgabe;
  const [zuege, setzeZuege] = useState<readonly string[]>([]);
  const [meldung, setzeMeldung] = useState<Blindmeldung>(null);
  const [fehler, setzeFehler] = useState(false);
  const [hilfe, setzeHilfe] = useState(false);
  const [gezeigt, setzeGezeigt] = useState(false);
  const fen = stellungNach(zugaufgabe.fen, zuege);
  const pruefe = (text: string) => {
    const gelesen = leseBlindzug(fen, text);
    if (gelesen.art === "leer") return;
    if (gelesen.art !== "zug") return setzeMeldung(gelesen.art);
    const pruefung = pruefeTaktikzug(zugaufgabe, zuege, gelesen.san);
    if (pruefung.art === "falsch") {
      setzeFehler(true);
      return setzeMeldung("falsch");
    }
    const gegner = amZug(fen) === "w" ? "b" : "w";
    setzeZuege([...zuege, gelesen.san, ...(pruefung.antwort ? [pruefung.antwort] : [])]);
    setzeMeldung(pruefung.antwort ? { antwort: pruefung.antwort, farbe: gegner } : null);
    if (pruefung.art === "geloest") runde.beantworte(!fehler && !hilfe);
  };
  const zeigeLoesung = () => {
    setzeGezeigt(true);
    setzeZuege(zugaufgabe.linien[0] ?? []);
    setzeMeldung(null);
    runde.beantworte(false);
  };
  return {
    zuege,
    fen,
    meldung,
    fehler,
    hilfe,
    gezeigt,
    pruefe,
    zeigeLoesung,
    nimmHilfe: () => setzeHilfe(true),
  };
}
