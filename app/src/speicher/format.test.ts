/**
 * Tests für das Format der Nutzerdaten (Konzept 13: „Jedes frühere Format wird korrekt
 * umgewandelt“).
 */
import { LEERE_TAKTIKWERTUNG } from "./taktikwertungLesen";
import { LEERER_TURNIERSTAND } from "../training/monatsturnier";
import { describe, expect, it } from "vitest";
import {
  einstellungenAus,
  leereDaten,
  SCHEMA_VERSION,
  STANDARD_ABENTEUERTON,
  STANDARD_EINSTELLUNGEN,
  wandleUm,
} from "./format";
import { merkerAlsFormat0 } from "./format0";
import { LEERE_GAMIFIZIERUNG } from "./gamifizierung";
import { LEERES_PROFIL } from "./profil";
import { LEERER_SPIELSTAND } from "./partien";
import { linieAlsKnoten } from "../training/variationsquellen";
import { LEERER_ABWEICHUNGSSTAND } from "../training/eigeneabweichungen";
import { LEERER_ERFOLGSSTAND } from "../abenteuer/schnittstelle/erfolge";

const JETZT = new Date("2026-10-15T10:00:00.000Z");

describe("Format 0: Merker der Versionen 0.2.x", () => {
  it("übernimmt Brettfarben, Strenge und Lernstand", () => {
    const roh = merkerAlsFormat0('{"brettfarben":"holz","strenge":"streng"}', '{"1":[3,0],"8":[]}');
    const ergebnis = wandleUm(roh, JETZT);
    expect(ergebnis.ok).toBe(true);
    if (!ergebnis.ok) return;
    expect(ergebnis.vonVersion).toBe(0);
    expect(ergebnis.daten.schemaVersion).toBe(SCHEMA_VERSION);
    expect(ergebnis.daten.einstellungen).toEqual({
      brettfarben: "holz",
      strenge: "streng",
      figurensatz: "buch",
      ton: "aus",
      vorWerkzeugen: "aus",
      maia: "an",
      abenteuerton: STANDARD_ABENTEUERTON,
      abenteuersteuerkreuz: "rechts",
      abenteuersteuerkreuzquer: "links",
      ambroseambrett: "abUndZu",
      sicherungserinnerung: "vierWochen",
    });
    expect(ergebnis.daten.lernstand).toEqual({ 1: [0, 3], 8: [] });
    expect(ergebnis.daten.fortschritt).toEqual({
      gesehen: {},
      uebungen: {},
      trainer: {},
      warum: {},
      eingeschaetzt: {},
      kapiteltests: {},
      taktikwertung: LEERE_TAKTIKWERTUNG,
    });
    expect(ergebnis.daten.angelegt).toBe(JETZT.toISOString());
  });

  it("übernimmt alte Figurensätze (kontrastreich, klassisch, holz), Unbekanntes als „buch“", () => {
    expect(einstellungenAus({ figurensatz: "kontrastreich" }).figurensatz).toBe(
      "klassisch-cburnett",
    );
    expect(einstellungenAus({ figurensatz: "klassisch" }).figurensatz).toBe("klassisch-cburnett");
    expect(einstellungenAus({ figurensatz: "holz" }).figurensatz).toBe("holz-kiefer-kirsche");
    expect(einstellungenAus({ figurensatz: "modern-celtic" }).figurensatz).toBe("modern-celtic");
    expect(einstellungenAus({ figurensatz: "bunt" }).figurensatz).toBe("buch");
  });

  it("übergeht den alten Genauigkeitsmodus (0.2.83 bis 0.2.120) beim Lesen", () => {
    expect(einstellungenAus({ genauigkeitsmodus: "chesscom" })).not.toHaveProperty(
      "genauigkeitsmodus",
    );
    // Seit 0.2.90: „Erst selbst denken“ vor Werkzeugen, ältere Stände lesen sich als „aus“.
    expect(einstellungenAus({}).vorWerkzeugen).toBe("aus");
    expect(einstellungenAus({ vorWerkzeugen: "an" }).vorWerkzeugen).toBe("an");
  });

  it("übersteht kaputte und fehlende Merker", () => {
    const ergebnis = wandleUm(merkerAlsFormat0("kein json", '{"1":[0,"x",2],"2":"x"}'), JETZT);
    expect(ergebnis.ok && ergebnis.daten.einstellungen).toEqual(STANDARD_EINSTELLUNGEN);
    expect(ergebnis.ok && ergebnis.daten.lernstand).toEqual({ 1: [0, 2] });
    expect(wandleUm(merkerAlsFormat0(null, null), JETZT)).toEqual({
      ok: true,
      daten: leereDaten(JETZT),
      vonVersion: 0,
    });
  });
});

