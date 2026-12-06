/**
 * Messlauf Kartenwert (Balance, Wunsch des Autors 6.12.2026: Deck für 5 Karten, bis zu 3 gleiche,
 * Refresh): Was bringen mehrere Zweite Chancen im Clubkampf? Der echte Clubchef spielt gegen einen
 * menschlichen Bot in Lesestärke E; der Leser darf N-mal einen Zug zurücknehmen.
 *
 * Warum: Mit dem neuen Deck passen 3 Zweite Chancen und ein Refresh in eine Partie, also bis zu
 * 6 Rücknahmen statt bisher höchstens 3. Ob das den Clubkampf zu leicht macht, zeigt der Vergleich
 * N = 0, 3, 6 an derselben Saat. Zweite Chance ist die stärkste Karte, die sich vervielfachen
 * lässt (leicht, für 20 Münzen in fast jedem Laden); Flüstern und Mentor-Zug wirken ähnlich.
 *
 * Annahme (obere Schranke): Der Leser erkennt jeden groben Fehler, sobald die Antwort des Gegners
 * auf dem Brett steht (Verlust ab RUECKNAHME_AB Bauern gegenüber der Stellung vor seinem Zug,
 * Tiefe BEWERTUNG_TIEFE), und nimmt ihn mit der Karte zurück. Danach zieht sein Bot neu; wählt er
 * denselben Zug, bleibt es dabei. Echte Leser erkennen weniger, die Karte bringt also eher weniger.
 *
 * Rolle im Gesamtbild: Kein Test der Prüfkette (vitest.messung.config.ts). Ablauf, Gegner und
 * Leser wie wegsperren.messung.ts (begegnungsmessung.testhilfe.ts).
 * Aufruf (im Ordner app/, nie zwei Läufe zugleich):
 *   KARTENWERT=ironwood.clubkampf KARTENWERT_E=800 KARTENWERT_CHANCEN=0,3,6 KARTENWERT_PARTIEN=12 \
 *     npx vitest run --config vitest.messung.config.ts src/abenteuer/kartenwert.messung.ts
 * Ergebnis nach buch/arbeit/kartenwert/ (nur lokal), dazu eine Zeile je N in der Ausgabe.
 * Abhängigkeiten: begegnungsmessung.testhilfe.ts, engine/nodeEngine.testhilfe.ts,
 * engine/messung/maia-node.testhilfe.ts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { EngineDienst } from "../engine/engineDienst";
import { maiaNode } from "../engine/messung/maia-node.testhilfe";
import { spieler } from "../engine/messung/messspieler.testhilfe";
import { nodeEngine } from "../engine/nodeEngine.testhilfe";
import { wertFuer } from "../engine/fallenurteil";
import type { Stufennummer } from "../engine/stufen";
import { leserAmZug, neuePartie, stellungen, type Partie } from "../spiel/partie";
import { ausgangAus } from "./anbindung/partieergebnis";
import {
  ausgangAusWert,
  bewerte,
  einstellungDer,
  fertig,
  halbzug,
  LESER,
  WURZEL,
  zufallsquelle,
  zugprofil,
} from "./begegnungsmessung.testhilfe";

/** Ab so vielen Bauern Verlust nimmt der Leser zurück (grober Fehler wie beim Schutzengel, R29a). */
const RUECKNAHME_AB = 2;
/** Schnelle Bewertung je eigenem Zug: Tiefe und Zeit. */
const BEWERTUNG_TIEFE = 8;
const BEWERTUNG_MS = 400;
const STANDARD_PARTIEN = 12;

const kennung = process.env.KARTENWERT ?? "ironwood.clubkampf";
const lesestaerke = Number(process.env.KARTENWERT_E ?? 800);
const partienZahl = Number(process.env.KARTENWERT_PARTIEN ?? STANDARD_PARTIEN);
const chancenListe = (process.env.KARTENWERT_CHANCEN ?? "0,3,6").split(",").map(Number);
const ordner = process.env.KARTENWERT_ZIEL ?? join(WURZEL, "buch", "arbeit", "kartenwert");

