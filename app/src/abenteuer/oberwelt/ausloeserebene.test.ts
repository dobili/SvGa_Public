/** Tests für ausloeserebene.ts: Auslöser aus der Tiled-Ebene lesen und den Treffer finden. */
import { describe, expect, it } from "vitest";
import { ansprechfelder } from "./ansprechweite";
import {
  MELDE_START,
  RUHEBILDER,
  liesAusloeser,
  meldeschritt,
  mitDurchgang,
  triffAusloeser,
  type Ausloeser,
} from "./ausloeserebene";

const KACHEL = 16;

describe("Auslöser der Karte", () => {
  it("liest Auslöser und Figuren, lässt Belebung, Möbel, Verkehr und Namenlose weg", () => {
    const objekte = [
      { name: "brett", x: 48, y: 32 },
      { name: "jo", type: "figur", x: 16, y: 16 },
      { name: "taube", type: "tier", x: 0, y: 0 },
      { name: "bank", type: "moebel", x: 0, y: 0 },
      { name: "passant", type: "statist", x: 0, y: 0 },
      { name: "zumHafen", type: "verkehr", x: 0, y: 448 },
      { name: "", x: 0, y: 0 },
    ];
    expect(liesAusloeser(objekte, KACHEL)).toEqual([
      { name: "brett", typ: "ausloeser", x: 3, y: 2 },
      { name: "jo", typ: "figur", x: 1, y: 1 },
    ]);
  });

  it("liest die Blickrichtung stehender Figuren (R008), Sitzende behalten ihr Sitzen", () => {
    const blick = (wert: string) => [{ name: "blick", value: wert }];
    const objekte = [
      { name: "hector", type: "figur", x: 32, y: 16, properties: blick("links") },
      { name: "jo", type: "figur", x: 16, y: 16, properties: blick("seitlich") },
      {
        name: "mira",
        type: "figur",
        x: 0,
        y: 0,
        properties: [{ name: "sitzt", value: "oben" }, ...blick("rechts")],
      },
    ];
    expect(liesAusloeser(objekte, KACHEL)).toEqual([
      { name: "hector", typ: "figur", x: 2, y: 1, blick: "links" },
      { name: "jo", typ: "figur", x: 1, y: 1 },
      { name: "mira", typ: "figur", x: 0, y: 0, sitzt: "oben" },
    ]);
  });

  it("Sitzende aus dem Tagesablauf sitzen mit dem Blick ihres Möbels (sitzrichtung: moebel)", () => {
    const ward = {
      name: "ward",
      type: "figur",
      x: 160,
      y: 96,
      properties: [
        { name: "sitzt", value: "unten" },
        { name: "sitzrichtung", value: "moebel" },
      ],
    };
    expect(liesAusloeser([ward], KACHEL)).toEqual([
      { name: "ward", typ: "figur", x: 10, y: 6, sitzt: "unten", sitztWieMoebel: true },
    ]);
  });

  it("trifft zuerst die eigene Kachel, sonst die davor", () => {
    const brett = { name: "brett", typ: "ausloeser" as const, x: 3, y: 2 };
    const tuer = { name: "tuer", typ: "ausloeser" as const, x: 3, y: 3 };
    expect(triffAusloeser([brett], { x: 3, y: 3, richtung: "oben" })).toEqual({
      treffer: brett,
      darauf: null,
    });
    expect(triffAusloeser([brett, tuer], { x: 3, y: 3, richtung: "oben" })).toEqual({
      treffer: tuer,
      darauf: tuer,
    });
    expect(triffAusloeser([brett], { x: 3, y: 3, richtung: "unten" }).treffer).toBeNull();
  });

  it("gibt Figuren den Vorrang vor Dingen (Plakat unter Coach Delgado, Spieltest 8.12.2026)", () => {
    const plakat = { name: "plakat", typ: "ausloeser" as const, x: 38, y: 29 };
    const coach = { name: "coachCedar", typ: "figur" as const, x: 38, y: 29 };
    expect(triffAusloeser([plakat, coach], { x: 38, y: 30, richtung: "oben" }).treffer).toBe(coach);
    // Flussweg (Spieltest 8.12.2026): Die Gegnerin sitzt abends auf dem Feld des Auslösers `rast`.
    const rast = { name: "rast", typ: "ausloeser" as const, x: 86, y: 13 };
    const gegnerin = { name: "gegnerin", typ: "figur" as const, x: 86, y: 13 };
    for (const [x, y, richtung] of [
      [86, 14, "oben"],
      [85, 13, "rechts"],
      [87, 13, "links"],
    ] as const)
      expect(triffAusloeser([rast, gegnerin], { x, y, richtung }).treffer).toBe(gegnerin);
    const schild = { name: "schild", typ: "ausloeser" as const, x: 5, y: 5 };
    const juno = { name: "juno", typ: "figur" as const, x: 5, y: 4 };
    const unten = triffAusloeser([schild, juno], { x: 5, y: 5, richtung: "oben" });
    expect(unten).toEqual({ treffer: juno, darauf: schild });
    const tuer = { ...schild, name: "tuer", durchgang: ["oben"] };
    expect(triffAusloeser([tuer, juno], { x: 5, y: 5, richtung: "oben" }).treffer).toBe(tuer);
  });

  // Gehweg (Reihe 3) vor einem Haus (Reihe 2 gesperrt), Türfeld auf (3, 3); R060.
  const gehweg = (x: number, y: number) => x >= 0 && x < 8 && y >= 3 && y < 6;
  const tuer: Ausloeser = { name: "tuer", typ: "ausloeser", x: 3, y: 3 };

  it("leitet den Durchgang aus der Wand ab und liest die Angabe der Szene", () => {
    expect(mitDurchgang([tuer], gehweg, ["tuer"])[0]?.durchgang).toEqual(["oben"]);
    // Kein Übergang (Gegenstand): bleibt ohne Durchgang.
    expect(mitDurchgang([tuer], gehweg, [])[0]?.durchgang).toBeUndefined();
    const treppe = {
      name: "treppe",
      x: 64,
      y: 64,
      properties: [{ name: "durchgang", value: "unten" }],
    };
    expect(liesAusloeser([treppe], KACHEL)[0]?.durchgang).toEqual(["unten"]);
    // Frei im Raum und zwei Felder breit: Man geht tiefer hinein.
    const luke = [
      { name: "luke", typ: "ausloeser" as const, x: 3, y: 4 },
      { name: "luke", typ: "ausloeser" as const, x: 4, y: 4 },
    ];
    expect(mitDurchgang(luke, gehweg, ["luke"]).map((a) => a.durchgang)).toEqual([
      ["rechts"],
      ["links"],
    ]);
  });

  it("wechselt nicht beim Darüberlaufen oder Stehen, nur beim Gehen zur Tür", () => {
    const alle = mitDurchgang([tuer], gehweg, ["tuer"]);
    const frisch = { letzter: null, startOffen: false };
    // Von links über das Türfeld gelaufen: darauf, aber nicht durch.
    const quer = meldeschritt(frisch, alle, { x: 3, y: 3, richtung: "rechts", geht: true });
    expect(quer.meldung).toEqual({ name: "tuer", typ: "ausloeser", darauf: true, durch: false });
    // Stehen mit Blick zur Tür: weiter nicht durch.
    const steht = meldeschritt(quer.zustand, alle, { x: 3, y: 3, richtung: "oben", geht: false });
    expect(steht.meldung).toBeUndefined();
    // Taste nach oben: jetzt durch.
    const hinein = meldeschritt(steht.zustand, alle, { x: 3, y: 3, richtung: "oben", geht: true });
    expect(hinein.meldung).toEqual({ name: "tuer", typ: "ausloeser", darauf: true, durch: true });
  });

  it("schweigt auf dem Auslöser der Ankunft, bis der Held ihn verlassen hat", () => {
    const alle = mitDurchgang([tuer], gehweg, ["tuer"]);
    const an = meldeschritt(MELDE_START, alle, { x: 3, y: 3, richtung: "unten", geht: false });
    expect(an.meldung).toBeUndefined();
    // Sofort wieder zur Tür gedrückt: kein Rückwechsel.
    const zurueck = meldeschritt(an.zustand, alle, { x: 3, y: 3, richtung: "oben", geht: true });
    expect(zurueck.meldung).toBeUndefined();
    // Einen Schritt weg und wieder hinein: Jetzt zählt die Tür.
    const weg = meldeschritt(zurueck.zustand, alle, { x: 3, y: 4, richtung: "unten", geht: true });
    const wieder = meldeschritt(weg.zustand, alle, { x: 3, y: 3, richtung: "oben", geht: true });
    expect(wieder.meldung?.durch).toBe(true);
  });

  it("ein Auslöser ohne Durchgang meldet sich auch bei der Ankunft (Aktionsknopf)", () => {
    // Nach einer Runde an Odettes Tisch steht der Held auf dem Auslöser: Der Knopf muss da sein.
    const tisch = { name: "flohmarkt", typ: "ausloeser" as const, x: 3, y: 3 };
    const an = meldeschritt(MELDE_START, [tisch], { x: 3, y: 3, richtung: "unten", geht: false });
    expect(an.meldung).toEqual({ name: "flohmarkt", typ: "ausloeser", darauf: true, durch: false });
  });

  it("nach einer Pause auf dem Auslöser der Ankunft zählt der Schritt in den Durchgang", () => {
    // Wegsperre: Nach der Partie steht der Held wieder auf dem Übergangsfeld am Kartenrand.
    const alle = mitDurchgang([tuer], gehweg, ["tuer"]);
    let zustand = MELDE_START;
    for (let bild = 0; bild < RUHEBILDER; bild++) {
      const steht = meldeschritt(zustand, alle, { x: 3, y: 3, richtung: "unten", geht: false });
      expect(steht.meldung).toBeUndefined();
      zustand = steht.zustand;
    }
    // Seitlich gedrückt (kein Durchgang): weiter still.
    const quer = meldeschritt(zustand, alle, { x: 3, y: 3, richtung: "rechts", geht: true });
    expect(quer.meldung).toBeUndefined();
    const hinein = meldeschritt(quer.zustand, alle, { x: 3, y: 3, richtung: "oben", geht: true });
    expect(hinein.meldung).toEqual({ name: "tuer", typ: "ausloeser", darauf: true, durch: true });
  });

  it("eine kurze Lücke der gehaltenen Taste reicht dafür nicht", () => {
    const alle = mitDurchgang([tuer], gehweg, ["tuer"]);
    let zustand = MELDE_START;
    for (let bild = 0; bild < RUHEBILDER - 1; bild++) {
      zustand = meldeschritt(zustand, alle, { x: 3, y: 3, richtung: "oben", geht: false }).zustand;
    }
    const hinein = meldeschritt(zustand, alle, { x: 3, y: 3, richtung: "oben", geht: true });
    expect(hinein.meldung).toBeUndefined();
  });
});