describe("Format 1", () => {
  it("wird zum aktuellen Format ohne Partien und Karten, alles andere bleibt", () => {
    const format1 = {
      schemaVersion: 1,
      angelegt: "2026-10-10T08:00:00.000Z",
      einstellungen: { brettfarben: "gruen", strenge: "locker" },
      lernstand: { 4: [1] },
      fortschritt: {
        gesehen: { "1.26": "2026-10-14T08:00:00.000Z" },
        uebungen: {
          "ueb:droh-ignorieren": { kapitel: 1, versuche: 2, geloest: true, zuletzt: "x" },
        },
        trainer: { roentgen: { durchgaenge: 1, aufgaben: 10, richtig: 8, zuletzt: "y" } },
      },
      letzteSicherung: "2026-10-01T00:00:00.000Z",
    };
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(format1)), JETZT);
    expect(ergebnis).toEqual({
      ok: true,
      daten: {
        ...format1,
        // Figurensatz und Ton fehlen in Format 1 und lesen sich als Standard.
        einstellungen: {
          ...format1.einstellungen,
          figurensatz: "buch",
          ton: "aus",
          vorWerkzeugen: "aus",
          maia: "an",
          abenteuerton: STANDARD_ABENTEUERTON,
          abenteuersteuerkreuz: "rechts",
          abenteuersteuerkreuzquer: "links",
          ambroseambrett: "abUndZu",
          sicherungserinnerung: "vierWochen",
        },
        // Beantwortete Warum-Fragen fehlen in Format 1 und lesen sich leer.
        fortschritt: {
          ...format1.fortschritt,
          warum: {},
          eingeschaetzt: {},
          kapiteltests: {},
          taktikwertung: LEERE_TAKTIKWERTUNG,
        },
        schemaVersion: SCHEMA_VERSION,
        spiel: LEERER_SPIELSTAND,
        karten: {},
        fehler: [],
        sammlung: [],
        zugErraten: {},
        planstand: null,
        // Name und Porträt fehlen in Format 1 und lesen sich leer.
        profil: LEERES_PROFIL,
        // Format 8: keine Varianten.
        variationen: [],
        // Format 11: kein Spielstand des Abenteuers.
        abenteuer: null,
        abenteuerplaetze: [],
        abenteuersicherungen: [],
        abenteuererfolge: LEERER_ERFOLGSSTAND,
        // Format 12: keine eigenen Eröffnungsabweichungen.
        eigeneAbweichungen: LEERER_ABWEICHUNGSSTAND,
        // Monatsturnier (zusätzliches Feld): kein Turnier, leere Historie.
        turnier: LEERER_TURNIERSTAND,
        // Im Spiel gewonnene Varianten (zusätzliches Feld): noch keine.
        spielvarianten: [],
        // Format 7: Felder der Gamifizierung leer, das Tagesprotokoll aus den Datumsangaben
        // nachgetragen (die Übung hat kein gültiges Datum und zählt nicht).
        ...LEERE_GAMIFIZIERUNG,
        aktivitaet: { "2026-10-14": { abbildung: 1 } },
      },
      vonVersion: 1,
    });
  });

  it("Format 3 → 4: Die Fehlerdatenbank ist leer, alles andere bleibt", () => {
    const format3 = { ...leereDaten(JETZT), schemaVersion: 3 } as Record<string, unknown>;
    delete format3.fehler;
    const ergebnis = wandleUm(format3, JETZT);
    expect(ergebnis.ok && ergebnis.daten.fehler).toEqual([]);
    expect(ergebnis.ok && ergebnis.vonVersion).toBe(3);
  });

  it("Format 4 liest die Fehlerdatenbank, Unlesbares fällt weg", () => {
    const eintrag = {
      id: "f1",
      datum: "2026-10-18T08:00:00.000Z",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      satz: "Schach übersehen",
      fehlerart: 1,
    };
    const roh = {
      ...leereDaten(JETZT),
      fehler: [eintrag, { id: 2 }, { ...eintrag, fehlerart: 99 }],
    };
    const ergebnis = wandleUm(roh, JETZT);
    expect(ergebnis.ok && ergebnis.daten.fehler).toEqual([eintrag]);
  });

  it("Format 4 → 5: Die Lernsammlung ist leer, alles andere bleibt", () => {
    const format4 = { ...leereDaten(JETZT), schemaVersion: 4, lernstand: { 2: [0] } } as Record<
      string,
      unknown
    >;
    delete format4.sammlung;
    const ergebnis = wandleUm(format4, JETZT);
    expect(ergebnis.ok && ergebnis.daten.sammlung).toEqual([]);
    expect(ergebnis.ok && ergebnis.daten.lernstand).toEqual({ 2: [0] });
    expect(ergebnis.ok && ergebnis.daten.schemaVersion).toBe(SCHEMA_VERSION);
    expect(ergebnis.ok && ergebnis.vonVersion).toBe(4);
  });

  it("Format 5 liest die Lernsammlung, Unlesbares fällt weg", () => {
    const eintrag = {
      id: "s1",
      datum: "2026-10-18T08:00:00.000Z",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      herkunft: "abbildung",
      quelle: "2.2",
      eroeffnung: "Spanische Partie",
      plan: "Druck auf e5",
      notiz: "",
    };
    const ergebnis = wandleUm({ ...leereDaten(JETZT), sammlung: [eintrag, { id: 3 }] }, JETZT);
    expect(ergebnis.ok && ergebnis.daten.sammlung).toEqual([eintrag]);
  });

  it("bereinigt fremde und unpassende Einträge", () => {
    const ergebnis = wandleUm(
      {
        schemaVersion: 1,
        einstellungen: { brettfarben: "lila" },
        fortschritt: {
          gesehen: { "1.1": "a", "1.2": 3 },
          uebungen: { u: { versuche: -2, geloest: "ja" } },
          trainer: { unbekannt: { durchgaenge: 1 }, falle: "x" },
        },
      },
      JETZT,
    );
    expect(ergebnis.ok).toBe(true);
    if (!ergebnis.ok) return;
    expect(ergebnis.daten.einstellungen.brettfarben).toBe("buch");
    expect(ergebnis.daten.fortschritt.gesehen).toEqual({ "1.1": "a" });
    expect(ergebnis.daten.fortschritt.uebungen).toEqual({
      u: { kapitel: 0, versuche: 0, geloest: false, zuletzt: "" },
    });
    expect(ergebnis.daten.fortschritt.trainer).toEqual({});
  });
});

