/**
 * Liest den Spielstand des Schach-Abenteuers aus Rohdaten: das Feld `abenteuer` der Nutzerdaten
 * (Format 11, Entscheidung A3), auch in ruhenden Plätzen und Sicherungen (abenteuerplaetzeLesen.ts).
 *
 * Rolle im Gesamtbild: Bis 4.12.2026 in abenteuer/regeln/spielstand.ts. Der Speicher liest beim
 * Start jede Nutzerdaten, auch in der Buch-Fassung ohne Spiel; damit dort kein Spielcode im
 * Startpfad liegt (bau/startpfad.ts), steht das reine Lesen hier und braucht vom Spiel nur den
 * Vertrag (schnittstelle/: Typen, Version, Vorgaben). Alles Unlesbare wird null (kein Spielstand),
 * damit ein kaputtes Spielfeld nie die übrigen Daten des Lesers blockiert. Die Felder werden nur
 * grob geprüft (Typ und Version).
 * Abhängigkeiten: abenteuer/schnittstelle/spielstand.ts, abenteuer/schnittstelle/aufgaben.ts (Typen).
 */
import type { Aufgabenauftrag, Aufgabenergebnis } from "../abenteuer/schnittstelle/aufgaben";
import {
  ABENTEUER_VERSION,
  A_START,
  STARTPOSITION,
  heldfigurAus,
  type Abenteuerstand,
  type Ergebniskarte,
  type Partiekarten,
  type Revanche,
  type Weltposition,
} from "../abenteuer/schnittstelle/spielstand";
import type { GezeigteAktseite } from "../abenteuer/schnittstelle/aktseiten";
import type { Kartenbesitz } from "../abenteuer/schnittstelle/karten";
import {
  besitzUmgeschrieben,
  kennungenUmgeschrieben,
  partiekartenUmgeschrieben,
} from "./kartenzusammenlegung";

type Roh = Record<string, unknown>;

