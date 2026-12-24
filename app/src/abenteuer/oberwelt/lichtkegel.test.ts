/** Tests zu lichtkegel.ts: Form des Kegels und des Scheins. */
import { describe, expect, it } from "vitest";
import {
  aufDemDeck,
  kegelhelligkeit,
  maleKegel,
  maleSchein,
  UNTER_DECK,
  unterDeck,
  type Lichtbild,
} from "./lichtkegel";

const WEITE = 62;
const FORM = { reichweite: WEITE, breite: 3, hoehe: 4 };
/** Hellstes Pixel und Ausdehnung (Deckung über 0) eines Lichtbilds, gemessen vom Ursprung. */
function masse({ kante, deckung }: Lichtbild) {
  let [links, rechts, oben, unten] = [0, 0, 0, 0];
  deckung.forEach((d, i) => {
    if (d === 0) return;
    const [x, y] = [(i % kante) - kante / 2, Math.floor(i / kante) - kante / 2];
    [links, rechts] = [Math.min(links, x), Math.max(rechts, x)];
    [oben, unten] = [Math.min(oben, y), Math.max(unten, y)];
  });
  return { links, rechts, oben, unten, hellste: Math.max(...deckung) };
}

describe("Lichtkegel", () => {
  it("liegt nur vor dem Wagen, wird nach vorn schwächer und nach außen weich", () => {
    expect(kegelhelligkeit(-1, 0, FORM)).toBe(0);
    expect(kegelhelligkeit(WEITE, 0, FORM)).toBe(0);
    expect(kegelhelligkeit(10, 0, FORM)).toBeGreaterThan(kegelhelligkeit(40, 0, FORM));
    expect(kegelhelligkeit(20, 0, FORM)).toBeGreaterThan(kegelhelligkeit(20, 6, FORM));
    expect(kegelhelligkeit(20, 30, FORM)).toBe(0);
  });

  it("seitlich lang und flach, nach oben und unten gleich und kürzer", () => {
    const rechts = masse(maleKegel("rechts", FORM)());
    expect(rechts.links).toBeGreaterThanOrEqual(-1);
    expect(rechts.rechts).toBeGreaterThan(45);
    expect(rechts.unten - rechts.oben).toBeLessThan(rechts.rechts);
    const oben = masse(maleKegel("oben", FORM)());
    const unten = masse(maleKegel("unten", FORM)());
    // Der Strahl senkt sich von der Lampe auf den Boden: nach unten so viel weiter, nach oben kürzer.
    expect(Math.abs(oben.oben + unten.unten - 2 * FORM.hoehe)).toBeLessThanOrEqual(2);
    expect(unten.unten).toBeLessThan(rechts.rechts);
  });

  it("zwei Lampen: am Wagen getrennt, davor überlappend heller, nie über voll", () => {
    const zwei = maleKegel("unten", FORM, [
      { x: 0, y: 0 },
      { x: 14, y: 0 },
    ])();
    const einer = maleKegel("unten", FORM)();
    const bei = ({ kante, deckung }: Lichtbild, x: number, y: number) =>
      deckung[(y + kante / 2) * kante + x + kante / 2] ?? 0;
    expect(bei(zwei, 7, 6)).toBeLessThan(bei(zwei, 0, 6) / 2); // Lücke zwischen den Lampen
    expect(bei(zwei, 7, 26)).toBeGreaterThan(bei(einer, 7, 26)); // sie treffen sich
    expect(masse(zwei).hellste).toBeLessThanOrEqual(255);
  });

  it("der Schein einer Lampe ist rund und am Rand aus", () => {
    const s = maleSchein(6)();
    expect(s.deckung[0]).toBe(0);
    expect(masse(s).hellste).toBeGreaterThan(200);
  });
});

describe("Kegel unter einer Brücke", () => {
  const deck = { links: 0, oben: 100, rechts: 200, unten: 200 };
  const kegel = (oben: number) => ({ links: 50, oben, rechts: 90, unten: oben + 40 });

  it("bleibt draußen hell, unter dem Deck nur ein Hauch, dazwischen gleitend", () => {
    expect(unterDeck(kegel(20), [deck])).toBe(1);
    expect(unterDeck(kegel(80), [deck])).toBeCloseTo((1 + UNTER_DECK) / 2);
    expect(unterDeck(kegel(130), [deck])).toBeCloseTo(UNTER_DECK);
    expect(unterDeck(kegel(130), [deck, deck])).toBeCloseTo(UNTER_DECK);
    expect(unterDeck(kegel(20), [])).toBe(1);
  });

  it("auf dem Deck voll, über den Rand hinaus verblassend", () => {
    expect(aufDemDeck(kegel(130), [deck])).toBe(1);
    expect(aufDemDeck(kegel(170), [deck])).toBeCloseTo(0.5);
    expect(aufDemDeck(kegel(185), [deck])).toBe(0);
  });
});
