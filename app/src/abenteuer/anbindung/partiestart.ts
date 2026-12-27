/**
 * Partieauftrag → Partieeinstellung der App (Baustein F1, docs/spiel/04_Architektur.md, Abschnitt 3).
 *
 * Rolle im Gesamtbild: Die App spielt eine Partie nach ihrer Partieeinstellung (spiel/partie.ts).
 * Das Spiel beschreibt die Partie als Partieauftrag (schnittstelle/partie.ts). Diese reine
 * Funktion übersetzt: Story-Gegner spielen wie „eigene Stufe mit Stil“ (bot null, stilname
 * gesetzt; ui/komponenten/partie/botzug.ts, profilDerPartie), mit Stufen je Phase, Häufigkeit
 * und Gewichten aus dem Profil, ohne Spielhilfen der App (die Hilfen des Abenteuers sind die
 * Karten), gewertet nur für Bots der App ohne eigene Karte (Entscheidung A2, seit 8.12.2026;
 * `appWertung` im Auftrag, regeln/appwertung.ts), mit dem Feld `abenteuer`.
 * Abhängigkeiten: spiel/partie.ts, spiel/boteroeffnung.ts, engine/stile.ts,
 * schnittstelle/*, regeln/gegnerstaerke.ts.
 * Beispiel: Begegnung „mapleFalls.ersteLektion“ gegen Ambrose (Stil Angreifer, Ziel 800, feste
 * Eröffnung Königsgambit) → Stufe 3 je Phase, Häufigkeit 1,17, stilname „angreifer“, Eröffnung
 * „praxis:King's Gambit“, gewertet false, hilfen aus. Herausforderung Tom aus der Grundstellung
 * ohne Karte (appWertung) → gewertet true; die App bucht sie in der Zeitklasse ihrer Uhr.
 */
import type { Color } from "chessops/types";
import type { Stilmix, Stilname } from "../../engine/stile";
import { EROEFFNUNG_PRAXIS, type Partieeinstellung } from "../../spiel/partie";
import { stellungNach } from "../../training/uebungsaufgabe";
import { kurzformAus } from "../regeln/kurzform";
import { gegnerVon } from "../../engine/gegner";
import type { Gegnerprofil } from "../schnittstelle/gegnerprofil";
import type { Partieauftrag, Startstellung } from "../schnittstelle/partie";

const MS_JE_SEKUNDE = 1000;

/** Die Grundstellung (wie spielstart/spielwahl.ts, hier ohne Abhängigkeit von der Oberfläche). */
export const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Die Start-FEN eines Auftrags; Abbildungen und Meisterpartien löst der Aufrufer vorher auf. */
export function startFenAus(stellung: Startstellung): string {
  switch (stellung.art) {
    case "grundstellung":
      return GRUNDSTELLUNG;
    case "fen":
      return stellung.fen;
    case "eroeffnung":
      return stellungNach(GRUNDSTELLUNG, stellung.zuege);
    case "abbildung":
    case "meisterpartie":
    case "vorrat":
      throw new Error(`Startstellung ${stellung.art} muss vorher in eine FEN aufgelöst werden`);
  }
}

/** Stil des Profils als Felder der Einstellung: ein Name oder eine Mischung. */
function stilfelder(stil: Gegnerprofil["stil"]): Pick<Partieeinstellung, "stilname" | "stilmix"> {
  if (typeof stil === "string") return { stilname: stil };
  const erster = Object.keys(stil)[0] as Stilname | undefined;
  return erster ? { stilname: erster, stilmix: stil as Stilmix } : { stilname: "universell" };
}

