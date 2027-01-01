/**
 * Tests der Zielsuche (oberwelt/zielsuche.ts, Spieltest „einstieg“, R1) mit den echten Daten aus
 * inhalte/abenteuer: Quests, Orte, Runden, Begegnungen und die Tiled-Karten von Maple Falls.
 * Dazu eine Prüfung über alle Quests: Jedes Feld `ziel` in quests.json nennt ein Objekt, das es auf
 * der genannten Karte (in einer ihrer Fassungen) gibt.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import { leererAbenteuerstand } from "../regeln/spielstand";
import type { Abenteuerstand, Queststand } from "../schnittstelle/spielstand";
import {
  hatPfeil,
  kartenbildAus,
  lueckenziel,
  verfolgtesZiel,
  verfolgteZiele,
  wegweiser,
  zielangabe,
  zielangaben,
  zielkarte,
  type Kartenbild,
} from "./zielsuche";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const lies = <T>(pfad: string): T => JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;

const daten = {
  quests: lies<{ quests: Spieldaten["quests"] }>("quests.json").quests,
  orte: lies<{ orte: Spieldaten["orte"] }>("orte.json").orte,
  runden: lies<{ runden: Spieldaten["runden"] }>("runden.json").runden,
  begegnungen: lies<{ begegnungen: Spieldaten["begegnungen"] }>("begegnungen.json").begegnungen,
} as unknown as Spieldaten;

/** Wie weltdaten.ts `ausloeserFuer` (das Phaser mitlädt): Eintrag der Karte vor dem des Ortes. */
function ausloeserFuer(ort: Spieldaten["orte"][number], karte: string, name: string) {
  const passende = ort.ausloeser.filter((x) => x.name === name);
  return passende.find((x) => x.karte === karte) ?? passende.find((x) => !x.karte);
}

/** Die Kartenbilder eines Ortes aus den Dateien (alle Fassungen). */
function kartenbilder(ortkennung: string): Kartenbild[] {
  const ort = daten.orte.find((o) => o.kennung === ortkennung);
  if (!ort) throw new Error(`Ort ${ortkennung} fehlt`);
  return ort.karten.map((k) => {
    const pfade = [k.datei, ...Object.values(k.zustaende ?? {})];
    return kartenbildAus(
      k.kennung,
      pfade.map((p) => lies<object>(p)),
      (name) => {
        const a = ausloeserFuer(ort, k.kennung, name);
        return a?.art === "uebergang" && a.ziel ? a.ziel.karte : null;
      },
    );
  });
}

const MAPLE = kartenbilder("mapleFalls");

function quest(kennung: string, schritt = 0): Queststand {
  return {
    kennung,
    schritt,
    erledigt: false,
    angenommen: "2026-11-15T05:00:00Z",
    erledigtAm: null,
  };
}

function stand(quests: Queststand[], variablen: Record<string, boolean> = {}): Abenteuerstand {
  const leer = leererAbenteuerstand(new Date("2026-11-15T05:00:00Z"), "Mia", 600, false);
  return { ...leer, quests, dialogvariablen: variablen };
}

