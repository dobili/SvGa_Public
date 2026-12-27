/**
 * Aufträge der Oberwelt an die App (Regelwerk R12, R14, R15, R30, R31): Partieauftrag zu einer
 * Begegnung, Wiedereinstieg am Kipppunkt und Aufgabenauftrag zu einer Runde.
 *
 * Rolle im Gesamtbild: Reine Funktionen über Spieldaten und Spielstand, ausgelagert aus
 * oberwelt/Oberwelt.tsx; die Oberwelt ruft sie, wenn ein Dialog eine Partie oder Runde anstößt
 * oder die Ergebniskarte den Wiedereinstieg anbietet.
 * Abhängigkeiten: regeln/gegnerstaerke.ts, regeln/aufgaben.ts, anbindung/partiestart.ts.
 * Beispiel: `auftragFuer("mapleFalls.ersteLektion", daten, stand)` → Profil Ambrose, gerechnete
 * Stärke aus Profil, Zustand (abgelenkt, überheblich) und Abenteuerwertung A, Farbe nach der
 * Begegnung.
 */
import { ausgleichsfarbe } from "../regeln/farbausgleich";
import type { Stufennummer } from "../../engine/stufen";
import { farbeAus } from "../anbindung/partiestart";
import { startFen960, zufallsnummer960 } from "../../schach/chess960";
import { varianteVon } from "../varianten/alle";
import type { Begegnungsdaten, Gegnerdaten, Spieldaten } from "../daten/laden";
import { motivanzahl, schwierigkeitAus, schwierigkeitDesVersuchs } from "../regeln/aufgaben";
import { freieRevanche } from "../regeln/freiestart";
import { staerkeDesHerausforderers } from "../regeln/herausforderer";
import { gegnerVon } from "../../engine/gegner";
import { gerechneteStaerke, WERTUNG_OHNE, zielElo } from "../regeln/gegnerstaerke";
import { niederlagenserie, pflichtausgaenge, pflichtnachlass } from "../regeln/pflichtnachlass";
import { aufschlagImDurchlauf } from "../regeln/durchlauf";
import { eingewoehnungsabschlag } from "../regeln/varianteneingewoehnung";
import type { Aufgabenauftrag } from "../schnittstelle/aufgaben";
import type { Gegnerprofil, Gegnerrolle, Gegnerzustand } from "../schnittstelle/gegnerprofil";
import type { Kartenspiel, Kartensorte } from "../schnittstelle/karten";
import type { Kipppunkt, Partieauftrag, Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand, Partiekarten } from "../schnittstelle/spielstand";
import { profilDerLektion } from "./lektion";
import { auftragDesTagesraetsels, TAGESRAETSEL } from "../regeln/tagesraetsel";
import { tagDesGeraets } from "../regeln/tageskalender";

/** Ein Gegnerprofil aus den Spieldaten (die Formen stimmen, das Schema hat sie geprüft). */
function profilAus(daten: Gegnerdaten): Gegnerprofil {
  return daten as unknown as Gegnerprofil;
}

/** Überheblichkeit je verlorener Partie und ihre Grenze (Regelwerk R9). */
const UEBERHEBLICH_JE_NIEDERLAGE = 0.15;
const UEBERHEBLICH_MAX = 1.6;
/** Rollen, die nach Niederlagen des Lesers überheblich werden (R9). */
const UEBERHEBLICHE_ROLLEN: readonly Gegnerrolle[] = ["clubchef", "clubmitglied", "turnier"];

/**
 * Faktor „überheblich“ (R9): verlorene Partien gegen diesen Gegner seit dem letzten Sieg oder
 * Remis, aus dem Protokoll gezählt; ein verlorener Wiedereinstieg zählt nicht extra, Abbrüche
 * zählen nicht. Für Straße und Story immer 1.
 */