/**
 * Die Eröffnung der Einstellung: feste Eröffnungen wählen je Partie eine (Abweichung regelt der
 * Bot über boteroeffnung.ts nicht, weil die Partie keinen gespeicherten Gegner hat; im Prototyp
 * folgt er ihr mit der Buchtreue der Vorgabe); aus einer anderen Stellung gibt es keine Eröffnung.
 * Seit 8.12.2026 (Ansage gegen Spiel, Spieltest Akt 2): Spielt der Gegner Schwarz und hat das
 * Profil `alsSchwarz`, wählt er daraus. Warum: Eine Linie wie „Wayward Queen Attack“ (e4 e5 Qh5)
 * kann nur Weiß spielen; mit Schwarz braucht Clara eine eigene Linie mit früher Dame.
 * Beispiel: Clara mit Schwarz → „praxis:King's Pawn Game: McConnell Defense“ (e4 e5 Nf3 Qf6).
 */
export function eroeffnungAus(
  profil: Gegnerprofil,
  startFen: string,
  zufall: () => number,
  gegnerFarbe: Color = "white",
): string | null {
  if (startFen !== GRUNDSTELLUNG) return null;
  const e = profil.eroeffnung;
  if (e.art === "praxis") return EROEFFNUNG_PRAXIS;
  if (e.art === "frei") return null;
  const liste = gegnerFarbe === "black" && e.alsSchwarz?.length ? e.alsSchwarz : e.eroeffnungen;
  const wahl = liste[Math.floor(zufall() * liste.length)];
  return wahl ?? EROEFFNUNG_PRAXIS;
}

/**
 * Die Felder eines Bots der App (regeln/herausforderer.ts), wie die Gegnerwahl der App sie setzt
 * (ui/bildschirme/gegnerprofil.ts, spielstart/spielwahl.ts mitBot): Kennung, Stufen je Phase,
 * Fehlerarten, Stil und blinde Flecken des Bots. Gewichte, Häufigkeit, Stilname und Zufallszüge
 * holt die Partie selbst aus der Liste (botzug.ts, profilDerPartie). Ohne Bot: null.
 * Beispiel: Profil mit Stärke {art: „bot“, bot: „tom“} → bot „tom“, Stufen 1·1·1.
 */
export function botfelderAus(
  profil: Gegnerprofil,
): Pick<
  Partieeinstellung,
  "bot" | "stufe" | "stufenJePhase" | "fehlerarten" | "stil" | "blindeFlecken" | "eroeffnung"
> | null {
  const bot = profil.staerke.art === "bot" ? gegnerVon(profil.staerke.bot) : null;
  if (!bot) return null;
  return {
    bot: bot.kennung,
    stufe: bot.stufenJePhase.mittelspiel,
    stufenJePhase: bot.stufenJePhase,
    fehlerarten: bot.fehlerarten,
    stil: bot.stil,
    blindeFlecken: bot.blindeFlecken,
    eroeffnung: EROEFFNUNG_PRAXIS,
  };
}

/**
 * Die Felder des Gegners: ein Bot der App (botfelderAus; Gewichte, Häufigkeit und Stilname nimmt
 * die Partie dann aus seiner Liste) oder der Story-Gegner als eigene Stufe mit Stil.
 */
function gegnerfelder(
  profil: Gegnerprofil,
  staerke: Partieauftrag["staerke"],
  eroeffnung: string | null,
): Partial<Partieeinstellung> &
  Pick<Partieeinstellung, "bot" | "stufe" | "stufenJePhase" | "eroeffnung"> {
  const bot = botfelderAus(profil);
  // Ein Bot der App eröffnet wie dort nach der Praxis; legt sein Profil im Abenteuer feste
  // Eröffnungen fest (Ansage im Dialog, 8.12.2026), folgt er ihnen. Stufen und Persönlichkeit
  // bleiben die des Bots, die Spielstärke verschiebt sich nicht.
  const system = profil.eroeffnung.art === "fest" && profil.eroeffnung.system === true;
  const systemfeld = system && eroeffnung !== null ? { eroeffnungSystem: true } : {};
  if (bot) {
    const fest = profil.eroeffnung.art === "fest" ? eroeffnung : bot.eroeffnung;
    return { ...bot, eroeffnung: eroeffnung === null ? null : fest, ...systemfeld };
  }
  return {
    stufe: staerke.stufenJePhase.mittelspiel,
    stufenJePhase: staerke.stufenJePhase,
    bot: null,
    fehlerarten: null,
    blindeFlecken: [],
    stil: 0,
    ...stilfelder(profil.stil),
    ...(profil.gewichte ? { gewichte: profil.gewichte } : {}),
    haeufigkeit: staerke.haeufigkeit,
    eroeffnung,
    ...systemfeld,
  };
}

