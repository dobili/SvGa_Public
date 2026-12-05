/**
 * Gegner des Tages (Auftrag G, vom Autor freigegeben, 5.12.2026): Nach dem Abspann fordert jeden
 * Kalendertag ein anderer bekannter Gegner aus der Geschichte den Helden zu einer Partie heraus,
 * stärker als in der Geschichte. Der erste Sieg des Tages bringt einen Preis (Münzen oder eine
 * Verbrauchskarte). So hat der Leser nach dem Ende einen Grund wiederzukommen.
 *
 * Rolle im Gesamtbild: reine Regeln. oberwelt/useAusloeser.ts öffnet beim Ansprechen des heutigen
 * Gegners den Dialog `gegner-des-tages.herausforderung` (Ink) statt seines eigenen, die Wirkung
 * `beginneTagespartie()` baut mit `auftragDesTages` (oberwelt/tagespartie.ts) die Partie,
 * regeln/rueckweg.ts schreibt Ausgang und Preis, das Tagebuch zeigt den Gegner mit Zielpfeil
 * (oberwelt/Tagesgegnerzeile.tsx, regeln/verfolgung.ts).
 * „Heute“ ist der Kalendertag des Geräts, nicht die Spieluhr: Wer an einem neuen Tag spielt,
 * bekommt einen neuen Gegner (Vorgabe des Auftrags).
 * Speicher: nur Dialogvariablen (`tagesgegnerSiegAm` und andere, unten), kein neues Feld; ältere
 * Stände laden unverändert.
 * Abhängigkeiten: regeln/gegnerstaerke.ts, schnittstelle/gegnerprofil.ts, schnittstelle/spielstand.ts.
 */
import type { Gegnerprofil, Gerechnetestaerke } from "../schnittstelle/gegnerprofil";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { POST_GAME_AUFSCHLAG, gerechneteStaerke, zielElo } from "./gegnerstaerke";

/** Vorsilbe der Begegnung einer Tagespartie und Kennung der Verfolgung im Tagebuch. */
export const TAGESGEGNER = "tagesgegner";
/** Der Dialogknoten der Herausforderung (inhalte/abenteuer/dialoge/de/gegner-des-tages.ink). */
export const TAGESDIALOG = "gegner-des-tages.herausforderung";

/** Dialogvariablen (Ink deklariert dieselben Namen). */
export const TAGESVARIABLEN = {
  /** Figurname des heutigen Gegners („coachDelgado“), gesetzt beim Ansprechen. */
  figur: "tagesgegner",
  /** Der Kalendertag des Geräts beim Ansprechen („2026-12-05“). */
  heute: "tagesgegnerHeute",
  /** Tag des letzten Siegs gegen einen Gegner des Tages; danach ist der Tag erledigt. */
  siegAm: "tagesgegnerSiegAm",
  /** Tag, an dem der Leser „Erst reden“ gewählt hat: das nächste Ansprechen öffnet den eigenen Dialog. */
  vertagt: "tagesgegnerVertagt",
  /** Ausgang der letzten Tagespartie, bis die Rückmeldung ihn liest (Ink setzt ihn auf ""). */
  ausgang: "ausgangTagesgegner",
  /** Preis des letzten Siegs: Münzen (0 ohne) und Karte (Kennung, "" ohne). */
  muenzen: "tagesgegnerMuenzen",
  karte: "tagesgegnerKarte",
  /** Tag, an dem der Brief des Tages schon gemeldet wurde (oberwelt/useTagesbrief.ts). */
  gemeldet: "tagesgegnerGemeldet",
} as const;

/**
 * Die Gegner, die in Frage kommen (gegner.json): bekannte Gegner der Geschichte, die nach dem
 * Abspann noch auf ihrer Karte stehen (orte.json ohne Bedingung, die nach dem Abschied wegfällt;
 * Tagesablauf hält sie im Ort; geprüft gegen den Endstand der Gesamtsimulation, ENTSCHEIDUNGEN
 * 5.12.2026). Die Reihenfolge wechselt die Orte ab, damit zwei Tage hintereinander verschieden
 * weit weg führen. Nicht dabei: Big Joe (verlässt die Kantine nach Akt 3), Victor (Rivale, eigene
 * Revanche), Ambrose (fort), Turniergegner der Arena (nur im Turnier), Sol (steht nach Wards
 * Bleiben nur, wenn das Drachenfest vorbei ist, eine Nebenquest).
 */
