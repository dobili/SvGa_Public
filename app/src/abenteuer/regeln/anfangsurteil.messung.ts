/**
 * Messlauf Startwertung (Regelwerk R2c): mittlere Wertung A nach 3, 5 und 10 gezählten Partien,
 * heute und mit dem Urteil aus Startwert, Zügen und Ergebnissen. Rechnung ohne echte Partien: Die
 * Schätzung aus den Zügen streut um die wahre Stärke wie bei Menschen; „vorsichtig“ liegt sie 300 zu
 * niedrig (gegen schwache Gegner, Messung des App-Chats). Gegner Z = A − 150 bis A + 50.
 * Start: `npx vitest run --silent=false --disable-console-intercept --config
 * vitest.messung.config.ts src/abenteuer/regeln/anfangsurteil.messung.ts`
 */
import { it, vi } from "vitest";
import { erwartung } from "../../spiel/wertung";
import { festerZufall } from "../../training/zufall";
import type { Partieergebnis } from "../schnittstelle/partie";
import { mitAnfangspartie, mitAnfangsurteil } from "./anfangsurteil";
import { GEMESSEN_AB, gemesseneStaerke } from "./gemessenestaerke";
import { leererAbenteuerstand } from "./spielstand";
import { nachStoryPartie } from "./wertung";

// Die Schätzung steht hier selbst als Kennzahl; das Mittel und die Spanne bleiben die der App.
vi.mock("../../spiel/elomodell", async (original) => {
  const echt = await original<typeof import("../../spiel/elomodell")>();
  return {
    ...echt,
    schaetzung: (_: string, k: { elo: number }, n: number) => ({
      mitte: k.elo,
      bis: k.elo + (SPANNE[n - 1] ?? 311),
    }),
  };
});
const SPANNE = [737, 570, 477, 430, 395, 370, 350, 335, 322, 311];
const LAEUFE = 600;
const PARTIEN = 10;
const FAELLE = [
  [2200, 1500],
  [2200, 2000],
  [1800, 1500],
  [1500, 1500],
  [1000, 1000],
  [1200, 800],
  [700, 1000],
  [800, 800],
  [600, 600],
] as const;

function lauf(wahr: number, start: number, urteil: boolean, schief: number, nr: number): number[] {
  const zufall = festerZufall(nr);
  const normal = () => Math.sqrt(-2 * Math.log(1 - zufall())) * Math.cos(2 * Math.PI * zufall());
  let stand = { ...leererAbenteuerstand(new Date(0), "Kim", null, false), wertung: start };
  const spielerfehler = normal() * 180;
  const verlauf: number[] = [];
  for (let i = 0; i < PARTIEN; i++) {
    const z = stand.wertung - 150 + zufall() * 200;
    const sieg = zufall() < erwartung(wahr, z < GEMESSEN_AB ? gemesseneStaerke(z) : z);
    const ausgang = sieg ? "sieg" : "niederlage";
    const nachher = nachStoryPartie(stand, z, ausgang, []);
    const ergebnis = { appPartieId: `${i}`, ausgang, gespielteKarten: [], ruecknahmen: 0 };
    const elo = wahr - schief + spielerfehler + normal() * 400;
    stand = urteil
      ? mitAnfangsurteil(
          mitAnfangspartie(stand, nachher, z, ergebnis as unknown as Partieergebnis, null),
          () => ({ n: 30, elo }),
        )
      : nachher;
    verlauf.push(stand.wertung);
  }
  return verlauf;
}

it("rechnet A in den ersten zehn Partien", () => {
  for (const [wahr, start] of FAELLE) {
    for (const [name, urteil, schief] of [
      ["heute", false, 0],
      ["neu", true, 0],
      ["neu, vorsichtig", true, 300],
    ] as const) {
      const alle = Array.from({ length: LAEUFE }, (_, n) =>
        lauf(wahr, start, urteil, schief, n + 1),
      );
      const mittel = (i: number) => alle.reduce((a, v) => a + (v[i] ?? 0), 0) / LAEUFE;
      const m = mittel(9);
      const sd = Math.sqrt(alle.reduce((a, v) => a + ((v[9] ?? 0) - m) ** 2, 0) / LAEUFE);
      console.log(
        `${wahr} (Start ${start})`.padEnd(18),
        name.padEnd(17),
        `nach 3/5/10: ${[2, 4, 9].map((i) => Math.round(mittel(i))).join(" / ")}`.padEnd(34),
        `Streuung nach 10: ${Math.round(sd)}`,
      );
    }
  }
});
