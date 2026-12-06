// Refresh (Regelwerk R24a, Wunsch des Autors 6.12.2026): einmal je Partie, erneuert jede schon
// gespielte Karte des Decks; erneuerte Kopien kosten keinen Besitz, zählen aber für die Nadel.
// Dazu der Wiedereinstieg mit Refresh (R15, oberwelt/auftraege.ts kartenFuerWiedereinstieg).
import { describe, expect, it } from "vitest";
import kartendatei from "../../../../inhalte/abenteuer/karten.json";
import { kartenFuerWiedereinstieg } from "../oberwelt/auftraege";
import type { Kartensorte, Kartenspiel } from "../schnittstelle/karten";
import type { Kipppunkt } from "../schnittstelle/partie";
import type { Abenteuerstand, Partiekarten } from "../schnittstelle/spielstand";
import {
  deckErlaubt,
  erneuerbare,
  kartenSpielbar,
  kartenstufeDerPartie,
  mitGespielterKarte,
} from "./karten";
import { kartenzustand } from "./kartenzustand";
import { abenteuerstandAus, leererAbenteuerstand } from "./spielstand";

const SORTEN = kartendatei.karten as unknown as Kartensorte[];
const sorte = (kennung: string): Kartensorte => {
  const s = SORTEN.find((x) => x.kennung === kennung);
  if (!s) throw new Error(`Karte ${kennung} fehlt`);
  return s;
};
const ZC = "zweiteChance";
const LAGE = { leserAmZug: true, engineDenkt: false, beendet: false, halbzug: 20, eigeneZuege: 10 };
const PARTIELAGE = { uhr: false, sprueche: false };

/** Ein Stand mit Besitz und laufender Partie. */
function standMit(besitz: Record<string, number>, deck: readonly string[]): Abenteuerstand {
  const leer = leererAbenteuerstand(new Date("2026-12-06T12:00:00Z"), "Kim", null, false);
  return {
    ...leer,
    karten: Object.entries(besitz).map(([kennung, anzahl]) => ({
      kennung,
      anzahl,
      erhalten: "2026-12-06T12:00:00Z",
    })),
    partiekarten: { deck, gespielt: [], wiedereinstieg: false, letzterHalbzug: null },
  };
}

/** Spielt Karten nacheinander, je zwei Halbzüge später. */
function spiele(stand: Abenteuerstand, kennungen: readonly string[], ab = 2): Abenteuerstand {
  return kennungen.reduce((s, k, i) => mitGespielterKarte(s, sorte(k), ab + 2 * i), stand);
}

function besitz(stand: Abenteuerstand, kennung: string): number {
  return stand.karten.find((k) => k.kennung === kennung)?.anzahl ?? 0;
}

function karten(stand: Abenteuerstand): Partiekarten {
  if (!stand.partiekarten) throw new Error("keine Partie");
  return stand.partiekarten;
}

describe("Refresh im Deck (R24a)", () => {
  it("ist teuer, stark, eine Verbrauchskarte für die Partie und höchstens einmal im Deck", () => {
    const refresh = sorte("refresh");
    expect(refresh.stufe).toBe("stark");
    expect(refresh.art).toBe("verbrauch");
    expect(refresh.zeitpunkt).toBe("waehrend");
    expect(deckErlaubt([], "refresh", SORTEN, 5, 3)).toBe(true);
    expect(deckErlaubt(["refresh"], "refresh", SORTEN, 5, 3)).toBe(false);
  });
});