export const TAGESGEGNER_KANDIDATEN: readonly string[] = [
  "mapleFalls.coachDelgado",
  "desertSprings.buck",
  "cedarCreek.okafor",
  "portDelacroix.batiste",
  "riverton.harlan",
  "summitCity.ward",
  "mapleFalls.skaterJo",
  "siliconBay.lin",
  "ironwood.gus",
  "portDelacroix.odile",
  "cedarCreek.rosa",
  "riverton.slick",
  "siliconBay.dash",
  "desertSprings.mira",
  "pinewoodCamp.hollis",
];

/**
 * Höchstens so viel über der Abenteuerwertung des Lesers spielt der Gegner des Tages. Warum 200:
 * Nach Elo gewinnt der Leser dann etwa jede vierte Partie (Erwartung 24 %); mehr wäre an einem
 * einzelnen Tag kaum zu schaffen, weniger wäre keine Herausforderung nach dem Finale.
 */
export const TAGESGEGNER_ABSTAND = 200;
/** Münzen als Preis (eine Clubrunde bringt 10, eine erste Nadel 50; muenzen.ts). */
export const TAGESPREIS_MUENZEN = 40;
/**
 * Verbrauchskarten als Preis (karten.json, Art „verbrauch“): ohne Ambroses Karten (er ist nach dem
 * Abschied fort, regeln/abwesenheit.ts) und ohne Vorgaben (Stufe „stark“).
 */
export const TAGESPREIS_KARTEN: readonly string[] = [
  "zweiteChance",
  "schutzengel",
  "kuehlerKopf",
  "grossesMaul",
  "waage",
  "remisangebot",
  "auszeit",
  "langeAuszeit",
];
/** Unter diesem Zufallswert gibt es Münzen, sonst eine Karte (halb und halb). */
const MUENZEN_ANTEIL = 0.5;
const MS_JE_TAG = 86_400_000;
const ZWEISTELLIG = 2;

type Variablen = Abenteuerstand["dialogvariablen"];

/**
 * Der Kalendertag des Geräts als „JJJJ-MM-TT“ (lokale Zeit, nicht UTC: Um 0:30 Uhr in Berlin ist
 * schon der neue Tag). Beispiel: 5.12.2026, 23:59 Ortszeit → „2026-12-05“.
 */
export function tagDesGeraets(jetzt: Date): string {
  const zwei = (n: number) => String(n).padStart(ZWEISTELLIG, "0");
  return `${jetzt.getFullYear()}-${zwei(jetzt.getMonth() + 1)}-${zwei(jetzt.getDate())}`;
}

/** Tage seit dem 1.1.1970 zu „JJJJ-MM-TT“. Beispiel: „1970-01-02“ → 1. */
export function tagnummer(tag: string): number {
  const [jahr, monat, tagImMonat] = tag.split("-").map(Number);
  return Math.round(Date.UTC(jahr ?? 1970, (monat ?? 1) - 1, tagImMonat ?? 1) / MS_JE_TAG);
}

/**
 * Der Gegner des Tages (Kennung aus gegner.json), deterministisch aus dem Datum: der Reihe nach
 * durch die Liste, ein Tag ein Gegner. So kommt an zwei Tagen hintereinander nie derselbe, und
 * jeder ist nach 15 Tagen wieder dran. Beispiel: „1970-01-01“ → erster der Liste.
 */
export function gegnerDesTages(
  tag: string,
  kandidaten: readonly string[] = TAGESGEGNER_KANDIDATEN,
): string {
  const anzahl = kandidaten.length;
  return kandidaten[((tagnummer(tag) % anzahl) + anzahl) % anzahl] ?? "";
}

/** Ist die Geschichte zu Ende (Abschied auf der Treppe gesehen, capital-arena-aussen.ink)? */
export function nachDemAbspann(variablen: Variablen): boolean {
  return variablen.abschiedGesehen === true;
}