/**
 * Baut die Partieeinstellung zu einem Auftrag.
 *
 * Eingaben: Auftrag mit gerechneter Stärke, ob Maia mitspielt (Paket geladen und Profil nicht
 * „unmenschlich“), Zufall für die Eröffnungswahl. Ausgabe: die Einstellung für neuePartie.
 */
export function partieeinstellungAus(
  auftrag: Partieauftrag,
  mitMaia: boolean,
  zufall: () => number = Math.random,
): Partieeinstellung {
  const startFen = startFenAus(auftrag.startstellung);
  const kurzform = kurzformAus(auftrag.format);
  const profil = auftrag.profil;
  return {
    startFen,
    eigeneFarbe: auftrag.farbe,
    uhr: auftrag.uhr
      ? {
          grundzeitMs: auftrag.uhr.sekunden * MS_JE_SEKUNDE,
          zuschlagMs: auftrag.uhr.zuschlag * MS_JE_SEKUNDE,
        }
      : null,
    // Zurücknehmen nur über die Karte „Zweite Chance“ (Kartenleiste), nie frei.
    ruecknahmeErlaubt: false,
    abbildung: null,
    gegner: "engine",
    botName: profil.name,
    ...gegnerfelder(
      profil,
      auftrag.staerke,
      eroeffnungAus(profil, startFen, zufall, auftrag.farbe === "white" ? "black" : "white"),
    ),
    ...(profil.hoechstverlust ? { hoechstverlust: profil.hoechstverlust } : {}),
    ...(mitMaia && profil.menschlich !== false ? { maia: true } : {}),
    hilfen: { symbole: false, werkzeuge: false },
    // Die App wertet nur aus der Grundstellung (spiel/wertung.ts); eine Karte in der Partie nimmt
    // die Wertung wieder weg (anbindung/appwertung.ts, ohneAppWertung).
    gewertet: auftrag.appWertung === true && startFen === GRUNDSTELLUNG,
    abenteuer: {
      kennung: auftrag.kennung,
      zaehltFuerApp: auftrag.zaehltFuerApp,
      ...(auftrag.abgelenktAb ? { abgelenktAb: auftrag.abgelenktAb } : {}),
      ...(auftrag.variante ? { variante: auftrag.variante } : {}),
      ...(auftrag.lehrpartie ? { lehrpartie: true as const } : {}),
      ...(auftrag.kandidaten ? { kandidaten: auftrag.kandidaten } : {}),
      ...(auftrag.kulisse ? { kulisse: auftrag.kulisse } : {}),
      ...(auftrag.buchbruch ? { buchbruch: auftrag.buchbruch } : {}),
      ...(auftrag.vorspiel ? { vorspiel: auftrag.vorspiel } : {}),
      ...(profil.portraet ? { portraet: profil.portraet } : {}),
      ...(profil.flaggen ? { flaggen: true } : {}),
      ...(kurzform ? { kurzform } : {}),
      ...(auftrag.vorgeschichte ? { vorgeschichte: auftrag.vorgeschichte } : {}),
    },
  };
}

/** Farbe eines Auftrags aus den Spieldaten („zufall“ würfelt). */
export function farbeAus(farbe: "white" | "black" | "zufall", zufall: () => number): Color {
  if (farbe !== "zufall") return farbe;
  return zufall() < 0.5 ? "white" : "black";
}
