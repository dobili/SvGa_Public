/**
 * Röntgentrainer und Werkzeug „Röntgen“ zählen dieselben Drohungen (Befund der Prüfrunde
 * 24.12.2026): Der Trainer verweist auf das Werkzeug, bei Abb. 9.3 nannte er zwei Drohungen,
 * das Werkzeug keine. Regel: Kapitel 1, Schach-Röntgen-Regel, Frage 3.
 */
import { describe, expect, it } from "vitest";
import { roentgen } from "../analyse/k1-roentgen";
import { alleAbbildungen } from "../schach/buchabbildungen.testhilfe";
import { stellungAusFen } from "../schach/stellung";
import { roentgenaufgabe } from "./roentgentrainer";

/** Zeilen des Werkzeugs ohne den Sammelsatz „und n weitere“. */
const HOECHSTENS_GENANNT = 6;

describe("Röntgentrainer", () => {
  it("nennt so viele Drohungen wie das Werkzeug an derselben Abbildung", () => {
    let verglichen = 0;
    for (const abbildung of alleAbbildungen()) {
      const stellung = stellungAusFen(abbildung.fen);
      if (!stellung.ok) continue;
      const aufgabe = roentgenaufgabe({ nummer: abbildung.id, kapitel: abbildung.kapitel, stellung: stellung.wert });
      if (!aufgabe) continue;
      const zeilen =
        roentgen(stellung.wert, aufgabe.eigen)?.befunde.find((b) => b.kennung === "drohungen")
          ?.zeilen ?? [];
      const genannt = zeilen.filter((z) => z.includes(" droht ")).length;
      expect(genannt, abbildung.id).toBe(Math.min(HOECHSTENS_GENANNT, aufgabe.drohende.length));
      verglichen += 1;
    }
    expect(verglichen).toBeGreaterThan(100);
  });
});
