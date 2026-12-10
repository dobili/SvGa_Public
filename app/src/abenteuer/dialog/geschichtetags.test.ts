/**
 * Test zu tagsAus (geschichte.ts): Mehrfache `#gehe` und `#stelle` einer Zeile kommen mit „;“
 * verbunden an (Held und Gegenüber setzen sich in derselben Zeile ans Brett, 9.12.2026).
 */
import { describe, expect, it } from "vitest";
import { tagsAus } from "./geschichte";

describe("Mehrfache Tags", () => {
  it("verbindet zwei #stelle einer Zeile", () => {
    const tags = tagsAus(["stelle:held>7,8>sitzt:rechts", "stelle:victor>10,8>sitzt:links"]);
    expect(tags.stelle).toBe("held>7,8>sitzt:rechts;victor>10,8>sitzt:links");
  });

  it("überschreibt andere Tags wie bisher", () => {
    expect(tagsAus(["sprecher:juno", "sprecher:mira"]).sprecher).toBe("mira");
  });
});