describe("zielangabe", () => {
  it("nimmt das Feld ziel der Questdaten", () => {
    const brett = daten.quests.find((q) => q.kennung === "mapleFalls.dasBrett")?.schritte[0];
    expect(brett && zielangabe(brett, daten)).toEqual({
      karte: "mapleFalls.dachboden",
      objekt: "brett",
    });
  });

  it("Riverton nach dem Clubkampf: erst mit Slick in den Wohnwagen, dann der Abschied", () => {
    // Spieler-Durchlauf (19.11.2026): Die Quest schickte gleich zum Wohnwagen, der bis zum Montag
    // im Pavillon verschlossen ist; ein Spieler musste das zweite Gespräch mit Slick erraten.
    const schritte = daten.quests.find((q) => q.kennung === "riverton.parkclub")?.schritte ?? [];
    // Seit 14.12.2026 steht davor die Partie gegen Ray; gemeint ist der Clubkampf gegen Slick.
    const kampf = schritte.findIndex(
      (s) => s.ereignis.art === "partie" && s.ereignis.begegnung === "riverton.clubkampf",
    );
    const montag = schritte[kampf + 1];
    const wagen = schritte[kampf + 2];
    // Befund des Autors (1.1.2027): Slick lädt in den Wohnwagen ein (slick_einladung); dort vergeht der
    // Abend, danach gehen alle zusammen in den umgebauten Pavillon. Der Pfeil zeigt deshalb auf Slick.
    expect(montag?.ereignis).toEqual({ art: "dialog", knoten: "riverton-pavillon.montag" });
    expect(montag && zielangabe(montag, daten)).toEqual({
      karte: "riverton.pavillon",
      objekt: "slick",
    });
    expect(wagen?.ereignis).toEqual({
      art: "dialog",
      knoten: "riverton-wohnwagen.slick_abschied",
    });
    expect(wagen && zielangabe(wagen, daten)?.karte).toBe("riverton.wohnwagen");
  });

  it("Umweg: der Clubkampf gegen Mira zeigt erst auf Mr. Okoro, bis der Brief gelesen ist", () => {
    // Mira sagte nur „Dot sagt, du sollst erst zu Mr. Okoro.“ (eiliger Spieler, 20.11.2026).
    const schritte = daten.quests.find((q) => q.kennung === "desertSprings.versoehnung")?.schritte;
    const kampf = schritte?.find(
      (s) => s.ereignis.art === "partie" && s.ereignis.begegnung === "desertSprings.clubkampf",
    );
    expect(kampf && zielangabe(kampf, daten, { briefGelesen: false })).toEqual({
      karte: "desertSprings.antiquariat",
      objekt: "okoro",
    });
    expect(kampf && zielangabe(kampf, daten, { briefGelesen: true })).toEqual({
      ort: "desertSprings",
      objekt: "mira",
    });
  });

  it("Umweg: die Kerze in der Erinnerung zeigt erst auf das Abzeichen im Saloon", () => {
    // Die Treppe im Laden führt erst nach dem Fund in die Erinnerung; vorher sagte sie nur
    // „Du gehst wieder hinunter.“ (Spieler-Durchlauf Akt 4, 1.12.2026).
    const schritte = daten.quests.find((q) => q.kennung === "ghostTown.fernpartie")?.schritte;
    const kerze = schritte?.[1];
    expect(kerze && zielangabe(kerze, daten, { abzeichenGefunden: false })).toEqual({
      karte: "ghostTown.saloon",
      objekt: "abzeichen",
    });
    expect(kerze && zielangabe(kerze, daten, { abzeichenGefunden: true })).toEqual({
      karte: "erinnerungSiedlung.huette",
      objekt: "kerze",
    });
  });

  it("Umweg über den Stand: zielangaben gibt die Dialogvariablen weiter", () => {
    const schritte = daten.quests.find((q) => q.kennung === "portDelacroix.tiefpunkt")?.schritte;
    const reihe = schritte?.findIndex((s) => s.ereignis.art === "aufgaben") ?? -1;
    const vorher = zielangaben(stand([quest("portDelacroix.tiefpunkt", reihe)]), daten);
    expect(vorher[0]).toEqual({ karte: "portDelacroix.turnhalle", objekt: "odile" });
    const nachher = zielangaben(
      stand([quest("portDelacroix.tiefpunkt", reihe)], { brettersammelnBegonnen: true }),
      daten,
    );
    expect(nachher[0]).toEqual({ ort: "portDelacroix", objekt: "remy" });
  });

  it("leitet eine Aufgabenrunde auf ihren Steller ab", () => {
    const sam = daten.quests.find((q) => q.kennung === "mapleFalls.viertesBrett")?.schritte[0];
    expect(sam && zielangabe(sam, daten)).toEqual({ ort: "mapleFalls", objekt: "sam" });
  });
});

describe("hatPfeil", () => {
  it("laufende Aufgabe mit Ziel ja, erledigte oder unbekannte nein", () => {
    const laufend = quest("mapleFalls.ersterAbend");
    expect(hatPfeil(laufend, daten)).toBe(true);
    expect(hatPfeil({ ...laufend, erledigt: true }, daten)).toBe(false);
    expect(hatPfeil(quest("mapleFalls.gibtEsNicht"), daten)).toBe(false);
  });
});

