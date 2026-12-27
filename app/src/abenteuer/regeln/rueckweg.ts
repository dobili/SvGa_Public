/**
 * Rückweg aus Partie und Aufgabenrunde in den Spielstand (Regelwerk R18 bis R21, R31): reine
 * Funktionen, die aus Ergebnis und Spieldaten den neuen Spielstand bauen.
 *
 * Rolle im Gesamtbild: Die Oberwelt liest beim Aufbau ein offenes Ergebnis (Dienste der App) und
 * ruft diese Funktionen; sie selbst zeigt nur noch die Ergebniskarte. Hier entstehen Clubnadel
 * und Clubstand, Protokolleintrag, Rundenstand und Aufgabenreihe sowie die Dialogvariablen für die
 * Ink-Dateien (regeln/dialogvariablen.ts).
 * Abhängigkeiten: regeln/karten.ts, regeln/aufgaben.ts, regeln/dialogvariablen.ts, daten/laden.ts.
 * Beispiel: Sieg gegen Coach Delgado ohne Karten → Goldnadel für mapleFalls, Protokolleintrag mit
 * Gegner mapleFalls.coachDelgado, `ausgangMapleFallsClubkampf` = „sieg“, `nadelMapleFalls` = 3.
 */
import type { Spieldaten } from "../daten/laden";
import type {
  Aufgabenauftrag,
  Aufgabenergebnis,
  Tagesraetselergebnis,
} from "../schnittstelle/aufgaben";
import type { Nadelstufe, Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand, Clubstand, Protokolleintrag } from "../schnittstelle/spielstand";
import { mitRundenergebnis, reiheBestanden, wertung, wertungsversuch } from "./aufgaben";
import { variablenNachNadel, variablenNachPartie, variablenNachRunde } from "./dialogvariablen";
import { BUCHRAETSEL_GELOEST, buchraetselMuenzen } from "./buchraetsel";
import { besteNadel, clubnadel } from "./karten";
import { herausfordererMuenzen, herausforderungGewertet } from "./herausforderer";
import { MUENZEN, strassensiegMuenzen } from "./muenzen";
import { BULLIES, cliqueMuenzen, gruppenMuenzen } from "./bullies";
import { spielminuteJetzt, spieluhrNachPartie } from "./spieluhr";
import { gegnerDerTagespartie, standNachTagespartie } from "./tagesgegner";
import { standNachTagesraetsel, tagDesAuftrags } from "./tagesraetsel";
import { volleUhrbilanz, zaehltNurUeberApp } from "./appwertung";
import { nachStoryPartie } from "./wertung";
import { mitAnfangspartie } from "./anfangsurteil";
import { gegnerDerRevanche, standNachRevanche } from "./revanche";
import { mitFreierVariante, varianteDerBegegnung } from "./freievarianten";
import { istLehrpartie, lehrrueckweg, ohneLehrvariablen } from "./lehrpartie";

/** Ein Club mit geänderten Feldern; fehlt er noch, entsteht er leer. */
function mitClub(
  clubs: readonly Clubstand[],
  kennung: string,
  aenderung: (alt: Clubstand) => Clubstand,
): readonly Clubstand[] {
  const alt: Clubstand = clubs.find((c) => c.kennung === kennung) ?? {
    kennung,
    nadel: null,
    aufgabenreihe: false,
    versuche: 0,
  };
  return [...clubs.filter((c) => c.kennung !== kennung), aenderung(alt)];
}

/**
 * Zielstärke des Gegners und Abenteuerwertung beim Start (für den Erfolg „gegen einen stärkeren
 * Gegner gewonnen“, regeln/erfolge.ts); ohne laufende Wertung nichts.
 */
function staerkevergleichDer(stand: Abenteuerstand): Pick<Protokolleintrag, "staerkevergleich"> {
  const laufend = stand.laufendeWertung;
  return laufend ? { staerkevergleich: { gegner: laufend.zielElo, held: stand.wertung } } : {};
}

