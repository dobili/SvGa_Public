/**
 * Dialogvariablen, die die Hülle aus Ergebnissen setzt (Regelwerk, Abschnitt Dialoge; Vorschlag
 * von mittel-1, 08.11.2026): Ausgang einer Begegnung, bestandene Runde, Nadel eines Clubs. Die Ink-
 * Dateien deklarieren dieselben Namen als `VAR` und verzweigen danach.
 *
 * Namen: `ausgang` + Kennung der Begegnung ohne Punkt mit großen Anfangsbuchstaben
 * („mapleFalls.clubkampf“ → `ausgangMapleFallsClubkampf`, Wert „sieg“, „remis“, „niederlage“ oder
 * „abgebrochen“); Runde `<name>Bestanden` („mapleFalls.reiheSam“ → `reiheSamBestanden`, true);
 * Nadel `nadel<Ort>` („mapleFalls“ → `nadelMapleFalls`, 0 keine, 1 Bronze, 2 Silber, 3 Gold).
 * Reine Funktionen; die Oberwelt mischt das Ergebnis in `Abenteuerstand.dialogvariablen`.
 */
import { bullyvariablen } from "./bullies";
import { serienvariablen } from "./niederlagenserie";
import type { Ausgang, Nadelstufe } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { saisonvariablen } from "./saison";
import { spieltag, stundeJetzt } from "./spieluhr";

type Variablen = Abenteuerstand["dialogvariablen"];

const NADELWERT: Readonly<Record<Nadelstufe, number>> = { bronze: 1, silber: 2, gold: 3 };

function grossAnfang(wort: string): string {
  return wort.charAt(0).toUpperCase() + wort.slice(1);
}

/** Halbzüge je Zug (ein Zug jeder Seite). */
const HALBZUEGE_JE_ZUG = 2;

/**
 * Name der Siegvariable einer Begegnung (wie variablenNachPartie sie schreibt).
 * Beispiel: „mapleFalls.skaterJo“ → „siegeMapleFallsSkaterJo“.
 */
export function siegvariable(begegnung: string): string {
  return `siege${begegnung.split(".").map(grossAnfang).join("")}`;
}

/**
 * Name der Ausgangsvariable einer Begegnung (wie variablenNachPartie sie schreibt); die Sammlung im
 * Tagebuch liest daran, welche Varianten der Leser schon gespielt hat (regeln/sammlung.ts).
 * Beispiel: „crossroads.atomschach“ → „ausgangCrossroadsAtomschach“.
 */
export function ausgangvariable(begegnung: string): string {
  return `ausgang${begegnung.split(".").map(grossAnfang).join("")}`;
}

/** Der Zähler `name` um eins weiter, wenn `zaehlt`; sonst nichts. */
function gezaehlt(bisher: Variablen, name: string, zaehlt: boolean): Variablen {
  if (!zaehlt) return {};
  const alt = bisher[name];
  return { [name]: (typeof alt === "number" ? alt : 0) + 1 };
}

/**
 * Variablen zum Ausgang einer Begegnung: `ausgangMapleFallsClubkampf` = „sieg“, dazu bei einem Sieg
 * der Zähler `siegeRivertonHarlan` (wie oft gewonnen; Ink fragt etwa „drei Siege“ ab, Harlans
 * Lupe, docs/spiel/05, Szene 31a). `bisher` sind die Variablen vor der Partie.
 * Seit 8.12.2026 zählt `partienRivertonHarlan` jede zu Ende gespielte Partie (nicht abgebrochen),
 * `remisRivertonHarlan` jedes Remis:
 * Nach der ersten, zweiten und vielen Partien sagt ein Gegner etwas anderes (Spieltest Akt 2,
 * Bündel F: Holger und Yusuf sagten nach jeder Revanche denselben Satz).
 * Mit `halbzuege` kommt die Länge dazu: `zuegeMapleFallsErsteLektion` = Züge der Partie
 * (aufgerundet), damit ein Nachgespräch nach vier Zügen nicht von „über einer Stunde“ spricht
 * (Spieltest „einstieg“, R2). Ohne Angabe fehlt die Variable (Ink: 0 = unbekannt).
 * Mindestens 1: Wer vor dem ersten Zug aufgibt, hat eine kurze Partie gespielt, keine unbekannte
 * (N94, 26.12.2026: Theo sprach dann vom Mittelspiel).
 * Mit `endeart` kommt die Art des Endes dazu: `endeMapleFallsErsteLektion` = „matt“, „aufgabe“,
 * „zeit“, „patt“ … (spiel/ergebnis.ts, Partieende.art), ohne Ende „“. Warum (Spieltest Akt 3 und
 * 4, 8.12.2026): Nachsätze riefen „Matt!“, auch wenn der Leser aufgegeben hatte oder die Zeit
 * abgelaufen war; jetzt sagen sie „Matt“ nur nach einem Matt.
 * Beispiel: „mapleFalls.ersteLektion“, Sieg nach 7 Halbzügen → ausgang „sieg“, siege 1, partien 1,
 * zuege 4.
 */
