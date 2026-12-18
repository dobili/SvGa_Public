/**
 * Testhilfe der Wertung: beendete, ausgewertete Partien aus der Breyer-Variante (spiel/wertung.ts,
 * spiel/wertungsanfang.ts). Mit `fehler` verliert der Leser je eigenem Zug so viele Bauern, damit
 * Partien verschiedener Stärke entstehen.
 */
import type { Partieeintrag } from "../speicher/partien";
import { leserzug, neuePartie, ziehe, type Partie, type Partieeinstellung } from "./partie";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/** Spanisch, Breyer-Variante bis 20. Lg5: 39 Halbzüge, genug für die Schätzung beider Seiten. */
const BREYER =
  "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 Nbd2 Bb7 Bc2 Re8 Nf1 Bf8 Ng3 g6 a4 c5 d5 c4 Bg5 h6 Be3 Nc5 Qd2 h5 Bg5".split(
    " ",
  );

export const EINSTELLUNG: Partieeinstellung = {
  startFen: GRUNDSTELLUNG,
  eigeneFarbe: "white",
  stufe: 3,
  stufenJePhase: { eroeffnung: 3, mittelspiel: 3, endspiel: 3 },
  uhr: null,
  ruecknahmeErlaubt: true,
  abbildung: null,
  eroeffnung: null,
  gegner: "engine",
  bot: null,
  // Seit 0.2.126 trägt jede neue Partie gegen die eigene Stufe einen Stil (spielt mit Zusatzfehlern).
  stilname: "universell",
  hilfen: { symbole: true, werkzeuge: true },
  gewertet: true,
};

/** Eine beendete, ausgewertete Partie (alle Werte 0: beide Seiten spielen fehlerfrei). */
export function eintrag(
  id: string,
  sieger: "white" | "black" | null,
  einstellung: Partial<Partieeinstellung> = {},
  zeit = "2026-10-17T08:00:00.000Z",
): Partieeintrag {
  const neu = neuePartie({ ...EINSTELLUNG, ...einstellung }, id, zeit);
  const gespielt = BREYER.reduce<Partie | null>((p, z) => (p ? ziehe(p, leserzug(z)) : null), neu);
  if (!gespielt) throw new Error("Zug geht nicht");
  const ende = sieger ? { art: "aufgabe" as const, sieger } : { art: "material" as const };
  const partie = { ...gespielt, ende };
  const werte = partie.zuege.map(() => 0).concat([0]);
  return { partie, werte, beste: werte.map(() => ""), abstaende: [], varianten: [] };
}

/**
 * Dieselbe Partie mit Fehlern des Lesers (Weiß): Nach jedem eigenen Zug steht er um `verlust`
 * Bauern schlechter. Beispiel: 0,25 → nach 20 Zügen 5 Bauern weniger, eine deutlich schwächere
 * Schätzung als die fehlerfreie Partie.
 */
export function mitFehlern(e: Partieeintrag, verlust: number): Partieeintrag {
  const werte = e.werte.map((_, stelle) => -verlust * Math.ceil(stelle / 2));
  return { ...e, werte };
}