export function ueberheblichkeit(
  stand: Abenteuerstand,
  gegner: string,
  rolle: Gegnerrolle,
): number {
  if (!UEBERHEBLICHE_ROLLEN.includes(rolle)) return 1;
  let niederlagen = 0;
  for (const eintrag of [...stand.protokoll].reverse()) {
    if (eintrag.gegner !== gegner) continue;
    const ausgang = eintrag.ergebnis.ausgang;
    if (ausgang === "sieg" || ausgang === "remis") break;
    if (ausgang === "niederlage" && !eintrag.wiedereinstieg) niederlagen++;
  }
  return Math.min(UEBERHEBLICH_MAX, 1 + UEBERHEBLICH_JE_NIEDERLAGE * niederlagen);
}

/**
 * Der sichtbare Zustand eines Gegners vor der Partie (R8, R9): abgelenkt mit seinem Grund, sonst
 * überheblich, sonst null. Textschlüssel für die Kartenleiste der App.
 */
export function sichtbarerZustand(
  auftrag: Pick<Partieauftrag, "profil" | "zustand">,
): { gegner: string; grund: string } | null {
  if (auftrag.zustand.grund) return { gegner: auftrag.profil.name, grund: auftrag.zustand.grund };
  if (auftrag.zustand.ueberheblich > 1) {
    return { gegner: auftrag.profil.name, grund: "zustand.ueberheblich" };
  }
  return null;
}

/** So überheblich macht die Schmeichelei (wie zwei verlorene Partien, Regelwerk R9). */
export const SCHMEICHELEI_UEBERHEBLICH = 1.3;

/**
 * Schmeichelei vor der Partie (docs/spiel/11, S7): Der Gegner wird mindestens so überheblich wie
 * nach zwei Niederlagen des Lesers; die Stärke wird mit dem neuen Zustand neu gerechnet.
 * Beispiel: Skater Jo, nicht überheblich → ueberheblich 1,3, Häufigkeit der Fehler höher.
 */
export function mitSchmeichelei(auftrag: Partieauftrag, stand: Abenteuerstand): Partieauftrag {
  const zustand = {
    ...auftrag.zustand,
    ueberheblich: Math.max(auftrag.zustand.ueberheblich, SCHMEICHELEI_UEBERHEBLICH),
  };
  const staerke = gerechneteStaerke(
    auftrag.profil,
    zustand,
    { aktuell: stand.wertung, eingang: stand.eingangswertung },
    postGameAufschlag(stand),
  );
  return { ...auftrag, zustand, staerke };
}

/**
 * Aufschlag auf die Zielstärke ab dem zweiten Durchlauf (R10: +300 je Durchlauf, höchstens +600,
 * regeln/durchlauf.ts), sonst 0. Gilt für jede Begegnung
 * über `auftragFuer` (Straße, Club, Story, Turnier, Simultan, Wegsperren), nicht für die Bots der
 * App (Herausforderer spielen fest wie dort, regeln/herausforderer.ts).
 */
export function postGameAufschlag(stand: Abenteuerstand): number {
  return aufschlagImDurchlauf(stand);
}

/** Zustand eines Gegners aus dem Spielstand; ohne Eintrag normal. */
function zustandAus(stand: Abenteuerstand, gegner: string, rolle: Gegnerrolle): Gegnerzustand {
  const figur = stand.figuren.find((f) => f.kennung === gegner);
  return {
    haeufigkeitsfaktor: figur?.abgelenkt?.faktor ?? 1,
    grund: figur?.abgelenkt?.grund ?? null,
    analysiert: figur?.analysiert ?? false,
    ueberheblich: ueberheblichkeit(stand, gegner, rolle),
  };
}

/**
 * Startstellung einer Begegnung; Schach960 lost die Grundreihe aus (oder nimmt `startnummer`).
 * Regel: docs/spiel/10, V1 (Grundreihe gemischt, Läufer auf verschiedenen Farben). Andere
 * Varianten mit eigener Startstellung (Königsrennen, Drei-Schach mit Zähler, Räuberschach ohne
 * Rochade; spiel/varianten/) nehmen sie, wenn die Begegnung die Grundstellung nennt.
 */
export function startstellungDer(b: Begegnungsdaten): Begegnungsdaten["startstellung"] {
  if (b.variante === "schach960") {
    return { art: "fen", fen: startFen960(b.startnummer ?? zufallsnummer960()) };
  }
  const eigene = varianteVon(b.variante)?.startstellung;
  if (eigene && b.startstellung.art === "grundstellung") {
    return { art: "fen", fen: eigene(Math.random) };
  }
  return b.startstellung;
}

