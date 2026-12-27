/**
 * Das Tischgespräch in der Partie (docs/spiel/29_Tischgespraech.md, Abschnitte 3 und 4): Der
 * Gegner sagt ab und zu etwas zu dem, was am Brett geschieht, je nach Temperament; Ambrose, wo er
 * daneben sitzt, selten auch (Abschnitt 9, Einstellung „Ambrose am Brett“). Dazu sprechen die Karten, die schon vor der Partie gespielt
 * wurden (Schmeichelei), und das Ende der Partie.
 *
 * Rolle im Gesamtbild: Teil der Spielhülle (anbindung/PartieHuelle.tsx), zeichnet selbst nichts;
 * die Zeilen gehen in die gemeinsame Sprechblase (anbindung/Tischblase.tsx) und weichen dort jedem
 * geschriebenen Moment und jedem Spruch. Wer wann spricht, sagt regeln/tischgespraech.ts aus dem
 * Verlauf und der Kennung der Partie; was er sagt, anbindung/tischtexte.ts.
 * Grundsatz: Nur, was in dieser Sitzung geschieht, wird besprochen; eine alte Partie aus „Meine
 * Partien“ bleibt still. Jede Zeile gehört zu ihrem Halbzug: Was dann nicht gesagt wird (Karte
 * gespielt, Zeile steht schon da), verfällt und kommt auch nach Rücknahme oder Neuladen nicht.
 * Abhängigkeiten: regeln/tischgespraech.ts, regeln/ambroseambrett.ts, anbindung/useAmbroselage.ts,
 * anbindung/tischtexte.ts,
 * anbindung/tischsprecher.ts, anbindung/spruchkarte.ts, anbindung/partieergebnis.ts.
 */
import { useEffect, useMemo, useRef } from "react";
import { useEinstellungen } from "../../app/einstellungen";
import { useTheorie } from "../../ui/komponenten/rueckblick/useTheorie";
import { stellungen, varianteDer, type Partie } from "../../spiel/partie";
import type { Gegnerdaten } from "../daten/laden";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { kartenGehenVor, satzakt } from "../regeln/ambroseambrett";
import { kenntSchach } from "../regeln/tischereignisse";
import {
  temperamentVon,
  tischplan,
  type Temperament,
  type Tischangaben,
  type Tischzeile,
} from "../regeln/tischgespraech";
import { merkeSatz, useAbenteuerstand } from "./dienste";
import { gegnerName, sprecherAusPfad } from "./huellentexte";
import { ausgangAus } from "./partieergebnis";
import { spruchzeilen } from "./spruchkarte";
import { useTischblasen, type Blasensteuerung } from "./tischkontext";
import { warVorauszug } from "./vorauszugsprotokoll";
import type { Zugmerkmal } from "../regeln/partiemomente";
import type { Vorrang } from "./tischblasen";
import { ambrosezeile, gegnerzeile, heldenzeile } from "./tischsprecher";
import { ambrosekommentar, tischtext, type Stimme } from "./tischtexte";
import { inZeitnot, zeitnotNach } from "./zeitnot";
import { useAmbroseDaneben, useAmbroselage } from "./useAmbroselage";
import { useGegnerliste } from "./useGegnerliste";

/** Temperament, wenn die Partie keinen Gegner aus gegner.json hat. */
const OHNE_PROFIL: Stimme = { kennung: "", temperament: "herzlich" };
const SCHMEICHELEI = "schmeichelei";

const TESTID = "abenteuer-tischgespraech";

/** Schon gesagte Zeilen je Partie in dieser Sitzung (Neuladen wiederholt nichts Gezeigtes). */
const gesagt = new Set<string>();

/** Was Ambroses Kommentar braucht; fehlt, wenn er schweigt. */
interface Ambrosestimme {
  readonly akt: number;
  readonly eroeffnung: string | null;
  readonly karten: Partiekarten | null;
  /** Schlüssel der zuletzt gesagten Sätze (regeln/satzgedaechtnis.ts). */
  readonly gemerkt: readonly string[];
}

/** Wer am Tisch sitzt: Stimme, Porträt, Name, Ambrose. */
interface Tischrunde {
  readonly partie: Partie;
  readonly stimme: Stimme;
  readonly gegner: Gegnerdaten | undefined;
  readonly sprecher: string | null;
  readonly name: string;
  readonly ambrose: Ambrosestimme | null;
  readonly blasen: Blasensteuerung;
}

/** Eine Zeile des Gegners, höchstens einmal je Schlüssel und Sitzung. */
function sage(
  runde: Tischrunde,
  ereignis: string,
  angaben: { schluessel: string; nutzung: number; vorrang: Vorrang },
): void {
  if (gesagt.has(angaben.schluessel)) return;
  const text = tischtext(runde.stimme, ereignis, angaben.nutzung, runde.partie.id);
  if (!text) return;
  gesagt.add(angaben.schluessel);
  const zeile = { ...angaben, testid: TESTID };
  runde.blasen.zeige(gegnerzeile(text, runde.sprecher, runde.name, zeile));
}