describe("triffAusloeser über die Theke (Spieltest 8.12.2026, Hector)", () => {
  const hector: Ausloeser = { name: "hector", x: 6, y: 3, typ: "figur" };
  const theke = (x: number, y: number) => !(y === 4 && x >= 4 && x <= 8);

  it("trifft die Figur hinter der Theke zwei Felder weit", () => {
    expect(triffAusloeser([hector], { x: 6, y: 5, richtung: "oben" }, theke).treffer).toBe(hector);
  });

  it("nicht ohne Theke dazwischen und nicht ohne Angabe der Sperren", () => {
    const offen = () => true;
    expect(triffAusloeser([hector], { x: 6, y: 5, richtung: "oben" }, offen).treffer).toBeNull();
    expect(triffAusloeser([hector], { x: 6, y: 5, richtung: "oben" }).treffer).toBeNull();
  });

  it("trifft über die Theke kein Ding, nur Figuren und Statisten", () => {
    const kasse: Ausloeser = { name: "kasse", x: 6, y: 3, typ: "ausloeser" };
    expect(triffAusloeser([kasse], { x: 6, y: 5, richtung: "oben" }, theke).treffer).toBeNull();
  });
});

describe("triffAusloeser im Umkreis (Befund 37, 10.12.2026: Ansehen am Kai)", () => {
  const schiff: Ausloeser = { name: "anleger", x: 6, y: 4, typ: "ausloeser" };
  const held = { x: 5, y: 5, richtung: "oben" };

  it("trifft ein Ding schräg vorn und neben dem Helden", () => {
    expect(triffAusloeser([schiff], held).treffer).toBe(schiff);
    const seitlich = { ...schiff, x: 4, y: 5 };
    expect(triffAusloeser([seitlich], held).treffer).toBe(seitlich);
  });

  it("nicht hinter dem Helden, nicht zwei Felder weit", () => {
    expect(triffAusloeser([{ ...schiff, x: 5, y: 6 }], held).treffer).toBeNull();
    expect(triffAusloeser([{ ...schiff, x: 6, y: 6 }], held).treffer).toBeNull();
    expect(triffAusloeser([{ ...schiff, x: 5, y: 3 }], held).treffer).toBeNull();
  });

  it("direkt davor geht vor, schräg links vor schräg rechts", () => {
    const vorn: Ausloeser = { name: "plakat", x: 5, y: 4, typ: "ausloeser" };
    const links: Ausloeser = { name: "bank", x: 4, y: 4, typ: "ausloeser" };
    expect(triffAusloeser([schiff, vorn], held).treffer).toBe(vorn);
    expect(triffAusloeser([schiff, links], held).treffer).toBe(links);
  });

  it("Übergänge und Figuren bleiben genau", () => {
    const tor: Ausloeser = { name: "tor", x: 6, y: 4, typ: "ausloeser", durchgang: ["oben"] };
    const ruben: Ausloeser = { name: "ruben", x: 6, y: 4, typ: "figur" };
    expect(triffAusloeser([tor], held).treffer).toBeNull();
    expect(triffAusloeser([ruben], held).treffer).toBeNull();
  });

  it("wer auf einem Ding steht, trifft das, nicht eines daneben", () => {
    const darunter: Ausloeser = { name: "matte", x: 5, y: 5, typ: "ausloeser" };
    expect(triffAusloeser([schiff, darunter], held).treffer).toBe(darunter);
  });
});

