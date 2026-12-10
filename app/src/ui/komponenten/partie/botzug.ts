/**
 * Der Zug des Bots in der laufenden Partie: Stufe, Bedenkzeit (sichtbares Warten nur in
 * Bully-Partien, echtzeit.ts), Zug mit Uhr und Notmodus mit Vorzügen. Das Profil steht in botprofil.ts.
 *
 * Rolle im Gesamtbild: Eigene Datei neben ui/komponenten/partie/usePartie.ts, seit der Notmodus
 * (spiel/notmodus.ts, Idee des Autors vom 21.10.2026) dazukam. usePartie ruft je Zug entweder
 * normalerBotzug oder, im Notmodus, spieleVorzug; beide lesen und schreiben die Partie im
 * Speicher, damit sie ein Neuladen übersteht.
 * Abhängigkeiten: engine/, spiel/, speicher/, ui/komponenten/partie/botNotmodus.ts.
 */
import { engine } from "../../../engine/engineDienst";
import { gegnerVon } from "../../../engine/gegner";
import { gruppenstufe } from "../../../engine/gruppe";
import { naechsteStufe, stufe, type Stufennummer } from "../../../engine/stufen";
import { wahltempo } from "../../../engine/wahlmodell";
import { BUCHTREUE } from "../../../engine/zugwahl";
import { botBedenkzeit, eigeneRestzeit, zieheBotMitUhr } from "../../../spiel/botzeit";
import { mitUhrverzug } from "../../../spiel/ablauf";
import { engineZugMitLage } from "../../../spiel/enginezug";
import {
  bleibtImNotmodus,
  brauchtNotmodus,
  notmodusZeitUm,
  VORZUG_MS,
  zieheImNotmodus,
} from "../../../spiel/notmodus";
import { aktuelleFen, type Partie, type Partiezug } from "../../../spiel/partie";
import { phaseVon } from "../../../spiel/phasen";
import { sanZuUci, uciZuSan } from "../../../spiel/zuege";
import { stufeNachBruch, vorgegebenerZug } from "../../../spiel/vorgabezug";
import { ANSAGE_MS, sageAn } from "../../../spiel/ansage";
import { GRUNDSTELLUNG } from "../../../spiel/stellungsbau";
import {
  BUCHTIEFE,
  linienzug,
  praxiszug,
  systemzug,
  type Praxisbuch,
} from "../../../engine/praxisbuch";
import { wertungInZeitklasse } from "../../../engine/zeitklassenabstand";
import { findePartie, mitPartie } from "../../../speicher/partien";
import { nachPartieende } from "../../../speicher/partieprotokoll";
import { aendere, speicherzustand } from "../../../speicher/speicher";
import { animationsverzugMs } from "../../brett/useZuganimation";
import { flaggErgebnis } from "./botflaggen";
import { warteEchtzeit } from "./echtzeit";
import { gruppenZugMitLage, profilDerPartie } from "./botprofil";
import { beendeNotmodus, planeNotmodus } from "./botNotmodus";

/** Die Partie in ihrem neuesten Stand (nicht aus einem älteren Render). */
export function neueste(id: string): Partie | null {
  return findePartie(speicherzustand().daten.spiel, id);
}

/** Schreibt eine Partie in den Speicher (laufend oder, wenn beendet, abgelegt). */
export function schreibe(partie: Partie): void {
  void aendere((daten) => {
    // Gamifizierung G2: Gerade beendete Partien kommen ins Tagesprotokoll (und zu den Paketen).
    const vorherBeendet = findePartie(daten.spiel, partie.id)?.ende != null;
    const neu = { ...daten, spiel: mitPartie(daten.spiel, partie) };
    return nachPartieende(neu, partie, vorherBeendet, new Date());
  });
}

/** Ändert die neueste Partie mit einer reinen Funktion; Gleiches schreibt nichts. Gibt sie zurück. */
export function aendereNeueste(
  id: string,
  aenderung: (partie: Partie) => Partie | null,
): Partie | null {
  const partie = neueste(id);
  const neu = partie ? aenderung(partie) : null;
  if (neu && neu !== partie) schreibe(neu);
  return neu;
}