/** Was der Rückweg einer Partie liefert: neuer Stand, Nadel dieser Partie, Begegnung. */
export interface Partierueckweg {
  readonly stand: Abenteuerstand;
  readonly nadel: Nadelstufe | null;
  readonly begegnung: string;
}

/**
 * Der Spielstand nach einer beendeten Partie: Clubkampf (Gegner ist der Clubchef des Ortes) →
 * Clubnadel und Versuch; Protokolleintrag; Dialogvariablen; laufende Partie und Karten gelöscht.
 * Eine Partie gegen den Gegner des Tages (regeln/tagesgegner.ts) schreibt statt der Variablen
 * einer Begegnung `ausgangTagesgegner` und beim ersten Sieg des Tages den Preis; `zufall` wählt ihn.
 * Die Spieluhr rückt um die Dauer der Partie vor (spieluhrNachPartie), außer beim Abbruch. Ein
 * Sieg in einer Variante gibt sie für die App frei (regeln/freievarianten.ts).
 * Sonderfall Lehrpartie (regeln/lehrpartie.ts): nur ihre drei Dialogvariablen und die Uhr.
 */
export function standNachPartie(
  stand: Abenteuerstand,
  ergebnis: Partieergebnis,
  daten: Spieldaten,
  zufall: () => number = Math.random,
): Partierueckweg {
  if (istLehrpartie(ergebnis.kennung))
    return mitUhr(stand, ergebnis, lehrrueckweg(stand, ergebnis));
  const ohne = rueckwegOhneUhr(stand, ergebnis, daten, zufall);
  const variante = varianteDerBegegnung(daten, ohne.begegnung);
  const gespielt = mitFreierVariante(ohne.stand, variante, ergebnis.ausgang);
  const r = { ...ohne, stand: ohneLehrvariablen(gespielt) };
  return mitUhr(stand, ergebnis, r);
}

/** Der Rückweg mit der Spieluhr nach der Partie; nach einem Abbruch steht sie still. */
function mitUhr(
  stand: Abenteuerstand,
  ergebnis: Partieergebnis,
  r: Partierueckweg,
): Partierueckweg {
  if (ergebnis.ausgang === "abgebrochen") return r;
  const spieluhr = spieluhrNachPartie(spielminuteJetzt(stand), ergebnis.halbzuege);
  return { ...r, stand: { ...r.stand, spieluhr } };
}

/** standNachPartie ohne die Spieluhr. */
function rueckwegOhneUhr(
  stand: Abenteuerstand,
  ergebnis: Partieergebnis,
  daten: Spieldaten,
  zufall: () => number,
): Partierueckweg {
  const begegnung = ergebnis.kennung.split("#")[0] ?? "";
  // Revanche aus der Gegnergalerie: nur Bilanz, keine Folgen (regeln/revanche.ts).
  const revanche = gegnerDerRevanche(begegnung);
  if (revanche)
    return { begegnung, nadel: null, stand: standNachRevanche(stand, ergebnis, revanche) };
  const tagesgegner = gegnerDerTagespartie(begegnung);
  if (tagesgegner) {
    return { begegnung, nadel: null, stand: tagesrueckweg(stand, ergebnis, tagesgegner, zufall) };
  }
  const b = daten.begegnungen.find((x) => x.kennung === begegnung);
  const ort = daten.orte.find((o) => o.club?.chef === b?.gegner);
  const nadel = ort ? clubnadel(ergebnis.ausgang, stand.partiekarten) : null;
  const clubs =
    ort && nadel
      ? mitClub(stand.clubs, ort.kennung, (alt) => ({
          ...alt,
          nadel: besteNadel(alt.nadel, nadel),
          versuche: alt.versuche + 1,
        }))
      : stand.clubs;
  const dialogvariablen = {
    ...stand.dialogvariablen,
    ...variablenNachPartie(
      begegnung,
      ergebnis.ausgang,
      stand.dialogvariablen,
      ergebnis.halbzuege,
      ergebnis.ende?.art ?? null,
    ),
    ...(ort
      ? variablenNachNadel(ort.kennung, clubs.find((c) => c.kennung === ort.kennung)?.nadel ?? null)
      : {}),
  };
  const ersteNadel =
    ort !== undefined &&
    nadel !== null &&
    !stand.clubs.find((c) => c.kennung === ort.kennung)?.nadel;
  const verdient = verdienteMuenzen(stand, ergebnis, daten, b?.gegner, ersteNadel);
  const gewertet = gewerteterStand(stand, ergebnis);
  return {
    begegnung,
    nadel,
    stand: {
      ...gewertet,
      muenzen: gewertet.muenzen + verdient,
      clubs,
      dialogvariablen,
      laufendePartie: null,
      laufendeWertung: null,
      partiekarten: null,
      protokoll: [
        ...stand.protokoll,
        {
          ergebnis,
          ort: stand.position.karte.split(".")[0] ?? "",
          gegner: b?.gegner ?? begegnung,
          wiedereinstieg: stand.partiekarten?.wiedereinstieg ?? false,
          ...staerkevergleichDer(stand),
        },
      ],
    },
  };
}

