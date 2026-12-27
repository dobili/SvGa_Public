/**
 * Tests für die Datensicherung: Rundreise Export → Import auf einem zweiten Gerät, Prüfung
 * fremder, beschädigter und neuerer Dateien, sanfter Hinweis alle vier Wochen.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { leereDaten, SCHEMA_VERSION } from "./format";
import { markiereGesehen, notiereUebung } from "./fortschritt";
import {
  DATEIKENNUNG,
  dateiname,
  inhaltsangabe,
  pruefeSicherung,
  sicherungAlsText,
  sicherungFaellig,
} from "./sicherung";
import { frischeUmgebung } from "./testhilfen";
import { partieAusPgn } from "../spiel/pgnimport";
import { legeAb } from "./partien";
import { ausStellung } from "../training/variationsquellen";

const JETZT = new Date("2026-10-15T10:00:00.000Z");
const TAG_MS = 86_400_000;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Rundreise", () => {
  it("überträgt alle Daten von einem Gerät auf ein anderes", async () => {
    frischeUmgebung();
    const erstes = await import("./speicher");
    const sicherungErstes = await import("./sicherung");
    await erstes.lade(JETZT);
    await erstes.aendere((d) => ({
      ...markiereGesehen(d, "1.26", JETZT),
      einstellungen: {
        brettfarben: "gruen",
        strenge: "streng",
        figurensatz: "klassisch-cburnett",
        ton: "an",
        vorWerkzeugen: "an",
        maia: "aus",
        abenteuerton: { musik: 30, geraeusche: 50, stumm: true, untertitel: true },
        abenteuersteuerkreuz: "links",
        abenteuersteuerkreuzquer: "rechts",
        ambroseambrett: "still",
        sicherungserinnerung: "nie",
      },
      lernstand: { 1: [0, 2] },
      sammlung: [
        {
          id: "s1",
          datum: JETZT.toISOString(),
          fen: "8/8/4k3/8/8/4K3/8/8 w - - 0 1",
          herkunft: "fen",
          quelle: "",
          eroeffnung: "",
          plan: "Opposition nehmen",
          notiz: "aus dem Verein",
        },
      ],
    }));
    const text = await sicherungErstes.exportiere("0.2.22", JETZT);
    const daheim = erstes.speicherzustand().daten;
    expect(daheim.letzteSicherung).toBe(JETZT.toISOString());

    // Zweites Gerät: frische Datenbank, frische Module.
    frischeUmgebung();
    const zweites = await import("./speicher");
    const sicherungZweites = await import("./sicherung");
    await zweites.lade(JETZT);
    const pruefung = sicherungZweites.pruefeSicherung(text, JETZT);
    expect(pruefung.ok && pruefung.appVersion).toBe("0.2.22");
    if (!pruefung.ok) return;
    expect(await sicherungZweites.importiere(pruefung.daten)).toBe(true);
    expect(zweites.speicherzustand().daten).toEqual(daheim);
    expect(zweites.speicherzustand().daten.sammlung[0]?.plan).toBe("Opposition nehmen");

    // Auch nach einem Neustart des zweiten Geräts ist alles da.
    vi.resetModules();
    const neu = await import("./speicher");
    await neu.lade(JETZT);
    expect(neu.speicherzustand().daten).toEqual(daheim);
  });
});

describe("Kursstand „Erste Schritte“ (Merker, seit 25.12.2026)", () => {
  /** Ein Gerät mit eigenem Merkerspeicher; `kurs` ist sein Kursstand. */
  async function geraet(kurs: string) {
    frischeUmgebung();
    const merker = new Map([["svga.ersteSchritte", kurs]]);
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (n: string) => merker.get(n) ?? null,
        setItem: (n: string, w: string) => void merker.set(n, w),
      },
    });
    const speicher = await import("./speicher");
    await speicher.lade(JETZT);
    return { merker, sicherung: await import("./sicherung") };
  }

  it("zieht mit der Sicherung um, Unbekanntes fällt weg", async () => {
    const erstes = await geraet("turm,laeufer,dame");
    const text = await erstes.sicherung.exportiere("0.4.27", JETZT);
    expect(JSON.parse(erstes.sicherung.sicherungstext("0.4.27", JETZT))).toHaveProperty("kurs", [
      "turm",
      "laeufer",
      "dame",
    ]);
    const zweites = await geraet("turm");
    const fremd = text.replace('"laeufer"', '"laeufer", "gibtsnicht", 7');
    const pruefung = zweites.sicherung.pruefeSicherung(fremd, JETZT);
    if (!pruefung.ok) throw new Error(pruefung.grund);
    expect(await zweites.sicherung.importiere(pruefung.daten, pruefung.kurs)).toBe(true);
    expect(zweites.merker.get("svga.ersteSchritte")).toBe("turm,laeufer,dame");
  });

  it("eine ältere Datei ohne Kursstand lässt den des Geräts stehen", async () => {
    const zweites = await geraet("turm,laeufer");
    const alt = zweites.sicherung.sicherungAlsText(leereDaten(JETZT), "0.4.26", JETZT);
    expect(JSON.parse(alt)).not.toHaveProperty("kurs");
    const pruefung = zweites.sicherung.pruefeSicherung(alt, JETZT);
    if (!pruefung.ok) throw new Error(pruefung.grund);
    await zweites.sicherung.importiere(pruefung.daten, pruefung.kurs);
    expect(zweites.merker.get("svga.ersteSchritte")).toBe("turm,laeufer");
  });
});

