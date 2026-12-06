/**
 * Die Extras aus der App (Gamifizierung P7, E8): Rahmen, Hintergründe, Titel, Anstecker, Brett,
 * Figuren und Konfetti mit ihren Bedingungen.
 *
 * Rolle im Gesamtbild: Eine Zeile je Extra; training/extras.ts führt diese Liste mit der aus dem
 * Schach-Abenteuer (extraliste-spiel.ts) zusammen. Seit „Aussehen im Profilkopf“ (Wunsch des
 * Autors, 4.12.2026: deutlich mehr, allein mit der App erreichbar, über die Lernreise verteilt)
 * 13 Rahmen, 10 Hintergründe, 15 Titel und 6 Anstecker; seit 6.12.2026 dazu zwei Titel der
 * Kapiteltests („Prüfling“, „Buchkenner“, ohne neues Bild). Früh gibt es Kleines (erste Partie,
 * erste Übung), spät Seltenes (Stufe 10, zehn Themen in Gold). Die Bedingungen nutzen nur
 * vorhandene Zähler: Stufe, Orden der Buchteile, Meisterschaft je Trainer (P3) und die Abzeichen
 * des Profils (die zählen Partien, Siege, Serien, Rivalen, Ziele, Aufträge, Rekorde …).
 * Abhängigkeiten: training/extratypen.ts (Typ).
 */
import type { Bedingung, Extra } from "./extratypen";
import { KAPITEL_MIT_TEST } from "./kapiteltestgrenzen";

/**
 * Extras mit gezeichnetem Bild (Gemini-Schnittstelle, KI-erzeugt, 4.12.2026; Auswahl und Prüfung
 * durch Claude am Bild, Regel 7a). Ihr WebP liegt unter `extras/bilder/`, nicht im Vorab-Speicher
 * (vite.config.ts), sondern im Laufzeitspeicher nach dem ersten Ansehen (sw/extrabilder.ts); das
 * eigene SVG bleibt als Rückfall. Fehlt ein Name hier, gilt nur das SVG.
 */
const GEZEICHNET: ReadonlySet<string> = new Set([
  "rahmen-eiche",
  "rahmen-schachbrett",
  "rahmen-feder",
  "rahmen-springer",
  "rahmen-lorbeer",
  "rahmen-rubin",
  "rahmen-turm",
  "rahmen-sterne",
  "rahmen-krone",
  "hintergrund-pergament",
  "hintergrund-holzbrett",
  "hintergrund-garten",
  "hintergrund-abendrot",
  "hintergrund-bibliothek",
  "hintergrund-turniersaal",
  "hintergrund-kueste",
  "hintergrund-sternenhimmel",
  "hintergrund-nordlicht",
  "anstecker-bauer",
  "anstecker-flamme",
  "anstecker-springer",
  "anstecker-turm",
  "anstecker-dame",
  "anstecker-koenig",
]);

/**
 * Bild und Rückfall zu einer Kennung. Beispiel: „rahmen-lorbeer“ → WebP mit SVG als Rückfall;
 * „rahmen-bronze“ → nur das SVG.
 */
function bildfelder(kennung: string): Pick<Extra, "bild" | "rueckfall"> {
  const svg = `extras/${kennung}.svg`;
  return GEZEICHNET.has(kennung)
    ? { bild: `extras/bilder/${kennung}.webp`, rueckfall: svg }
    : { bild: svg };
}

/** Kurzform einer Bedingung über ein Abzeichen des Profils. */
function abzeichen(kennung: string): Bedingung {
  return { art: "abzeichen", kennung };
}

/** Kurzform einer Bedingung über Themen in Gold (Meisterschaft P3). */
function gold(anzahl: number, praefix: string | null): Bedingung {
  return { art: "meisterschaft", stufe: "gold", anzahl, praefix };
}

/** Ein schlichter Ring (Bronze, Silber, Gold): Farbe im Stil, Bild nur für die Kachel. */
function ring(wert: string, ab: number): Extra {
  return {
    kennung: `rahmen-${wert}`,
    art: "rahmen",
    wert,
    bedingung: { art: "stufe", ab },
    bild: `extras/rahmen-${wert}.svg`,
  };
}

/** Ein Rahmen mit Schmuck: Ring in `farbe`, darüber das Bild `extras/rahmen-<wert>.svg`. */
function schmuckrahmen(wert: string, bedingung: Bedingung, farbe: string): Extra {
  return {
    kennung: `rahmen-${wert}`,
    art: "rahmen",
    wert,
    bedingung,
    ...bildfelder(`rahmen-${wert}`),
    farbe,
    schmuck: true,
  };
}

/** Rahmen in der Reihenfolge der Lernreise. */
const RAHMEN: readonly Extra[] = [
  schmuckrahmen("eiche", abzeichen("erstePartie"), "#8a6a3b"),
  ring("bronze", 3),
  schmuckrahmen("schachbrett", { art: "stufe", ab: 4 }, "#3b2f25"),
  schmuckrahmen("feder", abzeichen("fehler"), "#5b7fa6"),
  schmuckrahmen("springer", abzeichen("siegOhneHilfe"), "#c9a227"),
  ring("silber", 6),
  schmuckrahmen("lorbeer", abzeichen("fuenfSilber"), "#5f8f3a"),
  schmuckrahmen("rubin", abzeichen("siegGegenStaerkeren"), "#b0263a"),
  schmuckrahmen("turm", abzeichen("partien100"), "#6b7280"),
  ring("gold", 9),
  schmuckrahmen("sterne", abzeichen("brillant"), "#2f4a8a"),
  // Ruhiger Goldglanz: der einzige bewegte Rahmen, ruht bei „Bewegung reduzieren“.
  { ...schmuckrahmen("glanz", gold(10, null), "#d9a514"), schmuck: false, bewegt: true },
  schmuckrahmen("krone", { art: "stufe", ab: 10 }, "#d9a514"),
];

