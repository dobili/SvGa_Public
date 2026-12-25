/**
 * Testdaten für das Bild zum Teilen: die Spieldaten aus inhalte/abenteuer und zwei echte
 * Mattpartien als Partieergebnis.
 *
 * Rolle im Gesamtbild: gemeinsame Grundlage der Tests in diesem Ordner. Die Partien: Morphys
 * Opernpartie (Paris 1858, 17 Züge, Weiß setzt matt) und das Narrenmatt (Schwarz setzt im
 * zweiten Zug matt).
 * Abhängigkeiten: inhalte/abenteuer (Orte, Begegnungen, Gegner, Runden), schnittstelle/partie.ts.
 */
import begegnungen from "../../../../inhalte/abenteuer/begegnungen.json";
import gegner from "../../../../inhalte/abenteuer/gegner.json";
import orte from "../../../../inhalte/abenteuer/orte.json";
import runden from "../../../../inhalte/abenteuer/runden.json";
import type { Color } from "chessops/types";
import type { Partieergebnis } from "../schnittstelle/partie";
import type { Plandaten } from "./teilbildplan";

/** Die echten Spieldaten, soweit der Plan sie braucht. */
export const DATEN = {
  orte: orte.orte,
  begegnungen: begegnungen.begegnungen,
  gegner: gegner.gegner,
  runden: runden.runden,
} as unknown as Plandaten;

/** Morphys Opernpartie: 17 Züge, 33 Halbzüge, Matt durch Weiß. */
export const OPERNPARTIE =
  "1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 " +
  "9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 " +
  "15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0";
export const OPERNPARTIE_HALBZUEGE = 33;
export const OPERNPARTIE_SCHLUSS = "1n1Rkb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5 b k - 1 17";

/** Narrenmatt: Schwarz setzt im zweiten Zug matt. */
export const NARRENMATT = "1. f3 e5 2. g4 Qh4# 0-1";

/**
 * Ein Partieergebnis für die Tests: Sieg durch Matt, wenn nichts anderes gesagt ist.
 * Beispiel: sieg("mapleFalls.clubkampf", OPERNPARTIE, "white").
 */
export function sieg(
  begegnung: string,
  pgn: string,
  sieger: Color,
  mehr: Partial<Partieergebnis> = {},
): Partieergebnis {
  return {
    kennung: `${begegnung}#t1`,
    ausgang: "sieg",
    ende: { art: "matt", sieger },
    pgn,
    halbzuege: OPERNPARTIE_HALBZUEGE,
    ...mehr,
  } as Partieergebnis;
}
