/**
 * Die Dienste der App für das Abenteuer (Vertrag Appdienste in schnittstelle/modul.ts).
 *
 * Rolle im Gesamtbild: Diese Datei ist die App-Seite der Modulgrenze (04_Architektur.md,
 * Abschnitt 1). Nur sie importiert Speicher, Navigation und Partielogik der App; das geladene
 * Modul bekommt das fertige Objekt über `verbinde` und kennt die App sonst nicht. Lebt in der
 * Hülle (AbenteuerAnsicht.tsx) als Hook, weil Navigation und Maia-Stand Hooks sind.
 * Abhängigkeiten: speicher/speicher.ts, speicher/partien.ts, spiel/partie.ts,
 * app/navigationsKontext.ts, einstellungen/maiastand.ts, paket/paketlader.ts, anbindung/maiapflicht.ts,
 * anbindung/partiestart.ts, anbindung/partieergebnis.ts, regeln/gegnerstaerke.ts, daten/laden.ts,
 * anbindung/speicherplaetze.ts (Platz einer Partie), anbindung/kipppunktbewerter.ts.
 */
import { useMemo } from "react";
import { ladeKapitel } from "../../daten/laden";
import { useNavigation } from "../../app/navigationsKontext";
import { findePartie, mitLaufender } from "../../speicher/partien";
import { aendere, speicherzustand, useSpeicher } from "../../speicher/speicher";
import { kannWeichen, stelleZurueck } from "../../speicher/zurueckstellen";
import { neuePartie, type Partie } from "../../spiel/partie";
import { varianteVon } from "../varianten/alle";
import { mitSatz } from "../regeln/satzgedaechtnis";
import { mitVorgabe } from "../regeln/zeitkarten";
import { variantenengine } from "../../spiel/varianten/variantenengine";
import { aktuelleWertung, kennzahlenquelle, verlaufDerZeitklasse } from "../../spiel/wertung";
import { useMaiaBereit } from "../../ui/komponenten/einstellungen/maiastand";
import { neueKennung } from "../../ui/komponenten/spielstart/spielwahl";
import { auswertungsEngine } from "../../engine/engineDienst";
import { ladePaket, paketzustand } from "../paket/paketlader";
import {
  ANSICHT_AUFGABEN,
  ANSICHT_BESPRECHUNG,
  ANSICHT_PARTIE,
  type Appdienste,
} from "../schnittstelle/modul";
import type { Paketzustand } from "../schnittstelle/paket";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { faelligeBuchraetselJetzt } from "./buchraetsel";
import { sucheKipppunkt } from "./kipppunkt";
import { kipppunktBewerter } from "./kipppunktbewerter";
import { mitMaiaPflicht } from "./maiapflicht";
import { partieeinstellungAus } from "./partiestart";
import { partieergebnisAus } from "./partieergebnis";
import { spiegleSpielvarianten } from "../../training/variantenfreigabe";
import { mitGeschriebenemStand, platzkennung } from "./speicherplaetze";
import { mitFremderEroeffnung, mitVorratsstellung } from "./vorratsstellung";
import { mitSpiegelung } from "./spiegelung";
import { bilanzNach } from "../regeln/farbausgleich";

/** Der letzte bekannte Paketzustand, damit `paket()` sofort antworten kann (Vertrag ist synchron). */
let bekannterPaketzustand: Paketzustand = { art: "fehlt" };

/** Fragt den Paketzustand neu ab und merkt ihn. */
export async function aktualisierePaketzustand(): Promise<Paketzustand> {
  bekannterPaketzustand = await mitMaiaPflicht(await paketzustand());
  return bekannterPaketzustand;
}

/** Der Spielstand aus den Nutzerdaten (null ohne Abenteuer oder solange der Speicher lädt). */
export function standJetzt(): Abenteuerstand | null {
  return speicherzustand().daten.abenteuer;
}

/**
 * Schreibt die Dialogvariablen in den Spielstand (Dialog mitten in einer Partie, T11); ohne
 * Spielstand nichts. Ausgabe: ob das Speichern gelang.
 */
export function schreibeDialogvariablen(
  variablen: Abenteuerstand["dialogvariablen"],
): Promise<boolean> {
  return aendere((d) =>
    d.abenteuer ? { ...d, abenteuer: { ...d.abenteuer, dialogvariablen: variablen } } : d,
  );
}

/** Merkt sich im Spielstand, dass Ambrose diesen Satz gesagt hat (regeln/satzgedaechtnis.ts). */
export function merkeSatz(schluessel: string): Promise<boolean> {
  return aendere((d) => (d.abenteuer ? { ...d, abenteuer: mitSatz(d.abenteuer, schluessel) } : d));
}

/** Der Spielstand reaktiv für die Oberfläche der Hülle. */
export function useAbenteuerstand(): Abenteuerstand | null {
  return useSpeicher((z) => z.daten.abenteuer);
}