/** Schnelle Bewertung aus Sicht des Lesers. */
async function schnellwert(engine: EngineDienst, lauf: Partie): Promise<number> {
  const fen = stellungen(lauf).at(-1) ?? "";
  const b = await engine.bewerte(fen, BEWERTUNG_MS, 1, { art: "tiefe", tiefe: BEWERTUNG_TIEFE });
  const wert = b.varianten[0]?.wert;
  return wert ? wertFuer(wert, lauf.einstellung.eigeneFarbe) : 0;
}

/** Ergebnis einer Partie mit Zweiten Chancen. */
interface Kartenpartie {
  readonly saat: number;
  readonly chancen: number;
  readonly genutzt: number;
  readonly ausgang: string;
}

/** Spielt eine ganze Partie; der Leser nimmt bis zu `chancen` grobe Fehler zurück. */
async function spieleMitChancen(
  engine: EngineDienst,
  saat: number,
  chancen: number,
  leserBot: string,
  maia: { laufzeit: ReturnType<typeof maiaNode> },
): Promise<Kartenpartie> {
  const { einstellung } = einstellungDer(kennung, lesestaerke, saat, {});
  const zufall = zufallsquelle(saat);
  const letzte: { leser: Stufennummer | null; gegner: Stufennummer | null } = {
    leser: null,
    gegner: null,
  };
  const gegner = zugprofil(einstellung, maia, saat);
  const leser = spieler(`@${leserBot}*`);
  let lauf = neuePartie(einstellung, `kartenwert-${saat}`, new Date().toISOString());
  if (!lauf) throw new Error("Startstellung nicht spielbar");
  let rest = chancen;
  let vorDemZug: { lauf: Partie; wert: number } | null = null;
  while (!fertig(lauf, null)) {
    if (rest > 0 && leserAmZug(lauf)) {
      const wert = await schnellwert(engine, lauf);
      if (vorDemZug && vorDemZug.wert - wert >= RUECKNAHME_AB) {
        lauf = vorDemZug.lauf;
        rest -= 1;
        vorDemZug = null;
        continue;
      }
      vorDemZug = { lauf, wert };
    }
    const weiter = await halbzug(engine, lauf, leser, gegner, letzte, zufall, saat);
    if (!weiter) throw new Error(`Kein Zug in ${stellungen(lauf).at(-1)}`);
    lauf = weiter;
  }
  const schluss =
    lauf.ende === null
      ? await bewerte(engine, stellungen(lauf).at(-1) ?? "", einstellung.eigeneFarbe)
      : null;
  const ausgang = schluss !== null ? ausgangAusWert(null, schluss) : ausgangAus(lauf);
  return { saat, chancen, genutzt: chancen - rest, ausgang };
}

describe(`Kartenwert ${kennung} gegen Lesestärke ${lesestaerke}`, () => {
  const bots = LESER[lesestaerke];
  if (!bots) throw new Error(`Unbekannte Lesestärke: E = ${lesestaerke}`);
  const engine = nodeEngine();
  afterAll(() => engine.beendeEngine());

  it(`${partienZahl} Partien je Zahl der Zweiten Chancen`, async () => {
    const maia = { laufzeit: maiaNode() };
    const partien: Kartenpartie[] = [];
    mkdirSync(ordner, { recursive: true });
    const datei = join(ordner, `${kennung}-E${lesestaerke}.json`);
    for (let n = 1; n <= partienZahl; n += 1) {
      const leser = bots[(n - 1) % bots.length] ?? "";
      for (const chancen of chancenListe) {
        partien.push(await spieleMitChancen(engine, n, chancen, leser, maia));
        writeFileSync(datei, JSON.stringify({ kennung, lesestaerke, partien }, null, 1));
      }
    }
    for (const chancen of chancenListe) {
      const je = partien.filter((p) => p.chancen === chancen);
      const zahl = (a: string) => je.filter((p) => p.ausgang === a).length;
      const genutzt = je.reduce((s, p) => s + p.genutzt, 0) / Math.max(1, je.length);
      console.log(
        `${kennung} E=${lesestaerke} N=${chancen}: Sieg ${zahl("sieg")}, Remis ${zahl("remis")}, ` +
          `Niederlage ${zahl("niederlage")}, genutzt im Mittel ${genutzt.toFixed(1)}`,
      );
    }
    expect(partien.length).toBe(partienZahl * chancenListe.length);
  });
});