/** Nachlass in Elo nach vielen Niederlagen in einer Pflichtpartie (R9a), sonst 0. */
function nachlassFuer(
  begegnung: string,
  daten: Spieldaten,
  stand: Abenteuerstand,
  ziel: number,
): number {
  const geschafft = pflichtausgaenge(begegnung, daten.quests);
  if (!geschafft) return 0;
  const serie = niederlagenserie(begegnung, stand.protokoll, geschafft);
  return pflichtnachlass(serie, ziel, stand.wertung ?? stand.eingangswertung ?? WERTUNG_OHNE);
}

/** Baut den Partieauftrag einer Begegnung; null, wenn die Spieldaten sie nicht kennen. */
export function auftragFuer(
  begegnung: string,
  daten: Spieldaten,
  stand: Abenteuerstand,
): Partieauftrag | null {
  const b = daten.begegnungen.find((x) => x.kennung === begegnung);
  const gegner = b && daten.gegner.find((g) => g.kennung === b.gegner);
  if (!b || !gegner) return null;
  // Lektion (R2): Abweichungen vom Profil nur in dieser Begegnung, etwa die erste Partie.
  const profil = profilDerLektion(profilAus(gegner), b.lektion);
  const zustand = zustandAus(stand, gegner.kennung, profil.rolle);
  // Ein Bot der App spielt fest wie dort (regeln/herausforderer.ts), sonst Bezugswerte A und E
  // aus dem Spielstand (R2, R3); zweiter Durchlauf +300 (R10).
  const bot = profil.staerke.art === "bot" ? gegnerVon(profil.staerke.bot) : null;
  // Märchenvarianten: in den ersten Partien je Variante etwas schwächer (Eingewöhnung, 13.12.2026).
  const eingewoehnung = eingewoehnungsabschlag(
    b.variante,
    stand.protokoll,
    (k) => daten.begegnungen.find((x) => x.kennung === k)?.variante,
  );
  const wertung = { aktuell: stand.wertung, eingang: stand.eingangswertung };
  const aufschlag = postGameAufschlag(stand) + eingewoehnung;
  const nachlass = nachlassFuer(
    b.kennung,
    daten,
    stand,
    zielElo(profil.staerke, wertung) + aufschlag,
  );
  const staerke = bot
    ? staerkeDesHerausforderers(bot)
    : gerechneteStaerke(profil, zustand, wertung, aufschlag - nachlass);
  // Nach dem ersten Sieg gegen einen Straßengegner eine ganze Partie aus der Grundstellung
  // (regeln/freiestart.ts, Wunsch des Autors 25.11.2026).
  const frei = freieRevanche(b, profil.rolle, stand.dialogvariablen);
  const startstellung = frei ? { art: "grundstellung" as const } : startstellungDer(b);
  return {
    kennung: `${begegnung}#${Date.now().toString(36)}`,
    begegnung,
    profil,
    zustand,
    staerke,
    // „zufall“ gleicht die Farben aus (regeln/farbausgleich.ts, Befund des Autors 10.12.2026).
    farbe:
      b.farbe === "zufall"
        ? ausgleichsfarbe(stand.farbbilanz ?? 0, Math.random)
        : farbeAus(b.farbe, Math.random),
    format: frei ? { art: "partie" as const } : b.format,
    startstellung,
    deck: { karten: [] },
    kartenErlaubt: b.kartenErlaubt,
    // Varianten zählen nie für die App und die Abenteuerwertung (Bibel Akt 4, Technikliste 4).
    zaehltFuerApp: b.variante ? false : (b.zaehltFuerApp ?? startstellung.art === "grundstellung"),
    uhr: typeof b.zeit === "object" ? b.zeit : null,
    zeitwahl: b.zeit === "wahl",
    ...(typeof b.zeit === "object" && b.vorgabe ? { vorgabe: b.vorgabe } : {}),
    farbeFrei: b.farbe === "zufall",
    ...(b.freieKarten ? { freieKarten: b.freieKarten } : {}),
    ...(b.abgelenktAb ? { abgelenktAb: b.abgelenktAb } : {}),
    ...(b.variante ? { variante: b.variante } : {}),
    ...(b.lehrpartie ? { lehrpartie: true as const } : {}),
    ...(b.kandidaten ? { kandidaten: b.kandidaten } : {}),
    ...(b.kulisse ? { kulisse: b.kulisse } : {}),
    ...(b.buchbruch
      ? { buchbruch: { linie: b.buchbruch.linie, stufe: alsStufe(b.buchbruch.stufe) } }
      : {}),
    ...(b.vorspiel ? { vorspiel: b.vorspiel.linie } : {}),
  };
}