/**
 * Löst eine Startstellung aus einer Abbildung des Buches in ihre FEN auf (Stellungsduelle der
 * Straßengegner, Regelwerk R13); andere Startstellungen bleiben. Null, wenn es die Abbildung in
 * den Buchdaten nicht gibt.
 * Beispiel: Skater Jo, Abbildung 1.21 → { art: "fen", fen: <FEN der Abbildung 1.21> }.
 */
async function mitAufgeloesterStellung(auftrag: Partieauftrag): Promise<Partieauftrag | null> {
  const stellung = auftrag.startstellung;
  if (stellung.art !== "abbildung") return auftrag;
  const kapitel = await ladeKapitel(Number(stellung.nummer.split(".")[0]));
  const abbildung = kapitel.abbildungen.find((a) => a.id === stellung.nummer);
  return abbildung ? { ...auftrag, startstellung: { art: "fen", fen: abbildung.fen } } : null;
}

/**
 * Legt die Partie zu einem Auftrag an: Einstellung bauen, Partie als laufende Partie ablegen,
 * Kennung im Spielstand merken (damit ein Neuladen mitten in der Partie zurückfindet).
 */
async function legePartieAn(auftrag: Partieauftrag, mitMaia: boolean): Promise<string | null> {
  // Regeln, die erst laden (Märchenfiguren über ffish), vor der ersten Prüfung der Stellung.
  await varianteVon(auftrag.variante)?.vorbereiten?.();
  const ausVorrat = await mitVorratsstellung(mitFremderEroeffnung(auftrag));
  const buchstellung = ausVorrat ? await mitAufgeloesterStellung(ausVorrat) : null;
  if (!buchstellung) return null;
  // Wiederholte Stellungsduelle jedes zweite Mal gespiegelt (anbindung/spiegelung.ts, 10.12.2026).
  const aufgeloest = await mitSpiegelung(buchstellung, standJetzt());
  const gedreht = aufgeloest.farbe !== buchstellung.farbe;
  // Der Name im Profil ist ein Textschlüssel; die Partie zeigt den Namen in der Sprache des Lesers.
  // Die Partie trägt ihren Speicherplatz (speicherplaetze.ts), damit Tagebuch und Rückweg die
  // Partien mehrerer Spielstände trennen.
  const grund = partieeinstellungAus(aufgeloest, mitMaia);
  const platz = standJetzt();
  const einstellung = {
    ...grund,
    botName: tSpiel(auftrag.profil.name),
    abenteuer:
      grund.abenteuer && platz
        ? { ...grund.abenteuer, spielstand: platzkennung(platz) }
        : grund.abenteuer,
  };
  const partie = mitVorgabe(
    neuePartie(einstellung, neueKennung(), new Date().toISOString()),
    auftrag.vorgabe,
  );
  if (!partie) return null;
  // Eine offene Partie der App wird zurückgestellt, nie überschrieben (zurueckstellen.ts). Ist
  // der Platz dafür belegt, beginnt die Begegnung nicht.
  if (!kannWeichen(speicherzustand().daten.spiel)) return null;
  await aendere((d) =>
    kannWeichen(d.spiel)
      ? {
          ...d,
          spiel: mitLaufender(stelleZurueck(d.spiel, Date.now()), partie),
          abenteuer: d.abenteuer
            ? {
                ...d.abenteuer,
                laufendePartie: auftrag.kennung,
                // Gespiegelt: Die Farbbilanz (regeln/farbausgleich.ts) zählte die andere Farbe.
                ...(gedreht
                  ? {
                      farbbilanz: bilanzNach(
                        bilanzNach(d.abenteuer.farbbilanz, aufgeloest.farbe),
                        aufgeloest.farbe,
                      ),
                    }
                  : {}),
              }
            : d.abenteuer,
        }
      : d,
  );
  return speicherzustand().daten.spiel.laufend?.id === partie.id ? partie.id : null;
}

/**
 * Die beendete Partie einer Begegnung, wo immer die App sie hält (laufend oder in der Liste).
 * Nur Partien des gespielten Speicherplatzes (oder ältere ohne Platzangabe): Dieselbe Begegnung
 * kann in einem anderen Spielstand schon gespielt sein (speicherplaetze.ts).
 */
function findeAbenteuerpartie(kennung: string) {
  const { spiel, abenteuer } = speicherzustand().daten;
  const passt = (p: Partie) =>
    p.einstellung.abenteuer?.kennung === kennung &&
    (p.einstellung.abenteuer.spielstand === undefined ||
      abenteuer === null ||
      p.einstellung.abenteuer.spielstand === platzkennung(abenteuer));
  const laufend = spiel.laufend;
  if (laufend && passt(laufend)) return laufend;
  return spiel.partien.find((e) => passt(e.partie))?.partie ?? null;
}

