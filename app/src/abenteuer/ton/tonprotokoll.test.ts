/** Tests zu tonprotokoll.ts: Zeile mit Tonstand, höchstens HOECHSTENS Ereignisse. */
import { expect, it } from "vitest";
import { HOECHSTENS, setzeTonstand, tonprotokoll, vermerke } from "./tonprotokoll";

it("hält die letzten Ereignisse mit Zustand, Soll und Laufendem fest", () => {
  setzeTonstand(() => ({ zustand: "running", uhr: 83.21, soll: "riverton", spielt: null }));
  for (let i = 1; i <= HOECHSTENS + 5; i++) vermerke(`Ereignis ${i}`);
  const zeilen = tonprotokoll().split("\n");
  expect(zeilen).toHaveLength(HOECHSTENS);
  expect(zeilen[0]).toContain("Ereignis 6");
  expect(zeilen.at(-1)).toMatch(
    /App \| running 83\.2 s \| \S+ \| soll riverton, spielt nichts \| Ereignis 65$/,
  );
});