/** Eine Stufe aus den Daten (1 bis 10, vom Schema geprüft) als Stufennummer. */
function alsStufe(zahl: number): Stufennummer {
  return Math.min(Math.max(Math.round(zahl), 1), 10) as Stufennummer;
}

/** Wer in einer FEN am Zug ist (zweites Feld); fehlt es, Weiß. */
export function amZugIn(fen: string): "white" | "black" {
  return fen.split(" ")[1] === "b" ? "black" : "white";
}

/**
 * Darf nach dieser Niederlage ein Wiedereinstieg angeboten werden (Regelwerk R14, Punkte 1, 5,
 * 6)? Nur ganze Partien, nur einmal je Begegnung, nicht nach einem verlorenen Wiedereinstieg.
 */
export function wiedereinstiegMoeglich(
  ergebnis: Partieergebnis,
  begegnung: string,
  daten: Spieldaten,
  stand: Abenteuerstand,
): boolean {
  if (ergebnis.ausgang !== "niederlage") return false;
  const b = daten.begegnungen.find((x) => x.kennung === begegnung);
  // Eine Lehrpartie kann man einfach noch einmal beginnen.
  if (!b || b.format.art !== "partie" || b.lehrpartie) return false;
  if (stand.partiekarten?.wiedereinstieg) return false;
  return !stand.protokoll.some(
    (p) => p.wiedereinstieg && p.ergebnis.kennung.split("#")[0] === begegnung,
  );
}

/**
 * Karten des Wiedereinstiegs (Regelwerk R15, R24a): Bis zum Kipppunkt gespielte Karten bleiben
 * gespielt. Danach gespielte dauerhafte Karten sind wieder spielbar; danach gespielte
 * Verbrauchskarten bleiben verbraucht und fallen aus dem Deck, Kopie für Kopie (eine vom Refresh
 * erneuerte Kopie kostete nichts und kommt zurück). Die Erneuerung gilt weiter, wenn der Refresh
 * vor dem Kipppunkt lag; sonst entfällt sie, und ein danach gespielter Refresh ist verbraucht.
 * Beispiel: Deck [zweiteChance, zweiteChance], eine vor und eine nach dem Kipppunkt gespielt →
 * Deck [zweiteChance], gespielt [die erste]: keine Zweite Chance mehr.
 */
export function kartenFuerWiedereinstieg(
  vorherige: Partiekarten | null,
  gespielt: readonly Kartenspiel[],
  kipppunkt: Kipppunkt,
  sorten: readonly Kartensorte[],
): { deck: readonly string[]; gespielt: readonly Kartenspiel[]; erneuert: readonly string[] } {
  const sorte = (kennung: string) => sorten.find((s) => s.kennung === kennung);
  const bisKipppunkt = gespielt.filter((k) => k.halbzug <= kipppunkt.halbzug);
  const verbraucht = gespielt
    .filter((k) => k.halbzug > kipppunkt.halbzug && k.erneuert !== true && k.frei !== true)
    .filter((k) => sorte(k.kennung)?.art === "verbrauch")
    .map((k) => k.kennung);
  const alteErneuerung = vorherige?.erneuert ?? [];
  const eigene = ohneKopien(vorherige?.deck ?? [], alteErneuerung);
  const refreshDavor = bisKipppunkt.some((k) => sorte(k.kennung)?.wirkung.art === "erneuerung");
  const erneuert = refreshDavor ? alteErneuerung : [];
  return {
    deck: [...ohneKopien(eigene, verbraucht), ...erneuert],
    gespielt: bisKipppunkt,
    erneuert,
  };
}