/**
 * Rückweg einer Partie gegen den Gegner des Tages: Wertung, Protokoll (Gegner aus der Kennung),
 * laufende Partie gelöscht, dann Ausgang und Preis (regeln/tagesgegner.ts). Keine Nadel, keine
 * Variablen einer Begegnung. Der Tag des Preises ist der Tag des Partieendes.
 */
function tagesrueckweg(
  stand: Abenteuerstand,
  ergebnis: Partieergebnis,
  gegner: string,
  zufall: () => number,
): Abenteuerstand {
  const gewertet = gewerteterStand(stand, ergebnis);
  const eintrag = {
    ergebnis,
    ort: stand.position.karte.split(".")[0] ?? "",
    gegner,
    wiedereinstieg: false,
    ...staerkevergleichDer(stand),
  };
  const beendet = new Date(ergebnis.beendet);
  const tag = Number.isNaN(beendet.getTime()) ? new Date() : beendet;
  return standNachTagespartie(
    {
      ...gewertet,
      laufendePartie: null,
      laufendeWertung: null,
      partiekarten: null,
      protokoll: [...stand.protokoll, eintrag],
    },
    ergebnis.ausgang,
    tag,
    zufall(),
  );
}

/** Was der Rückweg einer Aufgabenrunde liefert. */
export interface Rundenrueckweg {
  readonly stand: Abenteuerstand;
  readonly punkte: number;
  readonly moeglich: number;
  readonly bestanden: boolean;
  /** Mit dieser Runde ist die Aufgabenreihe des Clubs erstmals vollständig (R31). */
  readonly reiheGeschafft: boolean;
  /** Nur nach dem Tagesrätsel: Serie, Münzen und der Satz dazu (regeln/tagesraetsel.ts). */
  readonly tagesraetsel?: Tagesraetselergebnis;
}

/**
 * Rückweg des Tagesrätsels: kein Rundenstand, keine Variablen einer Runde, nur Serie und Münzen
 * des Tages, an dem es gestellt wurde (Kennung „tagesraetsel#<Tag>“). Gelöst heißt: die eine
 * Aufgabe richtig.
 */
function tagesraetselRueckweg(
  stand: Abenteuerstand,
  ergebnis: Aufgabenergebnis,
  tag: string,
): Rundenrueckweg {
  const w = wertung(ergebnis);
  const geloest =
    ergebnis.ergebnisse.length > 0 && ergebnis.ergebnisse.every((e) => e === "richtig");
  const ohneRunde = { ...stand, laufendeAufgaben: null, aufgabenergebnis: null };
  const nach = standNachTagesraetsel(ohneRunde, geloest, tag);
  return {
    ...w,
    bestanden: geloest,
    reiheGeschafft: false,
    tagesraetsel: nach.ergebnis,
    stand: nach.stand,
  };
}

