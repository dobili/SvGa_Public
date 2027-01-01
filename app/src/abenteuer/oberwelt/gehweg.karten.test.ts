/**
 * Dauertest und Messlauf geführte Wege (Befund des Autors, 7.12.2026, Spieltest P7): Jeder
 * `#gehe`-Moment aller Dialoge (gehmomente.json, pipeline/abenteuer/gehweg.py) wird auf allen
 * Fassungen seiner Karte mit der Wegfindung der App gerechnet (gehwegpruefung.ts). Befunde: haengt,
 * umweg, flackert, durch_moebel, ueberlappt. Ausnahmen mit Grund in GEPRUEFT; die Zahl der offenen
 * Befunde darf OBERGRENZE nicht übersteigen (Ziel 0, darf nur sinken).
 * Messlauf mit Liste, alt und neu: GEHWEG_ZEIGEN=1 npx vitest run src/abenteuer/oberwelt/gehweg.karten.test.ts
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Sperrangabe, Tiledkarte } from "./begehbar";
import type { Feld } from "./gefuehrterweg";
import { verzug } from "./wegzeit";
import {
  bahnVon,
  bereiteKarte,
  feldAus,
  rechneGang,
  ueberlappen,
  type Befund,
  type Gang,
  type Kartendaten,
  type Moment,
  type Verfahren,
} from "./gehwegpruefung";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const momente = JSON.parse(readFileSync(new URL("./gehmomente.json", import.meta.url), "utf8")) as {
  karten: Record<string, string[]>;
  momente: Moment[];
};

/** Befund (Schlüssel „Art:Datei:Zeile:wer>ziel“) → Grund, warum er bleiben darf. */
const GEPRUEFT: Readonly<Record<string, string>> = {
  // Bus in Cedar Creek (Befund des Autors zu 0.4.2, 19.12.2026): Coach und Sam warten unsichtbar
  // im Bus (auftritt.wartet), deshalb setzt gehweg.py den Helden auch an den Karteneingang. Dort
  // beginnt team_kommt nie (Start an Haltestelle, Plakat oder bei Mr. Kettering); nur von dort aus
  // laufen beide auf dem schmalen Zedernpfad nebeneinander. Schlüssel mit Knoten statt Zeile
  // (22.12.2026): Zwei neue Zeilen darüber machten die Ausnahme sonst ungültig.
  "ueberlappt:cedar-creek-aussen:team_kommt:coachCedar+samCedar":
    "Lage unmöglich: team_kommt startet nie am Karteneingang",
  // Finale (1.1.2027): Die Fassung „danach“ gilt erst im Epilog, das Finale ist dann lange gespielt.
  "flackert:capital-arena-halle:655:held>13,7":
    "Lage unmöglich: In der Fassung danach wird kein Finale mehr gespielt",
  // Auswärtsspiel (24.12.2026): Zwei Sätze vorher ist sie mit #gehe von ihrem Stuhl (16,8) auf 12,10
  // gegangen; ohne verteilte Bretter geht sie als Begleiterin mit und sitzt dort nie.
  "haengt:cedar-creek-bibliothek:333:juno>13,9":
    "Lage unmöglich: Juno sitzt nach dem Ergebnis nicht mehr am Brett (16,8)",
};
/** Höchstens so viele offene Befunde (Verfahren „neu“); Stand 7.12.2026: 0 (alt: 84). */
const OBERGRENZE = 0;

const katalog: Record<string, Sperrangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  const inhalt = readFileSync(new URL(`moebel/${datei}`, INHALTE), "utf8");
  Object.assign(katalog, (JSON.parse(inhalt) as { moebel: Record<string, Sperrangabe> }).moebel);
}

const karten = new Map<string, Kartendaten>();
function karte(datei: string): Kartendaten {
  let k = karten.get(datei);
  if (!k) {
    const roh = JSON.parse(readFileSync(new URL(datei, INHALTE), "utf8")) as Tiledkarte;
    karten.set(datei, (k = bereiteKarte(datei, roh, katalog)));
  }
  return k;
}