export function variablenNachPartie(
  begegnung: string,
  ausgang: Ausgang,
  bisher: Variablen = {},
  halbzuege?: number,
  endeart?: string | null,
): Variablen {
  const name = begegnung.split(".").map(grossAnfang).join("");
  const laenge =
    halbzuege === undefined
      ? {}
      : { [`zuege${name}`]: Math.max(1, Math.ceil(halbzuege / HALBZUEGE_JE_ZUG)) };
  const ende = endeart === undefined ? {} : { [`ende${name}`]: endeart ?? "" };
  const partien = gezaehlt(bisher, `partien${name}`, ausgang !== "abgebrochen");
  // Remis gezählt wie Siege: Nach dem zweiten Remis sagt der Gegner etwas anderes (Spieltest Akt 4).
  const remis = gezaehlt(bisher, `remis${name}`, ausgang === "remis");
  if (ausgang !== "sieg")
    return { [`ausgang${name}`]: ausgang, ...partien, ...remis, ...laenge, ...ende };
  const siege = gezaehlt(bisher, `siege${name}`, true);
  return { [`ausgang${name}`]: ausgang, ...siege, ...partien, ...laenge, ...ende };
}

/**
 * Variablen zu einer gespielten Runde: Kurzform `reiheSamBestanden` (wie in Akt 1) und Langform
 * mit Ort `wegMapleCedarTafelBestanden`, weil Kurzformen über Orte hinweg gleich sein können
 * (jede Rätseltafel heißt „tafel“). Dazu immer `…Versucht` (Kurz- und Langform), auch ohne
 * Bestehen. Warum: Nach einem Fehlversuch konnte der Dialog ihn nicht von einem ersten Besuch
 * unterscheiden; die Rätseltafeln boten sich wortgleich neu an (Rückmeldung, 19.11.2026).
 * Beispiel: („wegMapleCedar.tafel“, false) → { tafelVersucht, wegMapleCedarTafelVersucht }.
 * `fehlerfrei` (Vorschlag S1, 11.12.2026): Bestanden ist eine Runde schon ab 70 Prozent; Texte wie
 * „alles richtig“ brauchen deshalb `…Fehlerfrei` (Kurz- und Langform, nur wenn bestanden und jede
 * Aufgabe ohne Hilfe richtig). Beispiel: („mapleFalls.reiheSam“, true, true) → zusätzlich
 * { reiheSamFehlerfrei, mapleFallsReiheSamFehlerfrei }.
 */
export function variablenNachRunde(
  runde: string,
  bestanden: boolean,
  fehlerfrei = false,
): Variablen {
  const teile = runde.split(".");
  const name = teile.pop() ?? runde;
  const ort = teile.join("");
  const versucht = { [`${name}Versucht`]: true, [`${ort}${grossAnfang(name)}Versucht`]: true };
  if (!bestanden) return versucht;
  const bestehen = { [`${name}Bestanden`]: true, [`${ort}${grossAnfang(name)}Bestanden`]: true };
  if (!fehlerfrei) return { ...versucht, ...bestehen };
  const ohneFehler = {
    [`${name}Fehlerfrei`]: true,
    [`${ort}${grossAnfang(name)}Fehlerfrei`]: true,
  };
  return { ...versucht, ...bestehen, ...ohneFehler };
}