describe("wegweiser", () => {
  it("zeigt im Zimmer auf die Treppe nach unten, wenn Mama in der Küche wartet", () => {
    const angaben = zielangaben(stand([quest("mapleFalls.ersterAbend")]), daten);
    const ziel = angaben[0];
    if (!ziel) throw new Error("kein Ziel");
    const treppe = MAPLE.find((k) => k.kennung === "mapleFalls.zimmer")?.objekte.get("treppeUnten");
    expect(wegweiser("mapleFalls.zimmer", ziel, MAPLE)).toEqual(treppe);
  });

  it("zeigt im Wohnzimmer auf Mama selbst", () => {
    const ziel = { karte: "mapleFalls.wohnzimmer", objekt: "mutter" };
    const mama = MAPLE.find((k) => k.kennung === "mapleFalls.wohnzimmer")?.objekte.get("mutter");
    expect(wegweiser("mapleFalls.wohnzimmer", ziel, MAPLE)).toEqual(mama);
  });

  it("findet über zwei Karten den ersten Ausgang (Dachboden → Wohnzimmer über das Zimmer)", () => {
    const ziel = { karte: "mapleFalls.wohnzimmer", objekt: "mutter" };
    const treppe = MAPLE.find((k) => k.kennung === "mapleFalls.dachboden")?.objekte.get("treppe");
    expect(wegweiser("mapleFalls.dachboden", ziel, MAPLE)).toEqual(treppe);
  });

  it("findet Sam im Clubraum ohne Kartenangabe (Objekt im Ort gesucht)", () => {
    const ziel = { ort: "mapleFalls", objekt: "sam" };
    const schule = MAPLE.find((k) => k.kennung === "mapleFalls.aussen")?.objekte.get("schule");
    expect(wegweiser("mapleFalls.aussen", ziel, MAPLE)).toEqual(schule);
  });

  it("gibt null ohne Weg oder ohne Objekt auf der Zielkarte", () => {
    expect(wegweiser("mapleFalls.zimmer", { karte: "mapleFalls.zimmer" }, MAPLE)).toBeNull();
    expect(wegweiser("mapleFalls.zimmer", { karte: "irgendwo.nirgends" }, MAPLE)).toBeNull();
  });
});

describe("zielangaben", () => {
  it("nimmt ohne laufende Quest das Ziel aus „Was jetzt?“", () => {
    const s = stand([], { ersterAbendGesehen: true, ersteNachtGesehen: true });
    expect(zielangaben(s, daten)).toEqual([{ karte: "mapleFalls.aussen", objekt: "juno" }]);
  });

  it("stellt Hauptquests vor Nebenquests", () => {
    const s = stand([quest("mapleFalls.lilysSpringer", 1), quest("mapleFalls.ersterAbend")]);
    expect(zielangaben(s, daten)[0]).toEqual({ karte: "mapleFalls.wohnzimmer", objekt: "mutter" });
  });
});

describe("lueckenziel", () => {
  const vor = [{ kennung: "ghostTown.fernpartie", erledigt: true }];
  const variablen = { ersterAbendGesehen: true, ersteNachtGesehen: true, clubBeigetreten: true };
  it("zeigt vor der Meisterschaft erst auf Abe, solange der Weg zur Arena zu ist", () => {
    expect(lueckenziel(variablen, vor)?.angabe).toEqual({
      karte: "wegGhostCapital.leuchtturm",
      objekt: "abe",
    });
    expect(lueckenziel(variablen, vor)?.luecke).toBe("tagebuch.wasJetzt.capitalArenaLeuchtturm");
    const danach = lueckenziel({ ...variablen, abeGetroffen: true }, vor);
    expect(danach?.angabe).toEqual({ karte: "capitalArena.aussen" });
    expect(danach?.luecke).toBe("tagebuch.wasJetzt.capitalArena");
  });
});

describe("Felder ziel in quests.json", () => {
  it("nennen nur Objekte, die es auf ihrer Karte gibt", () => {
    const fehlend: string[] = [];
    const bilder = new Map<string, Kartenbild>();
    for (const ort of daten.orte)
      for (const b of kartenbilder(ort.kennung)) bilder.set(b.kennung, b);
    for (const q of daten.quests) {
      for (const s of q.schritte) {
        if (s.ziel && !bilder.get(s.ziel.karte)?.objekte.has(s.ziel.objekt)) {
          fehlend.push(`${q.kennung}: ${s.ziel.karte}/${s.ziel.objekt}`);
        }
      }
    }
    expect(fehlend).toEqual([]);
  });
});