/**
 * Münzen einer Aufgabenrunde (G1): jede bestandene Runde einmal, auch nach einem Fehlversuch,
 * Proben (`einmal`) nie; Buchrätsel (Auftrag F) je richtige Antwort, jedes Mal (regeln/buchraetsel.ts).
 */
function rundenmuenzen(
  stand: Abenteuerstand,
  auftrag: Aufgabenauftrag,
  ergebnis: Aufgabenergebnis,
  bestanden: boolean,
): number {
  if (auftrag.buchraetsel) return buchraetselMuenzen(ergebnis.ergebnisse);
  // Proben (Ambrose auf dem Dachboden, `einmal`) messen nur, sie bringen nichts ein.
  if (auftrag.einmal) return 0;
  const schon = stand.runden.find((x) => x.kennung === auftrag.runde)?.bestanden ?? false;
  return bestanden && !schon ? MUENZEN.rundeBestanden : 0;
}

/**
 * Der Spielstand nach einer Aufgabenrunde:Rundenstand fortschreiben, Aufgabenreihe des Clubs
 * setzen, wenn alle Reihenblöcke bestanden sind, Dialogvariable, laufende Runde gelöscht.
 */
export function standNachRunde(
  stand: Abenteuerstand,
  auftrag: Aufgabenauftrag,
  ergebnis: Aufgabenergebnis,
  daten: Spieldaten,
): Rundenrueckweg {
  const tag = tagDesAuftrags(auftrag.kennung);
  if (tag) return tagesraetselRueckweg(stand, ergebnis, tag);
  // R31, Notausgang: Ab dem vierten Versuch genügt die Hälfte der Punkte (regeln/aufgaben.ts).
  const w = wertung(ergebnis, wertungsversuch(auftrag));
  const runden = mitRundenergebnis(stand.runden, auftrag, ergebnis);
  const runde = daten.runden.find((r) => r.kennung === auftrag.runde);
  const bloecke = daten.runden.filter((r) => r.ort === runde?.ort && r.reihe).map((r) => r.kennung);
  const ort = daten.orte.find((o) => o.kennung === runde?.ort);
  const alt = ort ? stand.clubs.find((c) => c.kennung === ort.kennung) : undefined;
  const reiheGeschafft = !!runde?.reihe && !alt?.aufgabenreihe && reiheBestanden(runden, bloecke);
  const clubs =
    ort && reiheGeschafft
      ? mitClub(stand.clubs, ort.kennung, (c) => ({ ...c, aufgabenreihe: true }))
      : stand.clubs;
  return {
    ...w,
    reiheGeschafft,
    stand: {
      ...stand,
      runden,
      clubs,
      muenzen: stand.muenzen + rundenmuenzen(stand, auftrag, ergebnis, w.bestanden),
      dialogvariablen: {
        ...stand.dialogvariablen,
        ...variablenNachRunde(auftrag.runde, w.bestanden, w.punkte === w.moeglich),
        ...(auftrag.buchraetsel ? { [BUCHRAETSEL_GELOEST]: w.punkte } : {}),
      },
      laufendeAufgaben: null,
      aufgabenergebnis: null,
    },
  };
}

/**
 * Münzen für eine beendete Partie (G1): der erste Sieg gegen einen Straßengegner
 * (strassensiegMuenzen; Revanchen keine, 8.12.2026; einmal im gewöhnlichen Schach und einmal in
 * einer Variante), der erste Sieg gegen einen Bot der App und
 * die erste Nadel eines Clubs. Beispiel: erster Sieg gegen Dash → Münzen des Straßensiegs; gegen
 * einen Bully nichts einzeln, aber einmal die Münzen des Bullysiegs, wenn die drei seiner Clique
 * geschlagen sind (gruppenMuenzen, 14.12.2026), beim Abschluss aller Cliquen mit „Kühler Kopf“ im
 * Besitz dazu CLIQUE_MUENZEN (regeln/bullies.ts).
 */
