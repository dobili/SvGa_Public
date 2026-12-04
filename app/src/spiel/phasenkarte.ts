/**
 * Inhalt der Karten für Mittelspiel und Endspiel in der Partieauswertung: Typ der Stellung, wo
 * die Phase beginnt, Merkmale, Seite, Buchstelle und der Trainer für „Üben“.
 *
 * Rolle im Gesamtbild: Empfehlung Q15-1 (vom Autor zum Bauen freigegeben): wie die
 * Eröffnungskarte (Name der Eröffnung am Ende der Theorie) bekommt der Beginn von Mittel- und
 * Endspiel eine Karte in der Zeitleiste. Die Einordnung rechnen schach/phasentypen.ts,
 * schach/mittelspieltypen.ts und schach/endspielmerkmale.ts; diese Datei wählt daraus Titel und
 * Merkmale und ordnet jedem Typ die Buchstelle (Kapitel, Abbildung aus dem Glossar) und den
 * Trainer zu, wie spiel/buchbezug.ts es für die Fehlerkategorien tut. Typen ohne eigenen Abschnitt
 * im Buch (Damenendspiel, Maroczy, Igel, Stonewall) bekommen keine Buchstelle.
 * Die Texte („Typischer Plan: …“) stehen in i18n unter phasenkarte.*.
 * Abhängigkeiten: schach/phasentypen.ts, schach/mittelspieltypen.ts, schach/endspielmerkmale.ts,
 * schach/stellung.ts, training/trainer.ts (Typ).
 */
import type { Color } from "chessops/types";
import { endspielbefunde, type Endspielbefund } from "../schach/endspielmerkmale";
import { mittelspielbefunde, type Mittelspielmerkmal } from "../schach/mittelspieltypen";
import { endspieltyp, qualitaetMehr, type Endspieltyp } from "../schach/phasentypen";
import { stellungAusFen } from "../schach/stellung";
import type { TrainerKennung } from "../training/trainer";

/** Wohin „Im Buch“ führt: eine Abbildung oder, ohne passende, das Kapitel. */
export interface Buchstelle {
  readonly kapitel: number;
  readonly abbildung: string | null;
}

/** Was „Üben“ öffnet. */
export interface Uebungsziel {
  readonly trainer: TrainerKennung;
  readonly thema: string | null;
}

/** Buchstelle und Trainer eines Typs; je null, wo das Buch oder die App keinen hat. */
interface Bezug {
  readonly buch: Buchstelle | null;
  readonly ueben: Uebungsziel | null;
}

/** Typ der Karte: ein Endspieltyp, ein Mittelspielmerkmal oder „mittelspiel“ ohne Merkmal. */
export type Kartentyp = Endspieltyp | Mittelspielmerkmal | "mittelspiel";

/** Eine Marke unter dem Titel, etwa „Mehrbauer Weiß“. */
export interface Kartenmerkmal {
  readonly merkmal: Mittelspielmerkmal | Endspielbefund["merkmal"];
  readonly seite: Color | null;
  readonly zahl: number;
}

/** Alles, was die Karte zeigt. */
export interface Phasenkarte {
  readonly phase: "mittelspiel" | "endspiel";
  readonly typ: Kartentyp;
  /** Wem der Typ gehört (Isolani, Qualität mehr …); null: beiden. */
  readonly seite: Color | null;
  readonly merkmale: readonly Kartenmerkmal[];
  readonly buch: Buchstelle | null;
  readonly ueben: Uebungsziel | null;
}

/** Kapitel des Buches, auf die die Karten verweisen. */
const BAUERN = 5;
const MITTELSPIEL = 6;
const ENDSPIEL = 8;
const VERTIEFUNG = 9;

const abb = (kapitel: number, abbildung: string | null): Buchstelle => ({ kapitel, abbildung });
const ueben = (trainer: TrainerKennung, thema: string | null = null): Uebungsziel => ({
  trainer,
  thema,
});

/** Endspiele: Kapitel 8 und 9 (Abbildungen aus den Glossarstellen und Abschnittsanfängen). */
const ENDSPIELBEZUG: Readonly<Record<Endspieltyp, Bezug>> = {
  bauern: { buch: abb(ENDSPIEL, "8.25"), ueben: ueben("endspiel", "endspiel:bauernendspiel") },
  turm: { buch: abb(VERTIEFUNG, "9.23"), ueben: ueben("endspiel", "endspiel:turmendspiel") },
  dame: { buch: null, ueben: ueben("endspiel", "endspiel:damenendspiel") },
  laeuferGleich: {
    buch: abb(VERTIEFUNG, "9.38"),
    ueben: ueben("endspiel", "endspiel:leichtfiguren"),
  },
  laeuferUngleich: {
    buch: abb(VERTIEFUNG, "9.35"),
    ueben: ueben("endspiel", "endspiel:leichtfiguren"),
  },
  springer: { buch: abb(VERTIEFUNG, "9.39"), ueben: ueben("endspiel", "endspiel:leichtfiguren") },
  laeuferSpringer: {
    buch: abb(VERTIEFUNG, "9.42"),
    ueben: ueben("endspiel", "endspiel:leichtfiguren"),
  },
  leichtfiguren: {
    buch: abb(VERTIEFUNG, "9.35"),
    ueben: ueben("endspiel", "endspiel:leichtfiguren"),
  },
  turmLeichtfigur: { buch: abb(VERTIEFUNG, "9.43"), ueben: ueben("endspiel") },
  qualitaet: { buch: abb(MITTELSPIEL, "6.27"), ueben: null },
  gemischt: { buch: abb(ENDSPIEL, null), ueben: ueben("endspiel") },
};