describe("Refresh in der Partie (R24a)", () => {
  it("geht erst, wenn schon eine andere Karte gespielt ist", () => {
    const s = standMit({ [ZC]: 1, refresh: 1 }, [ZC, "refresh"]);
    expect(kartenSpielbar(karten(s), sorte("refresh"), LAGE)).toBe(false);
    const befund = kartenzustand(karten(s), sorte("refresh"), LAGE, PARTIELAGE, null);
    expect(befund.grund).toBe("faecher.grund.nichtsZuErneuern");
    const nach = spiele(s, [ZC]);
    expect(kartenSpielbar(karten(nach), sorte("refresh"), LAGE)).toBe(true);
  });

  it("legt gespielte Karten zurück; die erneuerte Kopie kostet keinen Besitz", () => {
    const s = standMit({ [ZC]: 3, fingerzeig: 1, refresh: 1 }, [ZC, ZC, "fingerzeig", "refresh"]);
    const vorher = spiele(s, [ZC, "fingerzeig"]);
    expect(besitz(vorher, ZC)).toBe(2);
    const nach = spiele(vorher, ["refresh"], 10);
    expect(besitz(nach, "refresh")).toBe(0);
    expect(karten(nach).erneuert).toEqual([ZC, "fingerzeig"]);
    expect(kartenSpielbar(karten(nach), sorte("fingerzeig"), LAGE)).toBe(true);
    // Die zweite eigene Kopie kostet, die erneuerte danach nicht.
    const zwei = spiele(nach, [ZC], 12);
    expect(besitz(zwei, ZC)).toBe(1);
    const drei = spiele(zwei, [ZC], 14);
    expect(besitz(drei, ZC)).toBe(1);
    expect(karten(drei).gespielt.at(-1)?.erneuert).toBe(true);
    expect(kartenSpielbar(karten(drei), sorte(ZC), LAGE)).toBe(false);
  });

  it("wirkt einmal je Partie und erneuert sich nicht selbst", () => {
    const s = spiele(standMit({ [ZC]: 1, refresh: 1 }, [ZC, "refresh"]), [ZC, "refresh"]);
    expect(erneuerbare(karten(s), "refresh")).toEqual([ZC]);
    expect(kartenSpielbar(karten(s), sorte("refresh"), LAGE)).toBe(false);
  });

  it("gibt Bronze wie jede starke Karte (R17)", () => {
    const s = spiele(standMit({ [ZC]: 1, refresh: 1 }, [ZC, "refresh"]), [ZC, "refresh"]);
    expect(kartenstufeDerPartie(karten(s).gespielt)).toBe("bronze");
  });
});

describe("Wiedereinstieg mit Refresh (R15, R24a)", () => {
  const spiel = (kennung: string, halbzug: number, erneuert = false): Kartenspiel => ({
    kennung,
    stufe: sorte(kennung).stufe,
    halbzug,
    ...(erneuert ? { erneuert } : {}),
  });
  const kipppunkt = (halbzug: number) =>
    ({ halbzug, fen: "", bewertung: 0 }) as unknown as Kipppunkt;

  it("verbrauchte Karten nach dem Kipppunkt bleiben verbraucht, Kopie für Kopie", () => {
    const vorher: Partiekarten = {
      deck: [ZC, ZC],
      gespielt: [],
      wiedereinstieg: false,
      letzterHalbzug: null,
    };
    const gespielt = [spiel(ZC, 30)];
    const r = kartenFuerWiedereinstieg(vorher, gespielt, kipppunkt(25), SORTEN);
    expect(r.deck).toEqual([ZC]);
    expect(r.gespielt).toEqual([]);
  });

  it("Refresh vor dem Kipppunkt gilt weiter, eine danach erneuerte Kopie kommt zurück", () => {
    const vorher: Partiekarten = {
      deck: [ZC, ZC, "refresh", ZC],
      erneuert: [ZC],
      gespielt: [],
      wiedereinstieg: false,
      letzterHalbzug: null,
    };
    const gespielt = [spiel(ZC, 5), spiel("refresh", 10), spiel(ZC, 20), spiel(ZC, 30, true)];
    const r = kartenFuerWiedereinstieg(vorher, gespielt, kipppunkt(25), SORTEN);
    expect([...r.deck].sort()).toEqual([ZC, ZC, ZC, "refresh"].sort());
    expect(r.erneuert).toEqual([ZC]);
    expect(r.gespielt.map((k) => k.kennung)).toEqual([ZC, "refresh", ZC]);
  });

  it("Refresh nach dem Kipppunkt ist verbraucht, seine Erneuerung entfällt", () => {
    const vorher: Partiekarten = {
      deck: [ZC, "refresh", ZC],
      erneuert: [ZC],
      gespielt: [],
      wiedereinstieg: false,
      letzterHalbzug: null,
    };
    const gespielt = [spiel(ZC, 5), spiel("refresh", 30), spiel(ZC, 32, true)];
    const r = kartenFuerWiedereinstieg(vorher, gespielt, kipppunkt(25), SORTEN);
    expect(r.deck).toEqual([ZC]);
    expect(r.erneuert).toEqual([]);
  });
});

describe("Kartentasche entfällt (Deck für 5, 6.12.2026)", () => {
  it("wer sie besitzt, bekommt die 450 Münzen zurück", () => {
    const leer = leererAbenteuerstand(new Date("2026-12-06T12:00:00Z"), "Kim", null, false);
    const alt = { ...leer, muenzen: 10, gegenstaende: ["laterne", "kartentasche"] };
    const neu = abenteuerstandAus(JSON.parse(JSON.stringify(alt)));
    expect(neu?.gegenstaende).toEqual(["laterne"]);
    expect(neu?.muenzen).toBe(460);
  });
});