describe("Abgelehnte Daten", () => {
  it("lehnt Daten aus einer neueren App ab", () => {
    expect(wandleUm({ schemaVersion: SCHEMA_VERSION + 1 }, JETZT)).toEqual({
      ok: false,
      grund: "neuer",
      version: SCHEMA_VERSION + 1,
    });
  });

  it("lehnt Nicht-Objekte und unsinnige Versionen ab", () => {
    for (const roh of [null, "text", [1], { schemaVersion: "1" }, { schemaVersion: -1 }]) {
      expect(wandleUm(roh, JETZT)).toEqual({ ok: false, grund: "kaputt" });
    }
  });
});

describe("Format 2", () => {
  it("wird zu Format 3 mit leeren Wiederholungskarten, alles andere bleibt", () => {
    const format2 = { ...leereDaten(JETZT), schemaVersion: 2 } as Record<string, unknown>;
    delete format2.karten;
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(format2)), JETZT);
    // Bis Format 5 gab es acht Stufen: die Vorgabe Stufe 1 wird Stufe 3
    const leer = leereDaten(JETZT);
    const drei = { eroeffnung: 3, mittelspiel: 3, endspiel: 3 } as const;
    const vorlieben = { ...leer.spiel.vorlieben, stufe: 3, stufenJePhase: drei } as const;
    const daten = { ...leer, spiel: { ...leer.spiel, vorlieben } };
    expect(ergebnis).toEqual({ ok: true, daten, vonVersion: 2 });
  });

  it("Format 5 → 6: alte Stufen werden die neue Stufe mit der nächsten Elo-Zahl", () => {
    const leer = leereDaten(JETZT);
    const alt = { eroeffnung: 1, mittelspiel: 2, endspiel: 8 };
    const vorlieben = { ...leer.spiel.vorlieben, stufe: 2, stufenJePhase: alt };
    const roh = { ...leer, schemaVersion: 5, spiel: { ...leer.spiel, vorlieben } };
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(roh)), JETZT);
    const neu = ergebnis.ok ? ergebnis.daten.spiel.vorlieben : null;
    expect(neu?.stufe).toBe(4);
    expect(neu?.stufenJePhase).toEqual({ eroeffnung: 3, mittelspiel: 4, endspiel: 10 });
    // Daten im aktuellen Format bleiben, wie sie sind
    const aktuell = wandleUm(JSON.parse(JSON.stringify({ ...roh, schemaVersion: 6 })), JETZT);
    expect(aktuell.ok && aktuell.daten.spiel.vorlieben.stufe).toBe(2);
  });

  it("Karten bleiben beim Lesen erhalten, kaputte fallen weg", () => {
    const karte = { kasten: 2, faellig: "2026-10-19T20:00:00.000Z", verlauf: [] };
    const roh = {
      ...leereDaten(JETZT),
      karten: { "uebung:ueb:a": karte, kaputt: { kasten: "x" } },
    };
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(roh)), JETZT);
    expect(ergebnis.ok && ergebnis.daten.karten).toEqual({ "uebung:ueb:a": karte });
  });
});

