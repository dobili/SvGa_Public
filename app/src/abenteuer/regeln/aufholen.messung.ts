/**
 * Messlauf Aufholmodus der Abenteuerwertung (Regelwerk R2b, Wunsch des Autors, 8.12.2026): druckt
 * je Spielertyp, nach wie vielen gezählten Partien A die wahre Stärke erstmals auf ±100 trifft,
 * mit und ohne Aufholmodus (Modell in aufholen.testhilfe.ts). Start:
 * `npx vitest run --config vitest.messung.config.ts src/abenteuer/regeln/aufholen.messung.ts`
 */
import { it } from "vitest";
import { messe, SPIELERTYPEN } from "./aufholen.testhilfe";

const NACHKOMMA = 1;

it("misst den Aufholmodus je Spielertyp", () => {
  for (const typ of SPIELERTYPEN) {
    for (const aufholen of [false, true]) {
      const m = messe(typ, aufholen);
      console.log(
        [
          typ.name.padEnd(40),
          aufholen ? "mit " : "ohne",
          `Median ${m.median}`,
          `Mittel ${m.mittel.toFixed(NACHKOMMA)}`,
          `nie ${(m.nie * 100).toFixed(NACHKOMMA)} %`,
          `Abweichung ${m.abweichung.toFixed(0)}`,
          `Streuung ${m.streuung.toFixed(NACHKOMMA)}`,
        ].join(" | "),
      );
    }
  }
});