/** Ein Hintergrund hinter Profilkopf und Vorschau (Bild `extras/hintergrund-<wert>.svg`). */
function hintergrund(wert: string, bedingung: Bedingung, bewegt = false): Extra {
  const extra: Extra = {
    kennung: `hintergrund-${wert}`,
    art: "hintergrund",
    wert,
    bedingung,
    ...bildfelder(`hintergrund-${wert}`),
  };
  return bewegt ? { ...extra, bewegt } : extra;
}

/** Hintergründe; immer frei sind Konfetti (wie bisher) und „Schlicht“ (extrawahl.ts). */
const HINTERGRUENDE: readonly Extra[] = [
  hintergrund("schachmuster", abzeichen("erstePartie")),
  hintergrund("pergament", abzeichen("ersteUebung")),
  hintergrund("holzbrett", { art: "stufe", ab: 4 }),
  hintergrund("garten", abzeichen("wochenziel4")),
  hintergrund("abendrot", abzeichen("woche")),
  hintergrund("bibliothek", abzeichen("kapitelUebungen")),
  hintergrund("turniersaal", abzeichen("partien50")),
  hintergrund("kueste", abzeichen("auftraege8")),
  hintergrund("sternenhimmel", { art: "stufe", ab: 7 }, true),
  hintergrund("nordlicht", abzeichen("rivalen10"), true),
];

/** Ein Titel unter dem Namen (Text „themen.titel.<wert>“). */
function titel(wert: string, bedingung: Bedingung, bild = "extras/titel-allgemein.svg"): Extra {
  return { kennung: `titel-${wert}`, art: "titel", wert, bedingung, bild };
}

/**
 * Bedingung über bestandene Kapiteltests; „alle“ sind die Kapitel mit Test (training/
 * kapiteltest.ts, KAPITEL_MIT_TEST: 1 bis 12, Kapitel 0 hat keinen).
 */
function kapiteltests(anzahl: number): Bedingung {
  return { art: "kapiteltests", anzahl };
}

/** Titel; die Meisterschaft (P3), Stufen, Orden, Abzeichen und Kapiteltests schalten sie frei. */
const TITEL: readonly Extra[] = [
  titel("lehrling", abzeichen("ersteUebung")),
  titel("pruefling", kapiteltests(1)),
  titel("fragensteller", abzeichen("warum")),
  titel("sammler", abzeichen("sammlung")),
  titel("eroeffnungskenner", gold(1, "falle")),
  titel("taktiker", gold(5, "taktik"), "extras/titel-taktiker.svg"),
  titel("endspielkenner", gold(3, "endspiel"), "extras/titel-endspielkenner.svg"),
  titel("strukturdenker", gold(3, "struktur")),
  titel("zielstrebig", abzeichen("zehnZiele")),
  titel("rekordjaeger", abzeichen("dreiRekorde")),
  titel("botbezwinger", abzeichen("rivalen3")),
  // Monatsturnier gegen Bots (6.12.2026): Platz 1 mit allen fünf Partien.
  titel("turniersieger", abzeichen("turniersieg")),
  titel("ausdauernd", abzeichen("wochenziel12")),
  titel("rechner", abzeichen("alleTaktikGold")),
  titel("endspielkuenstler", gold(6, "endspiel")),
  titel("buecherwurm", { art: "orden", gruppe: "buchteile" }),
  titel("buchkenner", kapiteltests(KAPITEL_MIT_TEST.length)),
  titel("meisterplaner", { art: "stufe", ab: 10 }),
];

/** Ein Anstecker: kleines Abzeichen am Rand des Porträts (Bild `extras/anstecker-<wert>.svg`). */
function anstecker(wert: string, bedingung: Bedingung): Extra {
  return {
    kennung: `anstecker-${wert}`,
    art: "anstecker",
    wert,
    bedingung,
    ...bildfelder(`anstecker-${wert}`),
  };
}

/** Anstecker am Porträt, je einer zur Wahl (neue Art seit 4.12.2026). */
const ANSTECKER: readonly Extra[] = [
  anstecker("bauer", abzeichen("ersterSieg")),
  anstecker("flamme", abzeichen("woche")),
  anstecker("springer", abzeichen("trainer")),
  anstecker("turm", abzeichen("kurzerProzess")),
  anstecker("dame", abzeichen("umwandlung")),
  anstecker("koenig", abzeichen("erstesGold")),
];

/**
 * Brett, Figuren und Konfetti (Auswahl E8): Figurensatz „Gold“ ab Stufe 5, Konfettifarben ab
 * Stufe 2, Brett „Nacht und Gold“ mit allen Orden der Buchteile.
 */
const SONSTIGE: readonly Extra[] = [
  {
    kennung: "brett-nacht-gold",
    art: "brett",
    wert: "nacht-gold",
    bedingung: { art: "orden", gruppe: "buchteile" },
    bild: "extras/brett-nacht-gold.svg",
  },
  {
    kennung: "figuren-gold",
    art: "figuren",
    wert: "gold",
    bedingung: { art: "stufe", ab: 5 },
    bild: "figuren/gold/wK.svg",
  },
  {
    kennung: "konfetti-bunt",
    art: "konfetti",
    wert: "bunt",
    bedingung: { art: "stufe", ab: 2 },
    bild: "extras/konfetti-bunt.svg",
  },
];

/** Alle Extras der App in der Reihenfolge der Kacheln. */
export const APP_EXTRAS: readonly Extra[] = [
  ...RAHMEN,
  ...HINTERGRUENDE,
  ...TITEL,
  ...ANSTECKER,
  ...SONSTIGE,
];