describe("Format 7 (Gamifizierung)", () => {
  it("Format 6 → 7: Felder leer, Tagesprotokoll aus Abbildungen, Übungen und Partien", () => {
    const format6 = {
      ...leereDaten(JETZT),
      schemaVersion: 6,
      fortschritt: {
        ...leereDaten(JETZT).fortschritt,
        gesehen: { "1.1": "2026-10-20T09:00:00.000Z", "1.2": "2026-10-20T10:00:00.000Z" },
        uebungen: {
          "ueb:a": { kapitel: 1, versuche: 1, geloest: true, zuletzt: "2026-10-21T09:00:00.000Z" },
        },
      },
    } as Record<string, unknown>;
    const ohneNeueFelder = Object.fromEntries(
      Object.entries(format6).filter(([feld]) => !(feld in LEERE_GAMIFIZIERUNG)),
    );
    const ergebnis = wandleUm(ohneNeueFelder, JETZT);
    if (!ergebnis.ok) throw new Error("nicht umgewandelt");
    expect(ergebnis.vonVersion).toBe(6);
    expect(ergebnis.daten.schemaVersion).toBe(SCHEMA_VERSION);
    expect(ergebnis.daten.aktivitaet).toEqual({
      "2026-10-20": { abbildung: 2 },
      "2026-10-21": { uebung: 1, uebungGeloest: 1 },
    });
    expect(ergebnis.daten.wochen).toEqual(LEERE_GAMIFIZIERUNG.wochen);
  });

  it("Format 6 behält seine zehn Stufen (keine zweite Umrechnung)", () => {
    const format6 = { ...leereDaten(JETZT), schemaVersion: 6 };
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(format6)), JETZT);
    expect(ergebnis.ok && ergebnis.daten.spiel).toEqual(format6.spiel);
  });

  it("Format 7 liest die Felder, Unpassendes fällt weg; Format 8 ist „neuer“", () => {
    const roh = {
      ...leereDaten(JETZT),
      themen: { "taktik:gabel": { richtig: 3, falsch: 1, letzte: "rrxfr", tage: ["b", "a", "a"] } },
      aktivitaet: { "2026-10-30": { partie: 2, unbekannt: 5 }, leer: {} },
      rekorde: { taktikZeit: { wert: 14, datum: "2026-10-30" }, kaputt: { wert: "x" } },
      wochen: {
        ziel: 3,
        auftraege: { woche: "2026-10-26", liste: [{ art: "uebung", anzahl: 3 }] },
      },
      uebungsplan: { tage: [0, 2, 9], uhrzeit: "18:30", satz: "nach dem Essen" },
      ziele: { angeheftet: [{ art: "bot", bot: "lotte", zeitart: "rapid" }, { art: "neu" }] },
    };
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(roh)), JETZT);
    if (!ergebnis.ok) throw new Error("nicht gelesen");
    const d = ergebnis.daten;
    expect(d.themen["taktik:gabel"]).toEqual({
      richtig: 3,
      falsch: 1,
      letzte: "rrfr",
      tage: ["a", "b"],
      zuletzt: "",
    });
    expect(d.aktivitaet).toEqual({ "2026-10-30": { partie: 2 } });
    expect(Object.keys(d.rekorde)).toEqual(["taktikZeit"]);
    expect(d.wochen.auftraege?.liste).toEqual([{ art: "uebung", anzahl: 3, wert: null }]);
    // Alte Pläne mit Uhrzeit bekommen 20 Minuten (Q15-2, 6.11.2026).
    expect(d.uebungsplan).toEqual({ tage: [0, 2], minuten: 20, satz: "nach dem Essen" });
    expect(d.ziele.angeheftet).toEqual([{ art: "bot", bot: "lotte", zeitart: "rapid" }]);
    expect(wandleUm({ ...roh, schemaVersion: SCHEMA_VERSION + 1 }, JETZT)).toEqual({
      ok: false,
      grund: "neuer",
      version: SCHEMA_VERSION + 1,
    });
  });
});

