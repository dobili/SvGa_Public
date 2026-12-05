/**
 * Hilfe für die Tests der eigenen Eröffnungsabweichungen (Funktion B): Quellen aus den echten
 * Kapiteln 2 und 3 und Partien aus Zugfolgen. Kein „test“ im Namen, damit Vitest die Datei nicht
 * als Testdatei sammelt.
 */
import { ladeKapitel } from "../schach/buchabbildungen.testhilfe";
import { baueEroeffnungsindex } from "../schach/eroeffnungsindex";
import type { Abweichungsquellen } from "./eroeffnungsabweichung";
import { neuePartie, ziehe, type Partie, type Partieeinstellung } from "./partie";

const KAPITEL = [ladeKapitel(2), ladeKapitel(3)];

/** Index und Abbildungen der Kapitel 2 und 3, einmal gebaut. */
export const QUELLEN: Abweichungsquellen = {
  index: baueEroeffnungsindex(KAPITEL),
  abbildungen: KAPITEL.flatMap((k) => k.abbildungen),
};

export const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Einstellung einer Partie gegen die Engine aus der Grundstellung. */
function einstellung(farbe: "white" | "black", zusatz: Partial<Partieeinstellung>) {
  return {
    startFen: GRUNDSTELLUNG,
    eigeneFarbe: farbe,
    stufe: 2,
    stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
    uhr: null,
    ruecknahmeErlaubt: false,
    abbildung: null,
    gegner: "engine",
    bot: null,
    hilfen: { symbole: false, werkzeuge: false },
    gewertet: false,
    eroeffnung: null,
    ...zusatz,
  } satisfies Partieeinstellung;
}

/**
 * Eine Partie aus Zügen (englische Kurznotation, durch Leerzeichen getrennt); der Leser spielt
 * `farbe`, die andere Seite die Engine.
 * Beispiel: partieAus("e4 e5 Nf3", "white") → drei Halbzüge, Weiß als Leser.
 */
export function partieAus(
  zuege: string,
  farbe: "white" | "black",
  id = "p1",
  begonnen = "2026-12-01T10:00:00.000Z",
  zusatz: Partial<Partieeinstellung> = {},
): Partie {
  let partie: Partie | null = neuePartie(einstellung(farbe, zusatz), id, begonnen);
  for (const [i, san] of zuege.split(" ").entries()) {
    const weiss = i % 2 === 0;
    const leser = zusatz.importiert !== undefined || weiss === (farbe === "white");
    const von = leser ? "leser" : "engine";
    partie = partie ? ziehe(partie, { san, von, quelle: von, fehler: null, verlust: 0 }) : null;
  }
  if (!partie) throw new Error(`Partie nicht spielbar: ${zuege}`);
  return partie;
}
