/**
 * Tests der vorläufigen Wertung (spiel/wertungsanfang.ts): Eine glückliche erste Partie pendelt
 * sich ein, ab der elften Partie gilt der Elo-Schritt, nach mehr als sechs Monaten Pause beginnt
 * der Anfang neu, und gespeicherte Verläufe werden beim Laden nachgerechnet (Befund und Wunsch
 * des Autors, 18.12.2026).
 */
import { describe, expect, it } from "vitest";
import type { Partieeintrag } from "../speicher/partien";
import {
  mitGewerteterPartie,
  nachgerechnet,
  staerkeDerPartie,
  type Wertungspunkt,
} from "./wertung";
import {
  abschnittSeitPause,
  ANFANGSPARTIEN,
  istVorlaeufig,
  NEUANFANG_NACH_TAGEN,
} from "./wertungsanfang";
import { eintrag, mitFehlern } from "./wertung.testhilfe";

const TAG_MS = 24 * 60 * 60 * 1000;

/** ISO-Zeit `tage` Tage nach dem 1.1.2026. */
function zeitNach(tage: number): string {
  return new Date(Date.parse("2026-01-01T10:00:00.000Z") + tage * TAG_MS).toISOString();
}

/** Spielt die Einträge der Reihe nach, wie die App sie nach der Auswertung bucht. */
function gespielt(eintraege: readonly Partieeintrag[]): readonly Wertungspunkt[] {
  let verlauf: readonly Wertungspunkt[] = [];
  const partien: Partieeintrag[] = [];
  for (const e of eintraege) {
    partien.unshift(e);
    verlauf = mitGewerteterPartie(verlauf, e, partien);
  }
  return verlauf;
}

describe("vorläufige Wertung", () => {
  const stark = eintrag("glueck", "white");
  const schwach = (id: string, tag: number) =>
    mitFehlern(eintrag(id, "white", {}, zeitNach(tag)), 0.25);

  it("eine glückliche erste Partie pendelt sich nach wenigen Partien ein", () => {
    const hoch = staerkeDerPartie(stark)?.white.spielstaerke ?? 0;
    const niedrig = staerkeDerPartie(schwach("s0", 0))?.white.spielstaerke ?? 0;
    expect(hoch - niedrig).toBeGreaterThan(500);
    const verlauf = gespielt([stark, schwach("s1", 1), schwach("s2", 2), schwach("s3", 3)]);
    expect(verlauf).toHaveLength(4);
    const zuletzt = verlauf.at(-1)?.wertung ?? 0;
    // Bis 0.3.225 wäre sie nach drei Siegen gegen Schwächere fast beim Startwert geblieben.
    expect(zuletzt).toBeLessThan(hoch - (hoch - niedrig) / 2);
    expect(zuletzt).toBeGreaterThan(niedrig - 100);
  });

  it("ab der elften Partie gilt der Elo-Schritt: die Wertung springt nicht mehr", () => {
    const anfang = [stark, ...Array.from({ length: 9 }, (_, i) => schwach(`a${i}`, i + 1))];
    const zehn = gespielt(anfang);
    expect(istVorlaeufig(zehn)).toBe(false);
    const elf = mitGewerteterPartie(zehn, eintrag("elf", "white", {}, zeitNach(11)));
    const schritt = (elf.at(-1)?.wertung ?? 0) - (zehn.at(-1)?.wertung ?? 0);
    expect(Math.abs(schritt)).toBeLessThanOrEqual(20);
  });

  it("nach mehr als sechs Monaten Pause beginnt der Anfang von vorn", () => {
    const anfang = Array.from({ length: ANFANGSPARTIEN }, (_, i) => schwach(`v${i}`, i));
    const vorher = gespielt(anfang);
    expect(istVorlaeufig(vorher)).toBe(false);
    const spaet = eintrag(
      "zurueck",
      "white",
      {},
      zeitNach(ANFANGSPARTIEN + NEUANFANG_NACH_TAGEN + 1),
    );
    const danach = mitGewerteterPartie(vorher, spaet, [spaet]);
    expect(abschnittSeitPause(danach)).toHaveLength(1);
    expect(istVorlaeufig(danach)).toBe(true);
    // Neu aus den Zügen der Rückkehr: viel stärker gespielt, viel höhere Wertung.
    expect((danach.at(-1)?.wertung ?? 0) - (vorher.at(-1)?.wertung ?? 0)).toBeGreaterThan(300);
    // Knapp unter sechs Monaten bleibt alles beim Elo-Schritt.
    const frueh = eintrag(
      "frueh",
      "white",
      {},
      zeitNach(ANFANGSPARTIEN + NEUANFANG_NACH_TAGEN - 2),
    );
    expect(istVorlaeufig(mitGewerteterPartie(vorher, frueh))).toBe(false);
  });

  it("gespeicherte Verläufe nach der alten Regel werden nachgerechnet", () => {
    const eintraege = [stark, schwach("n1", 1), schwach("n2", 2)];
    const neu = gespielt(eintraege);
    // Alte Regel: Startwert der glücklichen Partie, danach kaum bewegt.
    const alt = neu.map((p) => ({ ...p, wertung: 2800 }));
    expect(nachgerechnet(alt, eintraege).map((p) => p.wertung)).toEqual(neu.map((p) => p.wertung));
    // Ohne gespeicherte Partien gibt es keine Züge: Der Verlauf bleibt, wie er war.
    expect(nachgerechnet(alt, [])).toEqual(alt);
  });
});