/** Mittelspiele: Kapitel 5 (Strukturen) und 6 (Rochaden, Wettrennen). */
const MITTELSPIELBEZUG: Readonly<Record<Mittelspielmerkmal | "mittelspiel", Bezug>> = {
  isolani: { buch: abb(BAUERN, "5.17"), ueben: ueben("struktur", "struktur:isolani") },
  haengendeBauern: {
    buch: abb(BAUERN, "5.20"),
    ueben: ueben("struktur", "struktur:haengendeBauern"),
  },
  karlsbad: { buch: abb(BAUERN, "5.32"), ueben: ueben("struktur", "struktur:minderheitsangriff") },
  igel: { buch: null, ueben: ueben("struktur", "struktur:raum") },
  maroczy: { buch: null, ueben: ueben("struktur", "struktur:raum") },
  stonewall: { buch: null, ueben: ueben("struktur", "struktur:loch") },
  franzoesischeKette: { buch: abb(BAUERN, "5.3"), ueben: ueben("struktur", "struktur:kette") },
  koenigsindischeKette: {
    buch: abb(MITTELSPIEL, "6.20"),
    ueben: ueben("struktur", "struktur:kette"),
  },
  offenesZentrum: { buch: abb(BAUERN, null), ueben: ueben("struktur", "struktur:offen") },
  geschlossenesZentrum: {
    buch: abb(BAUERN, null),
    ueben: ueben("struktur", "struktur:geschlossen"),
  },
  entgegengesetzteRochaden: { buch: abb(MITTELSPIEL, "6.6"), ueben: ueben("planbilanz") },
  ungleichfarbigeLaeufer: { buch: null, ueben: null },
  laeuferpaar: { buch: abb(BAUERN, "5.42"), ueben: null },
  mittelspiel: { buch: abb(MITTELSPIEL, null), ueben: ueben("planbilanz") },
};

/** Die Seite mit dem Turm bei Turm gegen Leichtfigur oder Qualität mehr; sonst null. */
function staerkereSeite(typ: Endspieltyp, brett: Parameters<typeof qualitaetMehr>[0]) {
  if (typ === "qualitaet") return qualitaetMehr(brett);
  if (typ !== "turmLeichtfigur") return null;
  return brett.pieces("white", "rook").size() > 0 ? "white" : "black";
}

/**
 * Die Karte zum Beginn einer Phase.
 * Eingaben: FEN der ersten Stellung der Phase, die Phase. Ausgabe: Karte oder null (unlesbare
 * Stellung).
 * Beispiel: Endspiel mit je einem Turm und Bauern → Typ „turm“, Buch Abb. 9.23, „Üben“ öffnet den
 * Endspieltrainer mit dem Thema Turmendspiel. Mittelspiel nach dem Abtausch im Damengambit →
 * Typ „karlsbad“ (Seite Weiß), Abb. 5.32.
 * Sonderfall: Mittelspiel ohne erkennbare Struktur → Typ „mittelspiel“ mit den drei Planfragen
 * aus Kapitel 6; Endspiel ohne eigenen Typ → „gemischt“ mit den Endspielregeln aus Kapitel 8.
 */
export function phasenkarte(fen: string, phase: "mittelspiel" | "endspiel"): Phasenkarte | null {
  const gelesen = stellungAusFen(fen);
  if (!gelesen.ok) return null;
  const { brett } = gelesen.wert;
  if (phase === "endspiel") {
    const typ = endspieltyp(brett);
    const merkmale = endspielbefunde(gelesen.wert, typ === "bauern");
    return { phase, typ, seite: staerkereSeite(typ, brett), merkmale, ...ENDSPIELBEZUG[typ] };
  }
  const [erster, ...rest] = mittelspielbefunde(brett);
  const typ = erster?.merkmal ?? "mittelspiel";
  const merkmale = rest.map((b) => ({ ...b, zahl: 0 }));
  return { phase, typ, seite: erster?.seite ?? null, merkmale, ...MITTELSPIELBEZUG[typ] };
}