describe("verfolgtesZiel (Pfeil nur auf Wunsch, 19.11.2026)", () => {
  const mitVerfolgung = (quests: Queststand[], verfolgt: string | null): Abenteuerstand => ({
    ...stand(quests),
    verfolgteQuest: verfolgt,
  });

  it("ohne verfolgte Quest gibt es kein Ziel, auch wenn Quests laufen", () => {
    expect(verfolgtesZiel(mitVerfolgung([quest("mapleFalls.ersterAbend")], null), daten)).toBe(
      null,
    );
  });

  it("zeigt nur auf die verfolgte Quest, nicht auf die erste laufende", () => {
    const s = mitVerfolgung(
      [quest("mapleFalls.dasBrett"), quest("mapleFalls.ersterAbend")],
      "mapleFalls.ersterAbend",
    );
    expect(verfolgtesZiel(s, daten)).toEqual({ karte: "mapleFalls.wohnzimmer", objekt: "mutter" });
  });

  it("folgt dem nächsten Schritt derselben Quest und endet, wenn sie erledigt ist", () => {
    const brett = (schritt: number) =>
      mitVerfolgung([quest("mapleFalls.dasBrett", schritt)], "mapleFalls.dasBrett");
    const daten2 = daten.quests.find((q) => q.kennung === "mapleFalls.dasBrett")?.schritte ?? [];
    const zweiter = daten2[1];
    expect(verfolgtesZiel(brett(1), daten)).toEqual(zweiter && zielangabe(zweiter, daten));
    const erledigt = mitVerfolgung(
      [{ ...quest("mapleFalls.dasBrett"), erledigt: true }],
      "mapleFalls.dasBrett",
    );
    expect(verfolgtesZiel(erledigt, daten)).toBe(null);
  });

  it("Befund des Autors: auf dem Dachboden zeigt der Pfeil aufs Brett, nie auf den Spiegel", () => {
    const spiegel = MAPLE.find((k) => k.kennung === "mapleFalls.dachboden")?.objekte.get("spiegel");
    const brett = verfolgtesZiel(
      mitVerfolgung([quest("mapleFalls.dasBrett")], "mapleFalls.dasBrett"),
      daten,
    );
    const zurMutter = verfolgtesZiel(
      mitVerfolgung([quest("mapleFalls.ersterAbend")], "mapleFalls.ersterAbend"),
      daten,
    );
    if (!brett || !zurMutter) throw new Error("Ziel fehlt");
    expect(zielkarte(brett, MAPLE)).toBe("mapleFalls.dachboden");
    expect(wegweiser("mapleFalls.dachboden", brett, MAPLE)).toEqual({ x: 7, y: 6 });
    // Zur Mutter: der Ausgang über die Treppe (1, 8), nicht der Spiegel (1, 3).
    expect(wegweiser("mapleFalls.dachboden", zurMutter, MAPLE)).toEqual({ x: 1, y: 8 });
    expect(wegweiser("mapleFalls.dachboden", zurMutter, MAPLE)).not.toEqual(spiegel);
  });

  it("Erinnerung: nach dem Schrittziel kommt der Einstieg der Quest (Befund 10.12.2026)", () => {
    const london = {
      ...stand([quest("riverton.flashbackLondon")], { bildschirmtischeGesehen: true }),
      verfolgteQuest: "riverton.flashbackLondon",
    };
    expect(verfolgteZiele(london, daten)).toEqual([
      { karte: "erinnerungLondon.kaffeehaus", objekt: "schachtisch" },
      { ort: "riverton", karte: "riverton.bahnhofshalle", objekt: "grosseUhr" },
    ]);
    expect(verfolgtesZiel(london, daten)).toEqual(verfolgteZiele(london, daten)[0]);
    // Alter Stand ohne Bildschirmtische (Befund des Autors 13.12.2026): erst der Umweg in den Park.
    const alt = mitVerfolgung([quest("riverton.flashbackLondon")], "riverton.flashbackLondon");
    expect(verfolgteZiele(alt, daten)[0]).toEqual({
      karte: "riverton.aussen",
      objekt: "bildschirmtische",
    });
  });
});