/** Baut die Dienste; stabil, solange Navigation und Maia-Stand gleich bleiben. */
export function useAppdienste(): Appdienste {
  const { navigiere, zurueck } = useNavigation();
  // Maia ist im Spiel Pflicht (maiapflicht.ts): spielt mit, sobald es geladen ist, ohne den
  // Schalter der App-Einstellungen.
  const mitMaia = useMaiaBereit();
  return useMemo<Appdienste>(
    () => ({
      // A steht auf dem Schnellschach-Maßstab (regeln/wertung.ts): nur die Kette dieser
      // Zeitklasse, damit eine Blitz- oder Klassikpartie der App A nicht springen lässt.
      wertung: () =>
        aktuelleWertung(verlaufDerZeitklasse(speicherzustand().daten.spiel.wertung, "rapid")),
      zugkennzahlen: (id) => {
        const { partien } = speicherzustand().daten.spiel;
        const eintrag = partien.find((e) => e.partie.id === id);
        // Aus der Liste gefallen: Die Züge sind weg, das Ergebnis zählt trotzdem.
        if (!eintrag) return null;
        return eintrag.werte.length === 0 ? undefined : kennzahlenquelle(partien)(id);
      },
      baueEinstellung: (auftrag) => partieeinstellungAus(auftrag, mitMaia),
      startePartie: async (auftrag) => {
        const id = await legePartieAn(auftrag, mitMaia);
        if (id) navigiere({ bildschirm: "zusatz", kennung: ANSICHT_PARTIE, wert: id });
      },
      liesErgebnis: async (kennung) => {
        const partie = findeAbenteuerpartie(kennung);
        const stand = standJetzt();
        const gespielt = stand?.partiekarten?.gespielt ?? [];
        return partie
          ? partieergebnisAus(partie, gespielt, stand?.held.name ?? "", new Date())
          : null;
      },
      zeigePartie: (kennung) => {
        const id = laufendePartieId(kennung);
        if (id) navigiere({ bildschirm: "zusatz", kennung: ANSICHT_PARTIE, wert: id });
        return id !== null;
      },
      zeigeBeendetePartie: (id) => {
        navigiere({ bildschirm: "zusatz", kennung: ANSICHT_PARTIE, wert: id });
      },
      zeigeBesprechung: (id) => {
        navigiere({ bildschirm: "zusatz", kennung: ANSICHT_BESPRECHUNG, wert: id });
      },
      sucheKipppunkt: async (kennung) => {
        const partie = findeAbenteuerpartie(kennung);
        if (!partie) return null;
        // Varianten mit Märchenfiguren und Taschen (Drache) bewertet Fairy-Stockfish, nicht die
        // gewöhnliche Engine, die an ihrer FEN abstürzte (kipppunktbewerter.ts).
        const variante = partie.einstellung.abenteuer?.variante;
        const bewerte = kipppunktBewerter(variante, auswertungsEngine, variantenengine);
        return sucheKipppunkt(partie, bewerte);
      },
      // Aufgabenrunden mit Rückweg kommen mit den Spielsystemen (Schritt 8, Baustein F7).
      // Aufgabenrunde (R30 bis R32): Auftrag in den Spielstand, dann die Zusatzansicht der App;
      // das Ergebnis legt die Ansicht am Ende in den Spielstand, die Oberwelt liest es zurück.
      starteAufgaben: async (auftrag) => {
        await aendere((d) => ({
          ...d,
          abenteuer: d.abenteuer
            ? { ...d.abenteuer, laufendeAufgaben: auftrag, aufgabenergebnis: null }
            : d.abenteuer,
        }));
        navigiere({ bildschirm: "zusatz", kennung: ANSICHT_AUFGABEN, wert: auftrag.kennung });
      },
      liesAufgabenergebnis: async (kennung) => {
        const ergebnis = standJetzt()?.aufgabenergebnis ?? null;
        return ergebnis?.kennung === kennung ? ergebnis : null;
      },
      // Buchrätsel (Auftrag F): fällige Taktikkarten, −1 in Chessfare allein (anbindung/buchraetsel.ts).
      faelligeBuchraetsel: faelligeBuchraetselJetzt,
      liesStand: standJetzt,
      // Nur in den gespielten Platz (speicherplaetze.ts, verspätetes Schreiben nach einem Wechsel);
      // gewonnene Varianten zugleich in den Spiegel der App (training/variantenfreigabe.ts).
      schreibeStand: async (stand) => {
        await aendere((d) => spiegleSpielvarianten(mitGeschriebenemStand(d, stand)));
      },
      loescheStand: async () => {
        await aendere((d) => ({ ...d, abenteuer: null }));
      },
      paket: () => bekannterPaketzustand,
      ladePaket: async (fortschritt) => {
        await ladePaket(fortschritt);
        await aktualisierePaketzustand();
      },
      zurueck,
    }),
    [navigiere, zurueck, mitMaia],
  );
}

/** Eine laufende Partie des Abenteuers in der App wiederfinden (für „Weiterspielen“). */
export function laufendePartieId(kennung: string): string | null {
  const partie = findeAbenteuerpartie(kennung);
  return partie && !partie.ende ? partie.id : null;
}

export { findePartie };