/**
 * Variablen aus dem Besitz, beim Öffnen jedes Dialogs neu berechnet (nicht gespeichert):
 * `hatFahrrad`, `hatTaschenlampe` für Gegenstände, `hatKarteKuehlerKopf` für Hilfskarten,
 * `muenzen` als Zahl. So kann ein Dialog etwa das Schließfach nur mit Taschenlampe öffnen.
 * Dazu `hierKarte`, die Karte unter dem Helden („summitCity.aussen“): Seit den Tagesabläufen
 * spricht dieselbe Figur an mehreren Orten (Ward tagsüber in der Hütte, abends auf der Parkbank),
 * und die erste Erzählzeile soll zum Ort passen (schwacher Durchlauf Akt 4, 24.11.2026).
 * Dazu `saison` und `saisonJahr` aus dem Gerätekalender (regeln/saison.ts, Saisonturniere
 * 6.12.2026): Die Turnierleiterin steht nur in der Saison auf der Karte. Dazu die Variablen der
 * Bullies und die Niederlagen in Folge gegen die Clubchefs aus dem Protokoll (regeln/bullies.ts,
 * regeln/niederlagenserie.ts). Dazu `stunde` (0 bis 23) und `spieleabendTag`
 * (gerader Spieltag) der Spieluhr (regeln/spieluhr.ts): Gretas Blindschach-Abend ist an jedem
 * zweiten Abend (S2, 14.12.2026), auch in den Bedingungen der Tagesabläufe. `jetzt` nur für Tests.
 */
export function variablenAusBesitz(stand: Abenteuerstand, jetzt: Date = new Date()): Variablen {
  const variablen: Record<string, number | boolean | string> = {
    muenzen: stand.muenzen,
    hierKarte: stand.position.karte,
    ...saisonvariablen(jetzt),
    ...bullyvariablen(stand.protokoll),
    ...serienvariablen(stand.protokoll),
    stunde: stundeJetzt(stand),
    spieleabendTag: spieltag(stand) % 2 === 0,
  };
  for (const g of stand.gegenstaende) variablen[`hat${grossAnfang(g)}`] = true;
  for (const k of stand.karten) variablen[`hatKarte${grossAnfang(k.kennung)}`] = k.anzahl > 0;
  return variablen;
}

/** Variable zu einem Fund: `gefundenSchluessel` = true (für Bedingungen in Dialogen). */
export function variablenNachFund(fund: string): Variablen {
  return { [`gefunden${grossAnfang(fund)}`]: true };
}

/** Variable zum ersten Besuch eines Ortes: `besuchtCedarCreek` = true (W2: Schnellreise frei). */
export function variablenNachBesuch(ort: string): Variablen {
  return { [`besucht${grossAnfang(ort)}`]: true };
}

/** Variable zur besten Nadel eines Clubs: `nadelMapleFalls` = 3 für Gold. */
export function variablenNachNadel(ort: string, nadel: Nadelstufe | null): Variablen {
  return { [`nadel${grossAnfang(ort)}`]: nadel ? NADELWERT[nadel] : 0 };
}

/**
 * Die Variablen nach einem Dialog: Ink gibt am Ende alle seine Variablen zurück, auch solche, die
 * die Hülle während des Dialogs gesetzt hat (gibFund setzt `gefundenSchluessel`, Ink kennt noch den
 * Startwert false). Was die Hülle seit dem Öffnen geändert hat, gewinnt deshalb gegen Ink
 * (Befund mittel-2, 8.11.2026: Albescu bot den Schuppen nie an).
 * Zwischenstände: Die Oberwelt sichert die Variablen schon bei jedem gemeldeten Knoten
 * (useDialogende.ts, sichereVariablen), damit ein Neuladen mitten im Dialog Quest-Schritt und
 * Variable nicht trennt (Befund der Chaos-Simulation, 14.11.2026: ironwood.mamasFinale). Was Ink
 * dabei selbst geschrieben hat, steht dann im Stand, ist aber keine Änderung der Hülle; deshalb
 * zählt ein Wert nur als Änderung der Hülle, wenn er weder dem Stand beim Öffnen noch dem zuletzt
 * gesicherten Wert aus Ink gleicht.
 * Eingaben: Variablen beim Öffnen, Variablen der Hülle jetzt, Variablen aus Ink, optional die
 * zuletzt gesicherten Variablen aus Ink (ohne Zwischenstand: keine).
 * Beispiel: vorher {gefundenSchluessel: false}, jetzt {gefundenSchluessel: true}, Ink
 * {gefundenSchluessel: false, albescuGetroffen: true} → {gefundenSchluessel: true, albescuGetroffen: true}.
 * Sonderfall: Ink setzt x = 1 (gesichert), später x = 2; die gesicherte 1 ist kein Wert der Hülle,
 * am Ende gilt 2.
 */
export function variablenNachDialog(
  vorher: Variablen,
  jetzt: Variablen,
  ausInk: Variablen,
  zuletztAusInk: Variablen = {},
): Variablen {
  const vonDerHuelle = Object.fromEntries(
    Object.entries(jetzt).filter(
      ([name, wert]) => vorher[name] !== wert && zuletztAusInk[name] !== wert,
    ),
  );
  return { ...jetzt, ...ausInk, ...vonDerHuelle };
}