/**
 * Die Stufe der Engine für diesen Zug (0.2.40): die Stufe der Phase der Stellung, erreicht Zug
 * für Zug um höchstens eine Stufe von der Stufe des vorigen Engine-Zuges aus.
 * Beispiel: Eröffnung 1, Mittelspiel 4: erster Zug im Mittelspiel 2, dann 3, dann 4.
 */
export function stufeFuer(
  partie: Pick<Partie, "zuege" | "einstellung">,
  fen: string,
): Stufennummer {
  // Buch und Bruch (spiel/vorgabezug.ts): nach dem Abweichen sofort die schwache Stufe.
  const bruch = stufeNachBruch(partie);
  if (bruch !== null) return bruch;
  const ziel = partie.einstellung.stufenJePhase[phaseVon(fen) ?? "mittelspiel"];
  const letzter = [...partie.zuege].reverse().find((z) => z.von === "engine" && z.stufe);
  return letzter?.stufe ? naechsteStufe(letzter.stufe, ziel) : ziel;
}

/** Der Verlauf der Partie für die Fehlerneigung (engine/menschlich.ts): die Tagesform. */
/** Ist die App sichtbar? Im Hintergrund bleibt die Uhr nach dem Zug stehen (sonst liefe die Zeit des Lesers). */
function appSichtbar(): boolean {
  return document.visibilityState !== "hidden";
}

/** Die Zugwahl des Bots für eine Stellung, mit seiner Restzeit (für die Vorzüge im Notmodus). */
function zugwahlDesBots(partie: Partie, stufennummer: Stufennummer, restMs: number) {
  if (gruppenstufe(partie.einstellung.bot) !== null) {
    return async (f: string) => (await gruppenZugMitLage(partie, f, Date.now()))?.uci ?? null;
  }
  const profil = { ...profilDerPartie(partie, Date.now()), restMs };
  return async (f: string) =>
    (await engineZugMitLage(engine, f, stufe(stufennummer), [], Math.random, BUCHTREUE, profil))
      ?.uci ?? null;
}

/** Nach einem Zug im Notmodus: weiter vorausplanen oder den Modus verlassen (spiel/notmodus.ts). */
function nachNotzug(id: string, partie: Partie | null, stufennummer: Stufennummer): void {
  if (!partie?.uhr || partie.ende) return beendeNotmodus(id);
  const bot = partie.einstellung.eigeneFarbe === "white" ? "black" : "white";
  const rest = partie.uhr.restMs[bot];
  if (!bleibtImNotmodus(rest)) return beendeNotmodus(id);
  planeNotmodus(id, aktuelleFen(partie), zugwahlDesBots(partie, stufennummer, rest));
}

/** Spielt einen Vorzug des Notmodus nach kurzer sichtbarer Pause, oder die Zeit ist um. */
export async function spieleVorzug(
  id: string,
  fen: string,
  vorzug: string,
  stufennummer: Stufennummer,
  laeuft: () => boolean,
): Promise<void> {
  await new Promise((fertig) => setTimeout(fertig, VORZUG_MS));
  const jetzt = neueste(id);
  if (!laeuft() || !jetzt || aktuelleFen(jetzt) !== fen) return;
  if (vorzug === "zeitUm") {
    beendeNotmodus(id);
    aendereNeueste(id, (p) => notmodusZeitUm(p, Date.now()));
    return;
  }
  const san = uciZuSan(fen, vorzug);
  if (!san) throw new Error(`Vorzug geht nicht: ${vorzug} in ${fen}`);
  const zug = {
    san,
    von: "engine",
    quelle: "engine",
    fehler: null,
    verlust: 0,
    stufe: stufennummer,
  } as const;
  const danach = aendereNeueste(id, (p) =>
    mitUhrverzug(zieheImNotmodus(p, zug, Date.now(), false, appSichtbar()), animationsverzugMs()),
  );
  nachNotzug(id, danach, stufennummer);
}

/**
 * Der normale Zug des Bots: Zugwahl, simulierte Bedenkzeit, sichtbares Nachdenken, Zug mit Uhr.
 * Würde die Bedenkzeit nicht reichen, kommt er in den Notmodus statt auf Zeit zu verlieren.
 */