describe("Format 8 (Varianten)", () => {
  const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const VARIANTE = {
    id: "var-1",
    titel: "Petroff-Falle",
    angelegt: "2026-11-01T10:00:00.000Z",
    geaendert: "2026-11-01T10:05:00.000Z",
    quelle: { art: "abbildung", nummer: "2.40" },
    startFen: GRUND,
    startpfad: ["e4"],
    start: {},
    zuege: linieAlsKnoten(GRUND, ["e4", "e5"]).knoten,
    kommentar: "Warum Sxe4 nicht geht",
    legende: {},
    analysiert: false,
  };

  it("Format 7 → 8 ohne Verlust: nur „variationen“ kommt leer dazu", () => {
    const eintrag = { id: "s", datum: "2026-10-01", fen: GRUND, herkunft: "fen", quelle: "" };
    const format7: Record<string, unknown> = {
      ...leereDaten(JETZT),
      schemaVersion: 7,
      lernstand: { 2: [0, 1] },
      sammlung: [{ ...eintrag, eroeffnung: "", plan: "Druck auf e5", notiz: "" }],
    };
    delete format7.variationen;
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(format7)), JETZT);
    if (!ergebnis.ok) throw new Error("nicht gelesen");
    expect(ergebnis.vonVersion).toBe(7);
    const { variationen, schemaVersion, ...rest } = ergebnis.daten;
    expect(schemaVersion).toBe(SCHEMA_VERSION);
    expect(variationen).toEqual([]);
    expect({ ...rest, schemaVersion: 7 }).toEqual(format7);
  });

  it("liest die Varianten und übersteht eine Sicherung als JSON", () => {
    const roh = { ...leereDaten(JETZT), variationen: [VARIANTE, { id: "kaputt" }] };
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(roh)), JETZT);
    if (!ergebnis.ok) throw new Error("nicht gelesen");
    expect(ergebnis.daten.variationen).toEqual([VARIANTE]);
  });

  it("liest den Ton des Abenteuers und füllt Fehlendes mit der Vorgabe", () => {
    expect(einstellungenAus({}).abenteuerton).toEqual({
      musik: 60,
      geraeusche: 80,
      stumm: false,
      untertitel: false,
    });
    expect(
      einstellungenAus({
        abenteuerton: { musik: 140, geraeusche: -5, stumm: true, untertitel: true },
      }).abenteuerton,
    ).toEqual({ musik: 100, geraeusche: 0, stumm: true, untertitel: true });
    expect(einstellungenAus({ abenteuerton: { musik: "laut" } }).abenteuerton.musik).toBe(60);
  });

  it("liest die Seite des Steuerkreuzes im Abenteuer; Unbekanntes heißt rechts", () => {
    expect(einstellungenAus({}).abenteuersteuerkreuz).toBe("rechts");
    expect(einstellungenAus({ abenteuersteuerkreuz: "links" }).abenteuersteuerkreuz).toBe("links");
    expect(einstellungenAus({ abenteuersteuerkreuz: "oben" }).abenteuersteuerkreuz).toBe("rechts");
  });

  it("liest die Seite im Querformat für sich; alte Stände behalten quer den Joystick links", () => {
    const quer = (roh: object) => einstellungenAus(roh).abenteuersteuerkreuzquer;
    expect(quer({ abenteuersteuerkreuz: "rechts" })).toBe("links");
    expect(quer({ abenteuersteuerkreuz: "links", abenteuersteuerkreuzquer: "rechts" })).toBe(
      "rechts",
    );
    expect(quer({ abenteuersteuerkreuzquer: "oben" })).toBe("links");
  });

  it("liest „Ambrose am Brett“; alte Stände und Unbekanntes heißen ab und zu", () => {
    expect(einstellungenAus({}).ambroseambrett).toBe("abUndZu");
    expect(einstellungenAus({ ambroseambrett: "still" }).ambroseambrett).toBe("still");
    expect(einstellungenAus({ ambroseambrett: "laut" }).ambroseambrett).toBe("abUndZu");
  });

  it("liest den Abstand der Sicherungserinnerung; fehlend oder unbekannt heißt vier Wochen", () => {
    expect(einstellungenAus({}).sicherungserinnerung).toBe("vierWochen");
    expect(einstellungenAus({ sicherungserinnerung: "nie" }).sicherungserinnerung).toBe("nie");
    expect(einstellungenAus({ sicherungserinnerung: "zweiWochen" }).sicherungserinnerung).toBe(
      "zweiWochen",
    );
    expect(einstellungenAus({ sicherungserinnerung: 14 }).sicherungserinnerung).toBe("vierWochen");
  });
});