function verdienteMuenzen(
  stand: Abenteuerstand,
  ergebnis: Partieergebnis,
  daten: Spieldaten,
  gegner: string | undefined,
  ersteNadel: boolean,
): number {
  const profil = daten.gegner.find((g) => g.kennung === gegner);
  // Partie und Variante zählen getrennt (27.12.2026): Wer Jo im Königsrennen schlägt, bekommt für den
  // ersten Sieg im gewöhnlichen Schach trotzdem Münzen, und umgekehrt.
  const istVariante = (kennung: string) =>
    varianteDerBegegnung(daten, kennung.split("#")[0] ?? "") !== null;
  const variante = istVariante(ergebnis.kennung);
  const gleicheArt = stand.protokoll.filter((e) => istVariante(e.ergebnis.kennung) === variante);
  const strasse =
    profil?.rolle === "strasse" && ergebnis.ausgang === "sieg" && gegner && !(gegner in BULLIES)
      ? strassensiegMuenzen(gleicheArt, gegner, profil.flaggen === true)
      : 0;
  // Bots der App (regeln/herausforderer.ts): der erste Sieg je Bot nach seiner Gruppe.
  const bot = gegner ? herausfordererMuenzen(stand.protokoll, gegner, ergebnis.ausgang) : 0;
  const hatKarte = stand.karten.some((k) => k.kennung === "kuehlerKopf" && k.anzahl > 0);
  const clique = gegner ? cliqueMuenzen(stand.protokoll, gegner, ergebnis.ausgang, hatKarte) : 0;
  const gruppe = gegner ? gruppenMuenzen(stand.protokoll, gegner, ergebnis.ausgang) : 0;
  return strasse + bot + clique + gruppe + (ersteNadel ? MUENZEN.ersteNadel : 0);
}

/**
 * Der Stand nach der Abenteuerwertung (R2, R38): nur Partien, die beim Start als zählend vermerkt
 * wurden und keine Herausforderung mit mittlerer oder starker Karte sind (herausforderungGewertet,
 * R38); sonst
 * unverändert. Mit Zeitwahl zählen Uhr und Abzug mit. Eine Partie gegen einen Bot der App, die
 * die App in Schnellschach wertet, zählt für A nur über die App (mitAppWertung, A2 seit
 * 8.12.2026, regeln/appwertung.ts); sonst zählte sie doppelt.
 */
function gewerteterStand(stand: Abenteuerstand, ergebnis: Partieergebnis): Abenteuerstand {
  const laufend = stand.laufendeWertung;
  // Herausforderung mit eingesetzter Karte: ungewertet wie eine App-Partie mit Werkzeugen.
  const begegnung = ergebnis.kennung.split("#")[0] ?? "";
  if (zaehltNurUeberApp(stand, { ...ergebnis, uhrbilanz: volleUhrbilanz(stand, ergebnis) }))
    return stand;
  if (!laufend?.zaehlt || !herausforderungGewertet(begegnung, ergebnis.gespielteKarten))
    return stand;
  const zeit = {
    zeitwahl: laufend.zeitwahl ?? false,
    uhr: stand.partiekarten?.uhr ?? null,
    bilanz: ergebnis.uhrbilanz ?? null,
    abzug: laufend.uhrAbzug ?? 0,
  };
  const nachher = nachStoryPartie(
    stand,
    laufend.zielElo,
    ergebnis.ausgang,
    ergebnis.gespielteKarten,
    zeit.zeitwahl ? zeit : null,
    ergebnis.beendet,
  );
  return mitAnfangspartie(stand, nachher, laufend.zielElo, ergebnis, zeit);
}