/** Hat der Leser heute schon einen Gegner des Tages besiegt? */
export function heuteBesiegt(variablen: Variablen, tag: string): boolean {
  return variablen[TAGESVARIABLEN.siegAm] === tag;
}

/** Steht heute eine Herausforderung aus: nach dem Abspann und heute noch nicht besiegt. */
export function herausforderungOffen(variablen: Variablen, tag: string): boolean {
  return nachDemAbspann(variablen) && !heuteBesiegt(variablen, tag);
}

/**
 * Öffnet das Ansprechen dieser Figur heute die Herausforderung? Ja, wenn sie offen ist, die Figur
 * der Gegner des Tages ist und der Leser nicht gerade „Erst reden“ gewählt hat (dann einmal der
 * eigene Dialog). Beispiel: Coach Delgado am Tag des Coachs nach dem Abspann → true.
 */
export function oeffnetHerausforderung(
  figurGegner: string | undefined,
  variablen: Variablen,
  tag: string,
): boolean {
  if (!figurGegner || !herausforderungOffen(variablen, tag)) return false;
  if (figurGegner !== gegnerDesTages(tag)) return false;
  return variablen[TAGESVARIABLEN.vertagt] !== tag;
}

/**
 * Was das Ansprechen einer Figur für den Gegner des Tages bedeutet: den Dialog der Herausforderung
 * (mit seinen Variablen) oder null für den eigenen Dialog der Figur. Nach „Erst etwas anderes“
 * öffnet das nächste Ansprechen einmal den eigenen Dialog und hebt die Vertagung auf, damit das
 * übernächste wieder herausfordert. Beispiel: Coach Delgado an seinem Tag → TAGESDIALOG.
 */
export function ansprechenAmTag(
  figurGegner: string | undefined,
  variablen: Variablen,
  tag: string,
): { readonly dialog: string | null; readonly variablen: Variablen } {
  if (oeffnetHerausforderung(figurGegner, variablen, tag) && figurGegner) {
    return { dialog: TAGESDIALOG, variablen: variablenDerHerausforderung(figurGegner, tag) };
  }
  const vertagt = figurGegner === gegnerDesTages(tag) && variablen[TAGESVARIABLEN.vertagt] === tag;
  return { dialog: null, variablen: vertagt ? { [TAGESVARIABLEN.vertagt]: "" } : {} };
}

/** Der Figurname zur Gegnerkennung. Beispiel: „mapleFalls.coachDelgado“ → „coachDelgado“. */
export function figurDesGegners(gegner: string): string {
  return gegner.slice(gegner.indexOf(".") + 1);
}

/** Die Variablen für den Dialog der Herausforderung (gesetzt beim Ansprechen). */
export function variablenDerHerausforderung(gegner: string, tag: string): Variablen {
  return { [TAGESVARIABLEN.figur]: figurDesGegners(gegner), [TAGESVARIABLEN.heute]: tag };
}

/**
 * Die Zielstärke der Tagespartie: Stärke des Gegners in der Geschichte plus Aufschlag des
 * zweiten Durchlaufs (R10, +300), aber höchstens Wertung des Lesers plus 200. Ohne Wertung gilt
 * die Annahme für Einsteiger (gegnerstaerke.ts). Beispiel: Coach Delgado (E + 220), E = A = 1000
 * → 1520, gedeckelt auf 1200; Skater Jo (A − 100), A = 1000 → 1200.
 */
export function zielDesTages(
  profil: Pick<Gegnerprofil, "staerke">,
  wertung: { readonly aktuell: number | null; readonly eingang: number | null },
): number {
  const basis = zielElo(profil.staerke, wertung);
  const deckel = (wertung.aktuell ?? wertung.eingang ?? basis) + TAGESGEGNER_ABSTAND;
  return Math.min(basis + POST_GAME_AUFSCHLAG, deckel);
}

/** Stufe je Phase und Häufigkeit der Tagespartie (regeln/gegnerstaerke.ts), Zustand normal. */
export function staerkeDesTages(
  profil: Pick<Gegnerprofil, "staerke" | "phasenversatz">,
  wertung: { readonly aktuell: number | null; readonly eingang: number | null },
): Gerechnetestaerke {
  const aufschlag = zielDesTages(profil, wertung) - zielElo(profil.staerke, wertung);
  return gerechneteStaerke(profil, { haeufigkeitsfaktor: 1, ueberheblich: 1 }, wertung, aufschlag);
}