/**
 * Ambroses Kommentar, wenn gerade nichts vorgeht: keine Karte, keine andere Zeile. Er wartet nie in
 * der Schlange, sonst käme er zu einem Zug, der längst vorbei ist.
 */
function sageAlsAmbrose(runde: Tischrunde, ausloeser: string, schluessel: string): void {
  const { ambrose, blasen, partie } = runde;
  if (!ambrose || gesagt.has(schluessel) || blasen.stand.reihe.length > 0) return;
  const vomHelden = partie.zuege.map((z) => z.von === "leser");
  if (kartenGehenVor(ambrose.karten, vomHelden)) return;
  const { akt, eroeffnung, gemerkt } = ambrose;
  const satz = ambrosekommentar(ausloeser, akt, partie.id, eroeffnung, gemerkt);
  if (!satz) return;
  gesagt.add(schluessel);
  void merkeSatz(satz.schluessel);
  const { text, stimmung } = satz;
  blasen.zeige(ambrosezeile({ text, stimmung }, { schluessel, vorrang: "tisch", testid: TESTID }));
}

/** Wie oft dieselbe Stimme vorher im Plan zum selben Ereignis sprach. */
function nutzungIm(plan: readonly Tischzeile[], zeile: Tischzeile): number {
  return plan.filter(
    (z) =>
      z.halbzug < zeile.halbzug && z.sprecher === zeile.sprecher && z.ereignis === zeile.ereignis,
  ).length;
}

/** Schlüssel einer Zeile des Plans: je Halbzug und Sprecher, die Zeitnot einmal je Partie. */
function schluesselVon(id: string, zeile: Tischzeile): string {
  const wann = zeile.ereignis === "zeitnot" ? "zeitnot" : zeile.halbzug;
  return `${id}:${wann}:${zeile.sprecher}`;
}

/** Spricht die Zeilen des Plans, die jetzt fällig sind: zum letzten Halbzug oder zur Zeitnot. */
function sprich(runde: Tischrunde, plan: readonly Tischzeile[], zurZeitnot: boolean): void {
  const letzter = runde.partie.zuege.length;
  if (runde.partie.ende) return;
  for (const zeile of plan) {
    if (zeile.halbzug !== letzter || (zeile.ereignis === "zeitnot") !== zurZeitnot) continue;
    const schluessel = schluesselVon(runde.partie.id, zeile);
    if (zeile.sprecher === "ambrose") sageAlsAmbrose(runde, zeile.ereignis, schluessel);
    else {
      const nutzung = nutzungIm(plan, zeile);
      sage(runde, zeile.ereignis, { schluessel, nutzung, vorrang: "tisch" });
    }
  }
}

/** Das Ende der Partie spricht immer, aber nur, wenn es in dieser Sitzung kam. */
function sprichZumEnde(runde: Tischrunde, liefSchon: boolean): void {
  const ausgang = ausgangAus(runde.partie);
  if (!liefSchon || ausgang === "abgebrochen") return;
  // Auf Zeit gewonnen (Bullies): eigene Zeilen „zeitsieg“, sonst die der Niederlage des Helden.
  const aufZeit = runde.partie.ende?.art === "zeit" && ausgang === "niederlage";
  const ereignis =
    aufZeit && tischtext(runde.stimme, "zeitsieg", 0, runde.partie.id) ? "zeitsieg" : ausgang;
  sage(runde, ereignis, {
    schluessel: `${runde.partie.id}:ende`,
    nutzung: 0,
    vorrang: "geschrieben",
  });
}

/** Schmeichelei vor der Partie: Der Held schmeichelt unten, der Gegner antwortet oben. */
function sprichZurSchmeichelei(runde: Tischrunde, gespielt: readonly { kennung: string }[]): void {
  const id = runde.partie.id;
  const schluessel = `${id}:schmeichelei`;
  if (!gespielt.some((k) => k.kennung === SCHMEICHELEI) || gesagt.has(schluessel)) return;
  gesagt.add(schluessel);
  const zeilen = spruchzeilen(SCHMEICHELEI, runde.gegner, id, 0);
  const angaben = { schluessel, vorrang: "geschrieben" as const, testid: "abenteuer-spruch" };
  if (zeilen.held) runde.blasen.zeige(heldenzeile(zeilen.held, angaben));
  if (zeilen.antwort) {
    const antwort = { ...angaben, schluessel: `${schluessel}:antwort` };
    runde.blasen.zeige(gegnerzeile(zeilen.antwort, runde.sprecher, runde.name, antwort));
  }
}

/**
 * Besonderes je Halbzug: Flaggzüge des Bullys, Vorauszüge des Helden. Vorauszüge kommentieren
 * nur großspurige Gegner (sonst nähme die Zeile anderen den Platz, ohne dass es Text dazu gibt).
 */
