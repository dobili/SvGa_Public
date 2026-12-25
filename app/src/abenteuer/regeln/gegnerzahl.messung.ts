/**
 * Messlauf Gegnerzahl (Vorschlag Startwertung, Abschnitt 3 d): Was ändert sich für Leser von 600 bis
 * 2200, wenn das Abenteuer mit der gemessenen Stärke der Stufen rechnet und starke Gegner so
 * einstellt? Rechnung, keine Partien: Die Stärke der Stufen kommt aus der Messung der App
 * (engine/botstaerke.ts), dazwischen gleichmäßig. Ausgang nach der Elo-Formel, ohne Remis.
 *
 * Eine Reise: 60 gezählte Partien, davon 44 gegen Straße und Club (Z = A − 150 bis A + 50), in
 * jedem der acht Clubs die Pflichtpartie (E + 80 + 30 · n) und eine Partie gegen den Clubchef.
 * Start: `npx vitest run --config vitest.messung.config.ts src/abenteuer/regeln/gegnerzahl.messung.ts`
 */
import { it } from "vitest";
import { staerkeDerStufe } from "../../engine/botstaerke";
import type { Stufennummer } from "../../engine/stufen";
import { erwartung } from "../../spiel/wertung";
import { festerZufall } from "../../training/zufall";
import { leererAbenteuerstand } from "./spielstand";
import { nachStoryPartie } from "./wertung";

const LAEUFE = 1000;
const CLUBS = 8;
const JE_CLUB = 5.5;
const SPIELER = [
  [600, 600],
  [800, 800],
  [1000, 1000],
  [1200, 1200],
  [1400, 1400],
  [1600, 1500],
  [1800, 1500],
  [1800, 1800],
  [2000, 1500],
  [2200, 1500],
  [2000, 2000],
  [2200, 2000],
] as const;

interface Regel {
  readonly name: string;
  readonly zaehltGemessen: boolean;
  readonly stelltEin: boolean;
  /** Ab diesem E sinkt der Vorsprung der Clubchefs, 500 darüber ist er halb; null: gar nicht. */
  readonly halbAb: number | null;
}
const REGELN: readonly Regel[] = [
  { name: "heute", zaehltGemessen: false, stelltEin: false, halbAb: null },
  { name: "überall zählen", zaehltGemessen: true, stelltEin: false, halbAb: null },
  { name: "und einstellen", zaehltGemessen: true, stelltEin: true, halbAb: null },
  { name: "Vorsprung ab 1600", zaehltGemessen: true, stelltEin: true, halbAb: 1600 },
  { name: "ab 1500, E 1600", zaehltGemessen: false, stelltEin: true, halbAb: 1600 },
  { name: "ab 1500, E 1300", zaehltGemessen: false, stelltEin: true, halbAb: 1300 },
  { name: "gebaut (E 1400)", zaehltGemessen: false, stelltEin: true, halbAb: 1400 },
  { name: "ab 1500, E 1100", zaehltGemessen: false, stelltEin: true, halbAb: 1100 },
];

function wirklich(z: number, maia: boolean): number {
  const s = Math.min(10, Math.max(1, z / 300));
  const unten = Math.min(9, Math.floor(s)) as Stufennummer;
  const a = staerkeDerStufe(unten, "rapid", maia);
  return a + (s - unten) * (staerkeDerStufe((unten + 1) as Stufennummer, "rapid", maia) - a);
}
const spielt = (z: number, r: Regel, maia: boolean) =>
  r.stelltEin && z >= 1500 ? z : wirklich(z, maia);
const vorsprung = (v: number, e: number, r: Regel) =>
  r.halbAb === null ? v : v * (1 - 0.5 * Math.min(1, Math.max(0, (e - r.halbAb) / 500)));

function reise(wahr: number, start: number, r: Regel, maia: boolean, lauf: number) {
  const zufall = festerZufall(lauf);
  let stand = { ...leererAbenteuerstand(new Date(0), "Kim", null, false), wertung: start };
  stand = { ...stand, eingangswertung: start };
  const chef: number[] = [];
  const verlauf: number[] = [];
  let siege = 0;
  let n = 0;
  const spiele = (z: number) => {
    const echt = spielt(z, r, maia);
    const chance = erwartung(wahr, echt);
    const sieg = zufall() < chance;
    const zahl = r.zaehltGemessen ? echt : r.stelltEin && z >= 1500 ? echt : z;
    stand = nachStoryPartie(stand, zahl, sieg ? "sieg" : "niederlage", []);
    verlauf.push(stand.wertung);
    return chance;
  };
  for (let club = 1; club <= CLUBS; club++) {
    for (; n < club * JE_CLUB; n++) siege += spiele(stand.wertung - 150 + zufall() * 200);
    const e = () => Math.max(stand.eingangswertung, stand.wertung - 200);
    spiele(e() + vorsprung(80 + 30 * club, e(), r));
    chef.push(spiele(e() + vorsprung(160 + 60 * club, e(), r)));
  }
  return { chef, verlauf, alltag: siege / n };
}

it("rechnet Reisen je Leser und Regel", () => {
  for (const maia of [false, true]) {
    console.log(maia ? "\nMIT MAIA" : "\nOHNE MAIA");
    for (const [wahr, start] of SPIELER) {
      for (const r of REGELN) {
        const alle = Array.from({ length: LAEUFE }, (_, i) => reise(wahr, start, r, maia, i + 1));
        const m = (f: (x: (typeof alle)[number]) => number) =>
          alle.reduce((a, x) => a + f(x), 0) / alle.length;
        const p = (x: number) => `${Math.round(x * 100)} %`.padStart(5);
        console.log(
          `${wahr} (Start ${start})`.padEnd(18),
          r.name.padEnd(19),
          `A nach 5/20/60: ${[4, 19, 59].map((i) => Math.round(m((x) => x.verlauf[i] ?? 0))).join(" / ")}`.padEnd(
            38,
          ),
          `Straße ${p(m((x) => x.alltag))}`,
          `Chef 1/4/8 ${[0, 3, 7].map((i) => p(m((x) => x.chef[i] ?? 0))).join(" ")}`,
        );
      }
    }
  }
});