function istObjekt(wert: unknown): wert is Roh {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

/**
 * Der Spielstand aus Rohdaten (IndexedDB oder Sicherung), oder null ohne Spielstand.
 *
 * Sonderfälle: Eine neuere Version als ABENTEUER_VERSION wird null (das Spiel sagt dann „Spielstand
 * aus einer neueren Version“, die übrigen Daten bleiben nutzbar); fehlende Listen werden leer.
 */
export function abenteuerstandAus(roh: unknown): Abenteuerstand | null {
  if (!istObjekt(roh) || roh.version !== ABENTEUER_VERSION) return null;
  if (typeof roh.begonnen !== "string" || !istObjekt(roh.held) || !istObjekt(roh.handlung)) {
    return null;
  }
  const position = istObjekt(roh.position) ? (roh.position as unknown as Weltposition) : null;
  const handlung = roh.handlung as unknown as Abenteuerstand["handlung"];
  return {
    version: ABENTEUER_VERSION,
    begonnen: roh.begonnen,
    eingangswertung: zahl(roh.eingangswertung),
    eingangPartien: zahl(roh.eingangPartien),
    wertung: zahl(roh.wertung) || zahl(roh.eingangswertung) || A_START,
    appWertungZuletzt: typeof roh.appWertungZuletzt === "number" ? roh.appWertungZuletzt : null,
    wertungPartien: zahl(roh.wertungPartien),
    ...aufholAus(roh),
    ...anfangAus(roh.anfang),
    laufendeWertung: laufendeWertungAus(roh.laufendeWertung),
    held: { name: text(roh.held.name), figur: heldfigurAus(roh.held.figur) },
    handlung,
    position: position ?? STARTPOSITION,
    ...listenAus(roh),
    laufendePartie: typeof roh.laufendePartie === "string" ? roh.laufendePartie : null,
    partiekarten: partiekartenAus(roh.partiekarten),
    ...aufgabenAus(roh),
    runden: liste(roh.runden),
    ...ergebniskarteAus(roh.ergebniskarte),
    ...(typeof roh.nachErgebnis === "string" ? { nachErgebnis: roh.nachErgebnis } : {}),
    ...(typeof roh.rueckmeldungOffen === "string"
      ? { rueckmeldungOffen: roh.rueckmeldungOffen }
      : {}),
    ...(typeof roh.gespraechVersuche === "number"
      ? { gespraechVersuche: roh.gespraechVersuche }
      : {}),
    dialogvariablen: istObjekt(roh.dialogvariablen)
      ? mitSimultanpunkten(roh.dialogvariablen as Abenteuerstand["dialogvariablen"])
      : {},
    vorratGenutzt: liste<unknown>(roh.vorratGenutzt).filter(
      (k): k is string => typeof k === "string",
    ),
    ...freieVariantenAus(roh.freieVarianten),
    spielzeitSekunden: zahl(roh.spielzeitSekunden),
    spielzeitJeOrt: istObjekt(roh.spielzeitJeOrt)
      ? (roh.spielzeitJeOrt as Readonly<Record<string, number>>)
      : {},
    ...(typeof roh.verfolgteQuest === "string" ? { verfolgteQuest: roh.verfolgteQuest } : {}),
    // Spieluhr (regeln/spieluhr.ts): ohne diese Zeile stand sie nach jedem Neuladen wieder auf 6 Uhr
    // (Befund der Verdeckungs- und Tierfotos, 23.11.2026).
    ...(typeof roh.spieluhr === "number" && Number.isFinite(roh.spieluhr)
      ? { spieluhr: roh.spieluhr }
      : {}),
    ...(typeof roh.zuletztGespielt === "string" ? { zuletztGespielt: roh.zuletztGespielt } : {}),
    // Wer den Helden schon angesprochen hat (regeln/ansprechen.ts); fehlt in älteren Ständen.
    ...(Array.isArray(roh.ansprachen)
      ? { ansprachen: roh.ansprachen.filter((k): k is string => typeof k === "string") }
      : {}),
    // Karten, die Ambrose schon erklärt hat (regeln/kartenlehre.ts); fehlt in älteren Ständen.
    ...(Array.isArray(roh.erklaerteKarten)
      ? {
          // Zusammengelegte Karten (7.12.2026): Die Lehre der alten gilt als gelesen für die neue.
          erklaerteKarten: kennungenUmgeschrieben(
            roh.erklaerteKarten.filter((k): k is string => typeof k === "string"),
          ),
        }
      : {}),
    // Karten, die schon als „Neue Karte“ eingeblendet wurden (regeln/kartenvorstellung.ts).
    ...(Array.isArray(roh.vorgestellteKarten)
      ? {
          vorgestellteKarten: kennungenUmgeschrieben(
            roh.vorgestellteKarten.filter((k): k is string => typeof k === "string"),
          ),
        }
      : {}),
    // Gezeigte Seiten „Akt N geschafft“ (regeln/aktseite.ts); fehlt in älteren Ständen.
    ...(Array.isArray(roh.aktseiten) ? { aktseiten: roh.aktseiten.filter(istAktseite) } : {}),
    // Revanchen aus der Gegnergalerie (regeln/revanche.ts); fehlt in älteren Ständen.
    ...(Array.isArray(roh.revanchen) ? { revanchen: roh.revanchen.filter(istRevanche) } : {}),
  };
}

/** Ist der Rohwert eine gezeigte Aktseite (Akt, Zeitpunkt, Zwischenstand als Zahlen oder fehlend)? */
function istAktseite(roh: unknown): roh is GezeigteAktseite {
  const zahlOderFehlt = (w: unknown) => w === undefined || Number.isFinite(w);
  return (
    istObjekt(roh) &&
    typeof roh.akt === "number" &&
    typeof roh.gezeigt === "string" &&
    [roh.orte, roh.nadeln, roh.aufgaben].every(zahlOderFehlt)
  );
}

/** Ausgänge einer Partie (schnittstelle/partie.ts, Ausgang). */
const AUSGAENGE: ReadonlySet<unknown> = new Set(["sieg", "remis", "niederlage", "abgebrochen"]);

/** Ist der Rohwert eine lesbare Revanche (Gegner, Ausgang, Ende)? */
function istRevanche(roh: unknown): roh is Revanche {
  return (
    istObjekt(roh) &&
    typeof roh.gegner === "string" &&
    AUSGAENGE.has(roh.ausgang) &&
    typeof roh.beendet === "string"
  );
}

/**
 * Stände von vor dem 25.12.2026 trugen die Punkte des Benefiz-Simultans in Port Delacroix nur kurz
 * (`simultanPunkte`). Miss Odile fragt die Form mit Ort und hätte nach einem bestandenen Simultan
 * gesagt, die Kinder hätten gewonnen. Beispiel: bestanden mit 2,5 Punkten, Dank noch offen → 2,5.
 */
function mitSimultanpunkten(
  variablen: Abenteuerstand["dialogvariablen"],
): Abenteuerstand["dialogvariablen"] {
  const { portDelacroixSimultanBestanden, simultanGedankt, simultanPunkte } = variablen;
  const fehlt = portDelacroixSimultanBestanden === true && simultanGedankt !== true;
  if (!fehlt || variablen.portDelacroixSimultanPunkte || typeof simultanPunkte !== "number")
    return variablen;
  return { ...variablen, portDelacroixSimultanPunkte: simultanPunkte };
}

/**
 * Felder des Aufholmodus (Regelwerk R2b, 8.12.2026). Ältere Stände kennen sie nicht: Serie und
 * offene Aufholpartien beginnen bei 0, der Verlauf leer, das Datum der letzten gezählten Partie
 * nimmt das Ende der letzten Partie im Protokoll (nur wenn schon eine für A zählte), damit auch
 * eine Pause vor dem Update den Aufholmodus auslöst.
 * Beispiel: { wertungPartien: 12, protokoll: [… beendet „2026-10-01T…“] } → letzteWertungspartie
 * „2026-10-01T…“, aufholserie 0, aufholPartien 0, aufholverlauf [].
 */
function aufholAus(
  roh: Roh,
): Pick<
  Abenteuerstand,
  "letzteWertungspartie" | "aufholserie" | "aufholPartien" | "aufholverlauf"
> {
  const letzte =
    typeof roh.letzteWertungspartie === "string"
      ? roh.letzteWertungspartie
      : zahl(roh.wertungPartien) > 0
        ? letztesProtokollende(roh.protokoll)
        : null;
  return {
    ...(letzte ? { letzteWertungspartie: letzte } : {}),
    aufholserie: zahl(roh.aufholserie),
    aufholPartien: zahl(roh.aufholPartien),
    aufholverlauf: liste<unknown>(roh.aufholverlauf).filter(
      (w): w is number => typeof w === "number" && Number.isFinite(w),
    ),
  };
}

/**
 * Die Startwertung der ersten zehn Partien (R2c, 25.12.2026). Fehlt sie oder ist sie beschädigt, gilt
 * die Regel von vorher; Partien ohne brauchbare Zahlen fallen weg.
 * Beispiel: alter Stand mit vier gezählten Partien → kein Feld, A und E bleiben.
 */
function anfangAus(roh: unknown): Pick<Abenteuerstand, "anfang"> {
  if (!istObjekt(roh) || typeof roh.start !== "number") return {};
  type Anfang = NonNullable<Abenteuerstand["anfang"]>;
  const partien = liste<unknown>(roh.partien).filter(
    (p): p is Anfang["partien"][number] =>
      istObjekt(p) &&
      typeof p.partieId === "string" &&
      [p.gegner, p.ergebnis, p.gewicht].every((w) => typeof w === "number") &&
      (p.zuege === null || p.zuege === "offen" || istObjekt(p.zuege)),
  );
  return { anfang: { start: roh.start, partien, geurteilt: zahl(roh.geurteilt) } };
}

/** Das späteste `ergebnis.beendet` im Protokoll, oder null. */
function letztesProtokollende(protokoll: unknown): string | null {
  const enden = liste<unknown>(protokoll).flatMap((e) =>
    istObjekt(e) && istObjekt(e.ergebnis) && typeof e.ergebnis.beendet === "string"
      ? [e.ergebnis.beendet]
      : [],
  );
  return enden.length > 0 ? enden.reduce((a, b) => (a > b ? a : b)) : null;
}

/** Die Wertung der laufenden Partie (R8, R9), oder null. */
function laufendeWertungAus(w: unknown): Abenteuerstand["laufendeWertung"] {
  if (!istObjekt(w)) return null;
  return {
    zielElo: zahl(w.zielElo),
    zaehlt: w.zaehlt === true,
    zustand: istObjekt(w.zustand)
      ? {
          gegner: text(w.zustand.gegner),
          grund: text(w.zustand.grund),
        }
      : null,
    ...(w.zeitwahl === true ? { zeitwahl: true } : {}),
    ...(typeof w.uhrAbzug === "number" ? { uhrAbzug: w.uhrAbzug } : {}),
    ...(w.appKlasse === "blitz" || w.appKlasse === "rapid" || w.appKlasse === "classical"
      ? { appKlasse: w.appKlasse }
      : {}),
  };
}

/** Felder des Spielstands, die listenAus füllt (Listen, Münzen, Fragmente). */
type Listenfelder = Pick<
  Abenteuerstand,
  | "clubs"
  | "quests"
  | "figuren"
  | "karten"
  | "muenzen"
  | "gegenstaende"
  | "besuchteOrte"
  | "funde"
  | "eintraege"
  | "fragmente"
  | "protokoll"
>;

/**
 * Die Kartentasche (Gegenstand, 450 Münzen im Eisenwarenladen Ironwood) entfällt seit dem
 * 6.12.2026: Jedes Deck fasst jetzt 5 Karten (Wunsch des Autors). Wer sie schon gekauft hat, bekommt
 * den Preis zurück; der nächste gespeicherte Stand hat sie nicht mehr.
 */
const KARTENTASCHE = "kartentasche";
const KARTENTASCHE_PREIS = 450;

/** Gegenstände und Münzen, eine alte Kartentasche zurückerstattet. Beispiel: [„kartentasche“], 10 → [], 460. */
function besitzAus(roh: Roh): Pick<Abenteuerstand, "muenzen" | "gegenstaende"> {
  const alle = liste<string>(roh.gegenstaende).filter((g) => typeof g === "string");
  const tasche = alle.includes(KARTENTASCHE);
  return {
    muenzen: zahl(roh.muenzen) + (tasche ? KARTENTASCHE_PREIS : 0),
    gegenstaende: alle.filter((g) => g !== KARTENTASCHE),
  };
}

/** Die Listen des Spielstands; fehlende werden leer, fremde Einträge fallen weg. */
function listenAus(roh: Roh): Listenfelder {
  return {
    ...besitzAus(roh),
    clubs: liste(roh.clubs),
    quests: liste(roh.quests),
    figuren: liste(roh.figuren),
    // Zusammengelegte Karten (7.12.2026) unter ihrer neuen Kennung.
    karten: besitzUmgeschrieben(liste<Kartenbesitz>(roh.karten)),
    besuchteOrte: liste<string>(roh.besuchteOrte).filter((o) => typeof o === "string"),
    funde: liste<{ kennung: string; gefunden: string }>(roh.funde).filter(
      (f) => istObjekt(f) && typeof f.kennung === "string",
    ),
    eintraege: liste<{ name: string; geschrieben: string }>(roh.eintraege).filter(
      (e) => istObjekt(e) && typeof e.name === "string" && typeof e.geschrieben === "string",
    ),
    fragmente: { gefunden: liste(istObjekt(roh.fragmente) ? roh.fragmente.gefunden : []) },
    protokoll: liste(roh.protokoll),
  };
}

/** Laufende Aufgabenrunde, ihr Ergebnis und ihr Zwischenstand (R30 bis R32), grob geprüft. */
function aufgabenAus(
  roh: Roh,
): Pick<
  Abenteuerstand,
  | "laufendeAufgaben"
  | "aufgabenergebnis"
  | "aufgabenzwischenstand"
  | "aufgabenGesehen"
  | "farbbilanz"
  | "vorstellungen"
> {
  return {
    laufendeAufgaben: istObjekt(roh.laufendeAufgaben)
      ? (roh.laufendeAufgaben as unknown as Aufgabenauftrag)
      : null,
    aufgabenergebnis: istObjekt(roh.aufgabenergebnis)
      ? (roh.aufgabenergebnis as unknown as Aufgabenergebnis)
      : null,
    aufgabenzwischenstand:
      istObjekt(roh.aufgabenzwischenstand) &&
      typeof roh.aufgabenzwischenstand.kennung === "string" &&
      Array.isArray(roh.aufgabenzwischenstand.ergebnisse)
        ? (roh.aufgabenzwischenstand as unknown as Aufgabenergebnis)
        : null,
    ...gesehenAus(roh.aufgabenGesehen),
    ...(typeof roh.farbbilanz === "number" && Number.isInteger(roh.farbbilanz)
      ? { farbbilanz: roh.farbbilanz }
      : {}),
    // Betretene Karten (regeln/vorstellungen.ts); leer oder unlesbar: kein Feld.
    ...vorstellungenAus(roh.vorstellungen),
  };
}

/** Im Spiel gewonnene Varianten (regeln/freievarianten.ts): nur Texte; leer: kein Feld. */
function freieVariantenAus(roh: unknown): Pick<Abenteuerstand, "freieVarianten"> {
  const texte = liste<unknown>(roh).filter((x): x is string => typeof x === "string");
  return texte.length > 0 ? { freieVarianten: texte } : {};
}

/** Betretene Karten (regeln/vorstellungen.ts): nur Texte; leer oder unlesbar: kein Feld. */
function vorstellungenAus(roh: unknown): Pick<Abenteuerstand, "vorstellungen"> {
  const texte = liste<unknown>(roh).filter((x): x is string => typeof x === "string");
  return texte.length > 0 ? { vorstellungen: texte } : {};
}

/** Gedächtnis der Aufgaben (regeln/aufgabengedaechtnis.ts): nur Einträge mit Zahl; leer: keins. */
function gesehenAus(roh: unknown): Pick<Abenteuerstand, "aufgabenGesehen"> {
  if (!istObjekt(roh)) return {};
  const eintraege = Object.entries(roh).filter(
    (e): e is [string, number] => typeof e[1] === "number",
  );
  return eintraege.length > 0 ? { aufgabenGesehen: Object.fromEntries(eintraege) } : {};
}

/** Die offene Ergebniskarte (R6), grob geprüft; unlesbar → kein Feld. */
function ergebniskarteAus(roh: unknown): { ergebniskarte?: Ergebniskarte } {
  if (!istObjekt(roh)) return {};
  const passt =
    (roh.art === "partie" && istObjekt(roh.ergebnis)) ||
    (roh.art === "runde" && istObjekt(roh.auftrag) && typeof roh.punkte === "number");
  return passt ? { ergebniskarte: roh as unknown as Ergebniskarte } : {};
}

/** Die Karten der laufenden Partie; null, wenn keine oder unlesbar. */
function partiekartenAus(roh: unknown): Partiekarten | null {
  if (!istObjekt(roh) || !Array.isArray(roh.deck)) return null;
  // Zusammengelegte Karten (7.12.2026) unter ihrer neuen Kennung.
  return partiekartenUmgeschrieben({
    deck: roh.deck.filter((k): k is string => typeof k === "string"),
    gespielt: liste(roh.gespielt),
    wiedereinstieg: roh.wiedereinstieg === true,
    letzterHalbzug: typeof roh.letzterHalbzug === "number" ? roh.letzterHalbzug : null,
    ...(typeof roh.gegner === "string" ? { gegner: roh.gegner } : {}),
    ...uhrAus(roh.uhr),
    ...(Array.isArray(roh.frei)
      ? { frei: roh.frei.filter((k): k is string => typeof k === "string") }
      : {}),
    ...(Array.isArray(roh.erneuert)
      ? { erneuert: roh.erneuert.filter((k): k is string => typeof k === "string") }
      : {}),
  });
}

/** Die Uhr der laufenden Partie, nur wenn lesbar (Sekunden und Zuschlag als Zahlen). */
function uhrAus(roh: unknown): Pick<Partiekarten, "uhr"> {
  if (!istObjekt(roh) || typeof roh.sekunden !== "number" || typeof roh.zuschlag !== "number")
    return {};
  return { uhr: { sekunden: roh.sekunden, zuschlag: roh.zuschlag } };
}

function zahl(wert: unknown): number {
  return typeof wert === "number" && Number.isFinite(wert) ? wert : 0;
}

function text(wert: unknown): string {
  return typeof wert === "string" ? wert : "";
}

/** Eine Liste aus Rohdaten; der Prototyp prüft die Einträge noch nicht einzeln. */
function liste<T>(wert: unknown): readonly T[] {
  return Array.isArray(wert) ? (wert as T[]) : [];
}