/**
 * Die Liste ohne die genannten Einträge, je Nennung eine Kopie.
 * Beispiel: [a, a, b] ohne [a] → [a, b].
 */
export function ohneKopien(liste: readonly string[], weg: readonly string[]): string[] {
  const offen = [...weg];
  return liste.filter((k) => {
    const i = offen.indexOf(k);
    if (i < 0) return true;
    offen.splice(i, 1);
    return false;
  });
}

/**
 * Baut den Aufgabenauftrag zu einer Runde (Regelwerk R30, R31): Buchübungen und Themen aus
 * runden.json, Umfang aus dem Zeitbudget des Clubs, Schwierigkeit aus der Wertung und dem
 * Versuch. Null, wenn die Runde oder ihr Club fehlt. Das Tagesrätsel (TAGESRAETSEL) baut
 * regeln/tagesraetsel.ts für den heutigen Kalendertag des Geräts.
 */
export function auftragFuerRunde(
  runde: string,
  daten: Spieldaten,
  stand: Abenteuerstand,
): Aufgabenauftrag | null {
  // Tagesrätsel (regeln/tagesraetsel.ts): kein Eintrag in runden.json, eine Aufgabe des Tages.
  if (runde === TAGESRAETSEL) {
    const stufe = schwierigkeitAus(stand.wertung + postGameAufschlag(stand));
    return auftragDesTagesraetsels(tagDesGeraets(new Date()), stufe);
  }
  const r = daten.runden.find((x) => x.kennung === runde);
  const ort = r && daten.orte.find((o) => o.kennung === r.ort);
  if (!r || !ort) return null;
  // Wege haben keinen Club: nur Runden mit fester Zahl (R30a), Budget 0.
  const club = ort.club ?? null;
  if (!club && r.anzahl === undefined) return null;
  const versuch = (stand.runden.find((x) => x.kennung === runde)?.versuche ?? 0) + 1;
  // Zweiter Durchlauf (R10): Die Aufgaben rechnen mit A + 300 wie die Gegner (Erweiterung L).
  const aufschlag = postGameAufschlag(stand);
  const wertung = aufschlag > 0 ? stand.wertung + aufschlag : stand.wertung;
  const schwierigkeit = schwierigkeitDesVersuchs(schwierigkeitAus(wertung), versuch);
  const anzahl = motivanzahl(
    {
      buchuebungen: r.buchuebungen,
      themen: r.themen,
      anzahl: r.anzahl ?? null,
      hoechstens: r.hoechstens ?? null,
      minuten: club?.aufgaben.minuten ?? 0,
      buchuebungenDesClubs: club?.aufgaben.buchuebungen.length ?? 0,
      bloecke: daten.runden.filter((x) => x.ort === r.ort && x.reihe).length,
    },
    schwierigkeit,
  );
  const steller = ort.figuren.find((f) => f.kennung === r.steller);
  // Kein Figurname (Rätseltafel): Textschlüssel nach dem Muster figur.<name>.name.
  const stellername = steller?.name ?? `figur.${r.steller.split(".").pop() ?? r.steller}.name`;
  return {
    kennung: `${runde}#${Date.now().toString(36)}`,
    runde,
    steller: stellername,
    kapitel: club?.kapitel[0] ?? 0,
    buchuebungen: r.buchuebungen,
    themen: r.themen,
    anzahl,
    schwierigkeit,
    versuch,
    zaehltFuerApp: true,
    ...(r.figur ? { figur: r.figur } : {}),
    ...(r.erinnerung ? { erinnerung: r.erinnerung } : {}),
    ...(r.kulisse ? { kulisse: r.kulisse } : {}),
    ...(r.buchraetsel ? { buchraetsel: true } : {}),
    ...(r.aufgaben ? { aufgaben: r.aufgaben, anzahl: r.aufgaben.length } : {}),
    ...(r.einmal ? { einmal: true } : {}),
  };
}