describe("Prüfung der Datei", () => {
  const gueltig = sicherungAlsText(leereDaten(JETZT), "0.2.22", JETZT);

  it("nimmt eine gültige Sicherung an", () => {
    expect(pruefeSicherung(gueltig, JETZT)).toEqual({
      ok: true,
      daten: leereDaten(JETZT),
      appVersion: "0.2.22",
      exportiert: JETZT.toISOString(),
    });
  });

  it("wandelt eine Sicherung im alten Format um", () => {
    const alt = JSON.stringify({ art: DATEIKENNUNG, daten: { lernstand: { 3: [1] } } });
    const pruefung = pruefeSicherung(alt, JETZT);
    expect(pruefung.ok && pruefung.daten.lernstand).toEqual({ 3: [1] });
  });

  it("lehnt Fremdes, Beschädigtes und Neueres mit Grund ab", () => {
    const mit = (daten: unknown) => JSON.stringify({ art: DATEIKENNUNG, daten });
    expect(pruefeSicherung("%PDF-1.7", JETZT)).toEqual({ ok: false, grund: "keinJson" });
    expect(pruefeSicherung('{"schemaVersion":1}', JETZT)).toEqual({ ok: false, grund: "fremd" });
    expect(pruefeSicherung(mit("x"), JETZT)).toEqual({ ok: false, grund: "kaputt" });
    expect(pruefeSicherung(mit({ schemaVersion: SCHEMA_VERSION + 1 }), JETZT)).toEqual({
      ok: false,
      grund: "neuer",
    });
  });

  it("benennt die Datei mit dem Datum", () => {
    expect(dateiname(JETZT)).toBe("schach-von-grund-auf-sicherung-2026-10-15.json");
  });

  it("nimmt den Tag nach Ortszeit, auch kurz nach Mitternacht (Fehlertest 1.11.2026)", () => {
    // Ortszeit 1.11.2026, 0:30 Uhr: in Berlin noch 31.10. nach UTC.
    expect(dateiname(new Date(2026, 10, 1, 0, 30))).toBe(
      "schach-von-grund-auf-sicherung-2026-11-01.json",
    );
  });
});

describe("Datum erst nach gelungener Sicherung", () => {
  it("der Text trägt das Datum, gemerkt wird es erst mit merkeSicherung (Teilen abgebrochen)", async () => {
    frischeUmgebung();
    const speicher = await import("./speicher");
    const sicherung = await import("./sicherung");
    await speicher.lade(JETZT);
    const text = sicherung.sicherungstext("0.3.135", JETZT);
    const pruefung = sicherung.pruefeSicherung(text, JETZT);
    expect(pruefung.ok && pruefung.daten.letzteSicherung).toBe(JETZT.toISOString());
    expect(speicher.speicherzustand().daten.letzteSicherung).toBeNull();
    expect(await sicherung.merkeSicherung(JETZT)).toBe(true);
    expect(speicher.speicherzustand().daten.letzteSicherung).toBe(JETZT.toISOString());
  });
});

describe("Hinweis alle vier Wochen", () => {
  const mitDaten = notiereUebung(leereDaten(JETZT), { id: "a", kapitel: 1, richtig: true }, JETZT);
  const spaeter = (tage: number) => new Date(JETZT.getTime() + tage * TAG_MS);

  it("schweigt ohne eigene Daten und in den ersten vier Wochen", () => {
    expect(sicherungFaellig(leereDaten(JETZT), spaeter(100))).toBe(false);
    expect(sicherungFaellig(mitDaten, spaeter(27))).toBe(false);
  });

  it("erinnert auch, wer nur Partien gespielt hat (Fehlertest 1.11.2026)", () => {
    const leer = leereDaten(JETZT);
    const ergebnis = partieAusPgn("1. f3 e5 2. g4 Qh4# 0-1", "white", "i-1", JETZT);
    if (!ergebnis.ok) throw new Error("nicht eingelesen");
    const nurPartien = { ...leer, spiel: legeAb(leer.spiel, ergebnis.partie) };
    expect(sicherungFaellig(nurPartien, spaeter(28))).toBe(true);
  });

  it("zählt Varianten in der Inhaltsangabe und erinnert auch, wer nur Varianten hat", () => {
    const variante = ausStellung("grund", "", "Meine Variante", JETZT);
    if (!variante) throw new Error("keine Variante");
    const nurVarianten = { ...leereDaten(JETZT), variationen: [{ ...variante, id: "var-1" }] };
    expect(inhaltsangabe(nurVarianten).varianten).toBe(1);
    expect(sicherungFaellig(nurVarianten, spaeter(28))).toBe(true);
    // Eine Sicherung mit Varianten kommt unverändert zurück (Rundreise über den Text).
    const text = sicherungAlsText(nurVarianten, "0.3.45", JETZT);
    const zurueck = pruefeSicherung(text, JETZT);
    expect(zurueck.ok && zurueck.daten.variationen).toEqual(nurVarianten.variationen);
  });

  it("erinnert nach vier Wochen ohne Sicherung, danach wieder vier Wochen Ruhe", () => {
    expect(sicherungFaellig(mitDaten, spaeter(28))).toBe(true);
    const gesichert = { ...mitDaten, letzteSicherung: spaeter(28).toISOString() };
    expect(sicherungFaellig(gesichert, spaeter(40))).toBe(false);
    expect(sicherungFaellig(gesichert, spaeter(56))).toBe(true);
  });

  it("folgt dem gewählten Abstand; „nie“ schweigt", () => {
    const mit = (wert: "zweiWochen" | "nie") => ({
      ...mitDaten,
      einstellungen: { ...mitDaten.einstellungen, sicherungserinnerung: wert },
    });
    expect(sicherungFaellig(mit("zweiWochen"), spaeter(14))).toBe(true);
    expect(sicherungFaellig(mit("nie"), spaeter(400))).toBe(false);
    // Safari im Browser: nach einer Woche.
    expect(sicherungFaellig(mitDaten, spaeter(7), true)).toBe(true);
  });
});
