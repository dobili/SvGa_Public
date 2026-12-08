// Tests der Startsprache ohne gemerkte Wahl (src/app/sprachwahl.ts, englische Buchdomain 8.12.2026).
import { describe, expect, it } from "vitest";
import { ENGLISCHE_BUCHDOMAIN, ohneWahl } from "./sprachwahl";

describe("ohneWahl", () => {
  it("startet auf der englischen Buchdomain auf Englisch", () => {
    expect(ohneWahl(ENGLISCHE_BUCHDOMAIN)).toBe("en");
  });

  it("nimmt sonst nur fertige Sprachen, also Deutsch", () => {
    expect(ohneWahl("schach-von-grund-auf.com")).toBe("de");
    expect(ohneWahl("chessfare.com")).toBe("de");
  });
});