/** Begegnung einer Tagespartie. Beispiel: „mapleFalls.coachDelgado“ → „tagesgegner.mapleFalls.coachDelgado“. */
export function begegnungDesTages(gegner: string): string {
  return `${TAGESGEGNER}.${gegner}`;
}

/** Der Gegner einer Tagespartie aus ihrer Begegnung, sonst null. */
export function gegnerDerTagespartie(begegnung: string): string | null {
  const vorsilbe = `${TAGESGEGNER}.`;
  return begegnung.startsWith(vorsilbe) ? begegnung.slice(vorsilbe.length) : null;
}

/** Der Preis eines Siegs: Münzen oder eine Karte aus der Liste, nach dem Zufallswert (0 bis 1). */
export type Tagespreis =
  | { readonly art: "muenzen"; readonly anzahl: number }
  | { readonly art: "karte"; readonly karte: string };

/** Beispiel: zufall 0,2 → 40 Münzen; 0,5 → erste Karte der Liste; 0,99 → letzte. */
export function tagespreis(zufall: number): Tagespreis {
  if (zufall < MUENZEN_ANTEIL) return { art: "muenzen", anzahl: TAGESPREIS_MUENZEN };
  const anteil = (zufall - MUENZEN_ANTEIL) / (1 - MUENZEN_ANTEIL);
  const index = Math.min(
    TAGESPREIS_KARTEN.length - 1,
    Math.floor(anteil * TAGESPREIS_KARTEN.length),
  );
  return { art: "karte", karte: TAGESPREIS_KARTEN[index] ?? "zweiteChance" };
}

/** Eine Karte mehr im Besitz (wie die Questwirkung „karte“, regeln/quests.ts). */
function mitKarte(stand: Abenteuerstand, karte: string, jetzt: Date): Abenteuerstand {
  const da = stand.karten.some((k) => k.kennung === karte);
  const karten = da
    ? stand.karten.map((k) => (k.kennung === karte ? { ...k, anzahl: k.anzahl + 1 } : k))
    : [...stand.karten, { kennung: karte, anzahl: 1, erhalten: jetzt.toISOString() }];
  return { ...stand, karten };
}

/**
 * Der Stand nach einer Tagespartie: Ausgang für die Rückmeldung; beim ersten Sieg des Tages
 * (Tag des Partieendes) der Preis und `tagesgegnerSiegAm`. Ein zweiter Sieg am selben Tag bringt
 * nichts (der Dialog bietet dann ohnehin keine Partie mehr an). `zufall` wählt den Preis.
 * Beispiel: Sieg am 5.12., noch kein Sieg heute, zufall 0,1 → 40 Münzen mehr, siegAm „2026-12-05“.
 */
export function standNachTagespartie(
  stand: Abenteuerstand,
  ausgang: string,
  beendet: Date,
  zufall: number,
): Abenteuerstand {
  const tag = tagDesGeraets(beendet);
  const leer = {
    [TAGESVARIABLEN.ausgang]: ausgang,
    [TAGESVARIABLEN.muenzen]: 0,
    [TAGESVARIABLEN.karte]: "",
  };
  if (ausgang !== "sieg" || heuteBesiegt(stand.dialogvariablen, tag)) {
    return { ...stand, dialogvariablen: { ...stand.dialogvariablen, ...leer } };
  }
  const preis = tagespreis(zufall);
  const mitPreis =
    preis.art === "muenzen"
      ? { ...stand, muenzen: stand.muenzen + preis.anzahl }
      : mitKarte(stand, preis.karte, beendet);
  const variablen = {
    ...leer,
    [TAGESVARIABLEN.siegAm]: tag,
    [TAGESVARIABLEN.muenzen]: preis.art === "muenzen" ? preis.anzahl : 0,
    [TAGESVARIABLEN.karte]: preis.art === "karte" ? preis.karte : "",
  };
  return { ...mitPreis, dialogvariablen: { ...mitPreis.dialogvariablen, ...variablen } };
}