function merkmaleDer(partie: Partie, temperament: Temperament): (Zugmerkmal | undefined)[] {
  return partie.zuege.map((z, i): Zugmerkmal | undefined => {
    if (z.flagg) return "flaggt";
    const premove = temperament === "grossspurig" && warVorauszug(partie.id, i + 1);
    return premove ? "premove" : undefined;
  });
}

/** Der Plan der Partie aus dem Verlauf (fester Zufall je Partie). */
function usePlan(partie: Partie, temperament: Temperament, angaben: Tischangaben) {
  const { ambrose, zeitnotNach: nach } = angaben;
  return useMemo((): readonly Tischzeile[] => {
    const verlauf = {
      fens: stellungen(partie),
      vomHelden: partie.zuege.map((z) => z.von === "leser"),
      held: partie.einstellung.eigeneFarbe,
      merkmale: merkmaleDer(partie, temperament),
      // Nur großspurige Gegner haben Zeilen zu „falle“ (Bullies); sonst bleibt es „hinten“.
      fallensteller: temperament === "grossspurig",
      ohneSchach: !kenntSchach(varianteDer(partie)),
    };
    return tischplan(verlauf, partie.id, { ambrose, zeitnotNach: nach });
  }, [partie, temperament, ambrose, nach]);
}

/** Nimmt der Held einen Zug zurück, geht auch Ambroses Satz dazu. */
function useRuecknahme(partie: Partie, blasen: Blasensteuerung | null): void {
  const halbzuege = partie.zuege.length;
  const vorher = useRef(halbzuege);
  useEffect(() => {
    const zurueck = halbzuege < vorher.current;
    vorher.current = halbzuege;
    const zeile = blasen?.stand.unten[0];
    if (zurueck && zeile?.testid === TESTID) blasen?.schliesse("unten", zeile.schluessel);
    // Nur, wenn sich die Zahl der Halbzüge ändert.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [halbzuege]);
}

/** Ambroses Stimme und Lage, wenn er in dieser Partie kommentiert (Einstellung, Ort, Gegner). */
function useAmbrose(partie: Partie) {
  const stand = useAbenteuerstand();
  const { ambroseambrett } = useEinstellungen();
  const daneben = useAmbroseDaneben(partie);
  const lage = useAmbroselage(partie, daneben && ambroseambrett !== "still", useTheorie());
  const stimme: Ambrosestimme | null = stand &&
    lage && {
      akt: satzakt(stand),
      eroeffnung: lage.eroeffnung,
      karten: stand.partiekarten,
      gemerkt: stand.gezeigteSaetze ?? [],
    };
  return { lage, stimme };
}

/**
 * Das Tischgespräch der laufenden Partie. Eingaben: Partie, Uhrzeit des Takts (für die Zeitnot),
 * Kennung des Gegners aus der Begegnung (oder null). Zeichnet nichts.
 * Sonderfälle: ohne Sprechblase (außerhalb der Hülle) still; eine schon beendete Partie bleibt still.
 */
export function Tischgespraech({
  partie,
  jetztMs,
  gegnerkennung,
}: {
  readonly partie: Partie;
  readonly jetztMs: number;
  readonly gegnerkennung: string | null;
}) {
  const stand = useAbenteuerstand();
  const blasen = useTischblasen();
  const gegnerliste = useGegnerliste();
  const gegner = gegnerliste.liste.find((g) => g.kennung === gegnerkennung);
  const ambrose = useAmbrose(partie);
  const stimme = gegner
    ? { kennung: gegner.kennung, temperament: temperamentVon(gegner) }
    : OHNE_PROFIL;
  const zeitnot = inZeitnot(partie, jetztMs);
  const plan = usePlan(partie, stimme.temperament, {
    ambrose: ambrose.lage,
    zeitnotNach: zeitnotNach(partie, zeitnot),
  });
  // Was vor dem Öffnen schon gespielt war, wird nicht mehr besprochen.
  const anfang = useRef({ halbzug: partie.zuege.length, lief: partie.ende === null });
  // Bis zu diesem Halbzug ist alles gesagt oder verfallen.
  const erledigt = useRef(partie.zuege.length);
  const runde: Tischrunde | null = blasen && {
    partie,
    stimme,
    gegner,
    sprecher: sprecherAusPfad(partie.einstellung.abenteuer?.portraet),
    name: gegnerName(partie),
    ambrose: ambrose.stimme,
    blasen,
  };
  useEffect(() => {
    if (!runde || !gegnerliste.geladen) return;
    if (anfang.current.halbzug === 0)
      sprichZurSchmeichelei(runde, stand?.partiekarten?.gespielt ?? []);
    if (partie.zuege.length > erledigt.current) sprich(runde, plan, false);
    erledigt.current = partie.zuege.length;
    if (zeitnot) sprich(runde, plan, true);
    if (partie.ende) sprichZumEnde(runde, anfang.current.lief);
    // Neu nur bei neuem Halbzug, neuem Ende, geladenem Gegner oder beginnender Zeitnot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, partie.ende, gegnerliste.geladen, zeitnot, blasen !== null]);
  useRuecknahme(partie, blasen);
  return null;
}