/**
 * Was die Partie an Buch vorgibt (ui/komponenten/partie/usePartie.ts): Buchzüge in UCI mit Buchtreue, und
 * seit 0.2.128 das Praxisbuch mit einer festgelegten Linie (leer: nur nach Häufigkeit). Das
 * Praxisbuch gilt erst, wenn es keine Buchzüge gibt.
 */
export interface Buchvorgabe {
  readonly zuege: string[];
  readonly treue: number;
  readonly praxis?: { readonly buch: Praxisbuch; readonly linie: readonly string[] } | null;
}

/**
 * Ein Zug aus dem Praxisbuch wie ein Mensch der Stärke der Stufe (0.2.128, engine/praxisbuch.ts),
 * oder null: ohne Praxisbuch, nach einer eigenen Startstellung, für Spaß-Bots, am Buchende.
 * Eine festgelegte Linie hat Vorrang, solange die Partie ihr folgt.
 * Beispiel: Bot der Stufe 7 (etwa 2100) in Schnellschach nach 1. e4 → oft 1… c5, dann Sizilianisch.
 */
function praxisErgebnis(
  partie: Partie,
  fen: string,
  wertung: number,
  vorgabe: Buchvorgabe,
): { zug: Partiezug; uci: string; breite?: number } | null {
  const e = partie.einstellung;
  const bot = gegnerVon(e.bot);
  if (!vorgabe.praxis || vorgabe.zuege.length > 0 || e.startFen !== GRUNDSTELLUNG) return null;
  if (bot?.zufallszuege) return null;
  const verlauf = partie.zuege.map((z) => z.san);
  // Seit 0.2.131 die Wertung desselben Menschen in dieser Zeitklasse (engine/zeitklassenabstand.ts).
  const tempo = wahltempo(e.uhr);
  const lage = {
    tempo,
    wertung: wertungInZeitklasse(wertung, tempo),
    tiefe: bot?.buchtiefe ?? BUCHTIEFE.standard,
  };
  const san =
    linienzug(vorgabe.praxis.linie, verlauf) ??
    systemzugIn(e.eroeffnungSystem === true, vorgabe.praxis.linie, verlauf, fen) ??
    praxiszug(vorgabe.praxis.buch, verlauf, lage, Math.random);
  const uci = san ? sanZuUci(fen, san) : null;
  if (!san || !uci) return null;
  return { zug: { san, von: "engine", quelle: "buch", fehler: null, verlust: 0 }, uci };
}

/**
 * Der eigene Zug einer Systemeröffnung (Partieeinstellung.eroeffnungSystem), wenn er in der
 * Stellung regelgerecht ist; sonst null (dann wie Menschen nach dem Praxisbuch).
 * Beispiel: Clara, Linie e4 e5 Qh5, bisher e4 c6 → Qh5.
 */
function systemzugIn(
  an: boolean,
  linie: readonly string[],
  verlauf: readonly string[],
  fen: string,
): string | null {
  if (!an) return null;
  const san = systemzug(linie, verlauf);
  return san && sanZuUci(fen, san) ? san : null;
}

/**
 * Partie nach Gehör (Variante „gehoer“ des Abenteuers): sagt den Zug an und wartet `ANSAGE_MS`.
 * Ausgabe: ob der Zug danach noch gesetzt werden soll (die Partie läuft noch, die Stellung stimmt).
 * Gewöhnliche Partien: sofort true.
 */
async function nachAnsage(
  partie: Partie,
  san: string,
  nochGueltig: () => boolean,
): Promise<boolean> {
  const abenteuer = partie.einstellung.abenteuer;
  if (abenteuer?.variante !== "gehoer") return true;
  sageAn({ partie: abenteuer.kennung, san });
  await new Promise((fertig) => setTimeout(fertig, ANSAGE_MS));
  return nochGueltig();
}

/**
 * Ein vorgegebener Zug einer Abenteuer-Partie (Kandidatenwahl, Buch und Bruch; spiel/vorgabezug.ts),
 * sonst null. Gilt als Buchzug (schnelle Bedenkzeit, keine Fehlerart).
 */