/** Ein gerechneter Gang mit Fassung und Lage des Helden. */
interface Fall {
  readonly m: Moment;
  readonly gang: Gang;
  /** Startverzug in ms (neu: wegzeit.ts, verzug; alt: alle zugleich). */
  readonly ab: number;
}

/**
 * Die Gänge einer Zeile in einer Fassung und Lage des Helden, nacheinander geplant wie in der App
 * (useBuehne.ts): Jeder spätere Weg kennt die Zielfelder der früheren (fuehrungsschicht.ts).
 */
function zeilengaenge(
  wege: readonly Moment[],
  datei: string,
  held: readonly number[],
  v: Verfahren,
) {
  const faelle: Fall[] = [];
  const enden: Feld[] = [];
  const namen: string[] = [];
  for (const m of wege) {
    const start = m.wer === "held" ? held : (m.start[0] ?? held);
    const gang = rechneGang(karte(datei), m, feldAus(start), feldAus(held), v, { namen, enden });
    if (!gang) continue;
    namen.push(m.wer);
    const andere = faelle.map((f) => bahnVon(f.gang, f.ab));
    const ab = v === "neu" ? verzug(bahnVon(gang), andere) : 0;
    faelle.push({ m, gang, ab });
    enden.push(gang.ende);
  }
  return faelle;
}

/** Alle Befunde eines Verfahrens, je Schlüssel einer (der erste). */
function befunde(v: Verfahren): Map<string, Befund> {
  const alle = new Map<string, Befund>();
  const zeilen = new Map<string, Moment[]>();
  for (const m of momente.momente) {
    const zeile = `${m.datei}:${m.zeile}:${JSON.stringify(m.held)}:${JSON.stringify(m.lagen)}`;
    zeilen.set(zeile, [...(zeilen.get(zeile) ?? []), m]);
  }
  for (const wege of zeilen.values()) {
    const erster = wege[0] as Moment;
    for (const datei of momente.karten[erster.karte] ?? []) {
      for (const held of erster.held) {
        const faelle = zeilengaenge(wege, datei, held, v);
        for (const f of faelle)
          for (const b of f.gang.befunde) if (!alle.has(b.schluessel)) alle.set(b.schluessel, b);
        meldeUeberlappungen(faelle, `${datei}, Held ${held.join(",")}`, alle);
      }
    }
  }
  return alle;
}

/** Je zwei Gänge derselben Zeile, die sich zugleich zu nahe kommen: ein Befund „ueberlappt“. */
function meldeUeberlappungen(faelle: readonly Fall[], ort: string, alle: Map<string, Befund>) {
  for (let i = 0; i < faelle.length; i++) {
    for (let j = i + 1; j < faelle.length; j++) {
      const [a, b] = [faelle[i] as Fall, faelle[j] as Fall];
      if (a.m.wer === b.m.wer || !ueberlappen(a.gang, b.gang, a.ab, b.ab)) continue;
      const schluessel = `ueberlappt:${a.m.datei}:${a.m.knoten}:${a.m.wer}+${b.m.wer}`;
      if (!alle.has(schluessel)) alle.set(schluessel, { art: "ueberlappt", schluessel, text: ort });
    }
  }
}

describe("Geführte Wege (#gehe) auf den echten Karten", () => {
  it("haben höchstens OBERGRENZE offene Befunde (Ziel 0)", () => {
    const neu = befunde("neu");
    const offen = [...neu.values()].filter((b) => !GEPRUEFT[b.schluessel]);
    if (process.env.GEHWEG_ZEIGEN) {
      const alt = befunde("alt");
      const zahl = (m: Map<string, Befund>, art: string) =>
        [...m.values()].filter((b) => b.art === art).length;
      for (const art of ["haengt", "umweg", "flackert", "durch_moebel", "ueberlappt"])
        console.log(`${art}: alt ${zahl(alt, art)}, neu ${zahl(neu, art)}`);
      for (const b of alt.values()) console.log(`alt ${b.schluessel} – ${b.text}`);
      for (const b of offen) console.log(`neu ${b.schluessel} – ${b.text}`);
    }
    expect(offen.length).toBeLessThanOrEqual(OBERGRENZE);
  }, 120_000);
});