describe("triffAusloeser über den Tisch (Befund 1.1.2027, alte Dame im Diner)", () => {
  // Sitznische: Bank 11, Tisch 12 und 13, Dame auf der Bank 14; davor ist frei.
  const nische = (x: number) => x < 11;
  const dame: Ausloeser = { name: "rentnerinnen", x: 14, y: 7, typ: "statist", sitzt: "links" };
  const held = { x: 10, y: 7, richtung: "rechts" };

  it("trifft Sitzende hinter Bank und Tisch, aber nicht weiter", () => {
    expect(triffAusloeser([dame], held, nische).treffer).toBe(dame);
    expect(triffAusloeser([dame], { ...held, x: 9 }, nische).treffer).toBeNull();
    expect(triffAusloeser([dame], { ...held, richtung: "oben" }, nische).treffer).toBeNull();
  });

  it("trifft sie auch von der Tischecke, ein Feld daneben; geradeaus geht vor", () => {
    const ecke = { x: 11, y: 8, richtung: "rechts" };
    const tisch = (x: number, y: number) => x < 12 || (x === 14 && y === 8);
    expect(triffAusloeser([dame], ecke, tisch).treffer).toBe(dame);
    expect(ansprechfelder(dame, tisch)).toContainEqual({ x: 11, y: 8 });
    const herr: Ausloeser = { ...dame, name: "herr", y: 8 };
    expect(triffAusloeser([dame, herr], ecke, tisch).treffer).toBe(herr);
  });

  it("nicht durch eine Wand", () => {
    const wand = (x: number) => x === 12;
    expect(triffAusloeser([dame], held, nische, wand).treffer).toBeNull();
  });

  it("nicht über freien Boden und nicht, wer steht", () => {
    const luecke = (x: number) => x < 11 || x === 12;
    expect(triffAusloeser([dame], held, luecke).treffer).toBeNull();
    const stehend: Ausloeser = { name: "rentnerinnen", x: 14, y: 7, typ: "statist" };
    expect(triffAusloeser([stehend], held, nische).treffer).toBeNull();
  });

  it("trifft Sitzende von oben über ihren eigenen Körper hinweg", () => {
    const kind: Ausloeser = { name: "kind", x: 1, y: 11, typ: "statist", sitzt: "rechts" };
    const treffer = triffAusloeser([kind], { x: 1, y: 9, richtung: "unten" }, () => true);
    expect(treffer.treffer).toBe(kind);
  });

  it("Näheres geht vor: Ding daneben und Ding unter den Füßen", () => {
    const teller: Ausloeser = { name: "teller", x: 11, y: 6, typ: "ausloeser" };
    expect(triffAusloeser([dame, teller], held, nische).treffer).toBe(teller);
    const matte: Ausloeser = { name: "matte", x: 10, y: 7, typ: "ausloeser" };
    expect(triffAusloeser([dame, matte], held, nische).treffer).toBe(matte);
  });

  it("ansprechfelder nennt dieselben Felder", () => {
    expect(ansprechfelder(dame, nische)).toContainEqual({ x: 10, y: 7 });
    expect(ansprechfelder(dame, nische)).not.toContainEqual({ x: 9, y: 7 });
  });
});