function vorgabeErgebnis(
  partie: Partie,
  fen: string,
): { zug: Partiezug; uci: string; breite?: number } | null {
  const san = vorgegebenerZug(partie, (z) => sanZuUci(fen, z) !== null, Math.random);
  const uci = san ? sanZuUci(fen, san) : null;
  if (!san || !uci) return null;
  return { zug: { san, von: "engine", quelle: "buch", fehler: null, verlust: 0 }, uci };
}

/**
 * Rechnet in der laufenden Partie den Zug des Bots (Eröffnungsbuch oder Engine mit Stufe, Profil
 * und Bedenkzeit) und schreibt ihn samt Uhr in die gespeicherte Partie.
 */
export async function normalerBotzug(
  id: string,
  fen: string,
  stufennummer: Stufennummer,
  buchzuege: Buchvorgabe,
  laeuft: () => boolean,
): Promise<void> {
  const start = Date.now();
  const jetzige = neueste(id);
  const profil = jetzige ? profilDerPartie(jetzige, start) : undefined;
  const st = stufe(stufennummer);
  // Gruppenmodus: alle Bots der Stufe beraten sich (engine/gruppenwahl.ts), ohne Eröffnungsbuch.
  const ausBuch = jetzige
    ? (vorgabeErgebnis(jetzige, fen) ?? praxisErgebnis(jetzige, fen, st.wertung, buchzuege))
    : null;
  // Bully-Modus (spiel/flaggen.ts): mehr Zeit, schlechtere Stellung → schnell und sicher.
  const flagg =
    jetzige && !ausBuch ? await flaggErgebnis(jetzige, fen, start, engine, Math.random) : null;
  const ergebnis =
    flagg ??
    ausBuch ??
    (jetzige && gruppenstufe(jetzige.einstellung.bot) !== null
      ? await gruppenZugMitLage(jetzige, fen, start)
      : await engineZugMitLage(
          engine,
          fen,
          st,
          buchzuege.zuege,
          Math.random,
          buchzuege.treue,
          profil,
        ));
  const vorher = neueste(id);
  if (!laeuft() || !vorher || aktuelleFen(vorher) !== fen) return;
  if (!ergebnis) throw new Error(`Kein Zug der Engine in ${fen}`);
  const bedenk =
    flagg?.bedenkMs ??
    botBedenkzeit(
      vorher,
      { uci: ergebnis.uci, quelle: ergebnis.zug.quelle, breite: ergebnis.breite },
      st.wertung,
      Date.now(),
      Math.random,
    );
  const rest = eigeneRestzeit(vorher, start);
  const jetzt = neueste(id);
  if (!laeuft() || !jetzt || aktuelleFen(jetzt) !== fen) return;
  const mitStufe = { ...ergebnis.zug, stufe: stufennummer };
  if (brauchtNotmodus(bedenk, rest)) {
    const danach = aendereNeueste(id, (p) =>
      mitUhrverzug(
        zieheImNotmodus(p, mitStufe, Date.now(), true, appSichtbar()),
        animationsverzugMs(),
      ),
    );
    nachNotzug(id, danach, stufennummer);
    return;
  }
  const nochGueltig = () => {
    const spaeter = neueste(id);
    return laeuft() && spaeter !== null && aktuelleFen(spaeter) === fen;
  };
  // Bully-Partien (echtzeit.ts): Der Bot wartet seine Bedenkzeit wirklich ab (Vorzüge des Lesers).
  await warteEchtzeit(jetzt, bedenk, start);
  if (!nochGueltig()) return;
  // Partie nach Gehör (Abenteuer, Funkschach): erst die Ansage, dann der Zug auf dem Brett.
  if (!(await nachAnsage(jetzt, mitStufe.san, nochGueltig))) return;
  // R37: Die Uhr des Lesers läuft erst, wenn der Zug des Bots über das Brett geglitten ist.
  aendereNeueste(id, (p) =>
    mitUhrverzug(
      zieheBotMitUhr(p, mitStufe, bedenk, Date.now(), appSichtbar()),
      animationsverzugMs(),
    ),
  );
}
