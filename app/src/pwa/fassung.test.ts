// Tests der Fassungserkennung (Buch-App, Spiel allein, beides; Android-Apps seit 3.12.2026).
import { afterEach, describe, expect, it } from "vitest";
import {
  fassung,
  fassungAus,
  FASSUNGSMERKMAL,
  markiereFassung,
  mitSpiel,
  nurSpiel,
  PAKETNAMEN,
  STANDARDFASSUNG,
  vergissFassung,
} from "./fassung";

/** Quellen ohne jede Angabe. */
const LEER = { suche: "", gemerkt: null, verweis: "" } as const;

describe("fassungAus", () => {
  it("ohne Angabe gilt „voll“ wie bisher", () => {
    expect(fassungAus(LEER)).toBe("voll");
    expect(fassungAus({ ...LEER, verweis: "https://schach-von-grund-auf.com/" })).toBe("voll");
  });

  it("nimmt den Parameter der Startadresse", () => {
    expect(fassungAus({ ...LEER, suche: "?fassung=spiel" })).toBe("spiel");
    expect(fassungAus({ ...LEER, suche: "?start=buch&fassung=buch" })).toBe("buch");
    expect(fassungAus({ ...LEER, suche: "?fassung=voll", gemerkt: "spiel" })).toBe("voll");
  });

  it("die Adresse geht vor Merker und Verweis", () => {
    const verweis = `android-app://${PAKETNAMEN.buch}/`;
    expect(fassungAus({ suche: "?fassung=spiel", gemerkt: "buch", verweis })).toBe("spiel");
  });

  it("nach dem Neuladen ohne Parameter gilt der Merker des Tabs", () => {
    expect(fassungAus({ ...LEER, gemerkt: "spiel" })).toBe("spiel");
  });

  it("erkennt die Hülle am Verweis von Android", () => {
    expect(fassungAus({ ...LEER, verweis: `android-app://${PAKETNAMEN.spiel}/` })).toBe("spiel");
    expect(fassungAus({ ...LEER, verweis: `android-app://${PAKETNAMEN.buch}` })).toBe("buch");
    expect(fassungAus({ ...LEER, verweis: "android-app://com.android.chrome/" })).toBe("voll");
  });

  it("ohne Angabe gilt die Standardfassung des Baus (Spielseite Chessfare: „spiel“)", () => {
    expect(fassungAus(LEER, "spiel")).toBe("spiel");
    // Adresse, Merker und Verweis gehen weiter vor.
    expect(fassungAus({ ...LEER, suche: "?fassung=voll" }, "spiel")).toBe("voll");
    expect(fassungAus({ ...LEER, gemerkt: "buch" }, "spiel")).toBe("buch");
    expect(fassungAus({ ...LEER, verweis: `android-app://${PAKETNAMEN.buch}/` }, "spiel")).toBe(
      "buch",
    );
  });

  it("übergeht unbekannte Werte", () => {
    expect(fassungAus({ ...LEER, suche: "?fassung=zauber", gemerkt: "buch" })).toBe("buch");
    expect(fassungAus({ ...LEER, gemerkt: "zauber" })).toBe("voll");
  });
});

describe("mitSpiel und nurSpiel", () => {
  it("nur die Buch-App ist ohne Spiel, nur „spiel“ ist Spiel allein", () => {
    expect([mitSpiel("voll"), mitSpiel("buch"), mitSpiel("spiel")]).toEqual([true, false, true]);
    expect([nurSpiel("voll"), nurSpiel("buch"), nurSpiel("spiel")]).toEqual([false, false, true]);
  });

  it("die Paketnamen sind verschieden, der der Buch-App bleibt der bisherige", () => {
    expect(PAKETNAMEN.buch).toBe("com.schachvongrundauf.app");
    expect(PAKETNAMEN.spiel).not.toBe(PAKETNAMEN.buch);
  });
});

describe("fassung", () => {
  afterEach(() => vergissFassung());

  it("ohne Angabe in Adresse, Tab und Verweis die Standardfassung, im Test „voll“", () => {
    expect(STANDARDFASSUNG).toBe("voll");
    expect(fassung()).toBe("voll");
  });
});

describe("markiereFassung", () => {
  it("schreibt die Fassung als Merkmal an das Wurzelelement (Spielstil der Menüs)", () => {
    const merkmale = new Map<string, string>();
    const wurzel = {
      setAttribute: (name: string, wert: string) => merkmale.set(name, wert),
    } as unknown as HTMLElement;
    markiereFassung(wurzel, "spiel");
    expect(merkmale.get(FASSUNGSMERKMAL)).toBe("spiel");
  });

  it("ohne Wurzelelement (Node) geschieht nichts", () => {
    expect(() => markiereFassung(null, "spiel")).not.toThrow();
  });
});
