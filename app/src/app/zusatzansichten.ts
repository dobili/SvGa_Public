/**
 * Bildschirme der Pakete (Gamifizierung G5) und später neuer Werkzeuge oder Trainer, ohne den
 * Router zu ändern: eine allgemeine Ansicht „zusatz“ mit Kennung und Liste zum Eintragen.
 *
 * Rolle im Gesamtbild: Die Vorrecherche sah feste Platzhalter für „lernpfad“, „themen“,
 * „rekorde“, „rueckblick“ und „fundstuecke“ vor. Auf Wunsch des Autors (31.10.2026, „später noch
 * ergänzen können“) gibt es stattdessen eine Liste: Jedes Paket trägt seinen Bildschirm mit einer
 * Zeile ein und öffnet ihn mit navigiere({ bildschirm: "zusatz", kennung: "rekorde" }); ein
 * optionaler Wert (etwa der Monat „2026-10“ des Rückblicks) reist mit. App.tsx und stapel.ts
 * bleiben unverändert; der gesicherte Stapel kennt „zusatz“ (stapelMerker.ts).
 * Abhängigkeiten: die eingetragenen Bildschirme (ui/komponenten/teilen/Herausforderung.tsx).
 */
import type { ComponentType } from "react";
import { Abbildungssuche } from "../ui/bildschirme/Abbildungssuche";
import { ErsteSchritte } from "../ui/bildschirme/ErsteSchritte";
import { Lernpfad } from "../ui/bildschirme/Lernpfad";
import { Herausforderung } from "../ui/komponenten/teilen/Herausforderung";
import { Stellungsherausforderung } from "../ui/komponenten/teilen/Stellungsherausforderung";
import { ANSICHT_STELLUNG } from "../ui/komponenten/teilen/stellungssprung";
import { ALBUM } from "../ui/komponenten/fundstuecke/album";
import { Fundstueckalbum } from "../ui/komponenten/fundstuecke/Fundstueckalbum";
import { BOTALBUM } from "../ui/komponenten/botalbum/botalbum";
import { Botalbum } from "../ui/komponenten/botalbum/Botalbum";
import { PROFILANSICHTEN } from "../ui/komponenten/profilseiten/profilansichten";
import { NaechsterSchrittAnsicht } from "../ui/komponenten/start/NaechsterSchrittAnsicht";
import { Rueckblick } from "../ui/bildschirme/Rueckblick";
import { EINSTELLUNGSANSICHTEN } from "../ui/komponenten/einstellungen/einstellungsansichten";
import {
  ANSICHT_FALLENCHECKS,
  ANSICHT_STECKBRIEF,
  FallencheckAnsicht,
  SteckbriefAnsicht,
} from "../ui/bildschirme/Steckbriefe";
import { Variante } from "../ui/bildschirme/Variante";
import { ANSICHT_ZIELPARTIE, Zielpartie } from "../ui/bildschirme/Zielpartie";
import { Varianten } from "../ui/bildschirme/Varianten";
import { Kapiteltest } from "../ui/bildschirme/Kapiteltest";
import { ANSICHT_KAPITELTEST } from "../ui/komponenten/kapiteltest/kapiteltestansicht";
import { VariantenAbfrage } from "../ui/bildschirme/VariantenAbfrage";
import { ANSICHT_VARIANTENKARTE, Variantenkarte } from "../ui/bildschirme/Variantenkarte";
import { ERSTESCHRITTE } from "../training/ersteschritte/kursvorschlag";
import { nachgeladen } from "./nachladen";
import { ladeTeil } from "./teilladen";
import { ANSICHT_DRUCK } from "../druck/druckwahl";
import {
  ANSICHT_ABENTEUER,
  ANSICHT_AUFGABEN,
  ANSICHT_BESPRECHUNG,
  ANSICHT_PARTIE,
} from "../abenteuer/schnittstelle/modul";

// Druckansicht (Funktion C, 5.12.2026) nachgeladen: Sie braucht nur, wer ein Arbeitsblatt druckt.
const Druckansicht = nachgeladen(
  () => import("../ui/bildschirme/Druckansicht").then((m) => m.Druckansicht),
  true,
);

// Bildschirme des Schach-Abenteuers nur nachgeladen: kein Spielcode im Startpfad der Buch-Fassung
// (app/nachladen.tsx, bau/startpfad.ts, Auftrag 4.12.2026).
const AbenteuerAnsicht = nachgeladen(
  () => import("../abenteuer/anbindung/AbenteuerAnsicht").then((m) => m.AbenteuerAnsicht),
  true,
);
/** Partie, Runde und Besprechung laden Sprache und Rivalin selbst: Nach dem Neuladen fehlt die Welt. */
async function spielbereit<P extends object>(
  bildschirm: Promise<ComponentType<P>>,
): Promise<ComponentType<P>> {
  const { mitSpieltexten } = await ladeTeil(() => import("../abenteuer/anbindung/Spielbereit"));
  return mitSpieltexten(await bildschirm);
}
const AufgabenAnsicht = nachgeladen(
  () =>
    spielbereit(
      ladeTeil(() =>
        import("../abenteuer/anbindung/AufgabenAnsicht").then((m) => m.AufgabenAnsicht),
      ),
    ),
  true,
);
const PartieHuelle = nachgeladen(
  () =>
    spielbereit(
      ladeTeil(() => import("../abenteuer/anbindung/PartieHuelle").then((m) => m.PartieHuelle)),
    ),
  true,
);
const Besprechung = nachgeladen(
  () =>
    spielbereit(
      ladeTeil(() => import("../abenteuer/anbindung/Besprechung").then((m) => m.Besprechung)),
    ),
  true,
);

/** Ein Bildschirm eines Pakets. */
export interface Zusatzansicht {
  /** Kennung in der Ansicht, etwa „lernpfad“, „themen“, „rekorde“, „rueckblick“, „fundstuecke“. */
  readonly kennung: string;
  readonly Bildschirm: ComponentType<{ readonly wert: string | null }>;
  /**
   * Vollbild (Entscheidung D1 des Autors, 07.11.2026, Schach-Abenteuer): Die App zeigt keine
   * untere Leiste; der Bildschirm bringt seinen eigenen Rückweg mit (Spielmenü).
   */
  readonly vollbild?: boolean;
}

/** Alle Bildschirme der Pakete; je Paket eine Zeile (Konfliktkarte, gamifizierung.md). */
export const ZUSATZANSICHTEN: readonly Zusatzansicht[] = [
  // P2 Lernpfad durchs Buch (ui/bildschirme/Lernpfad.tsx)
  { kennung: "lernpfad", Bildschirm: Lernpfad },
  // Kurs am Brett für alle, die Schach gerade erst lernen (22.12.2026), Wert: Lektion.
  { kennung: ERSTESCHRITTE, Bildschirm: ErsteSchritte },
  // P9: geteilte Aufgabe aus einem Link (ui/komponenten/teilen/Herausforderung.tsx).
  { kennung: "herausforderung", Bildschirm: Herausforderung },
  // Geschickte Stellung aus einem Link (25.12.2026), Wert: FEN.
  { kennung: ANSICHT_STELLUNG, Bildschirm: Stellungsherausforderung },
  { kennung: ALBUM, Bildschirm: Fundstueckalbum },
  // Sammelalbum der Bots (6.12.2026), geöffnet aus dem Profil.
  { kennung: BOTALBUM, Bildschirm: Botalbum },
  // Unterseiten des Profils (Umbau 22.12.2026): Wertung, Erfolge, Rekorde, Weg, Aussehen, Partien.
  ...PROFILANSICHTEN,
  // Suche in den Bildunterschriften, geöffnet aus dem Nachschlagen (22.12.2026).
  { kennung: "abbildungssuche", Bildschirm: Abbildungssuche },
  { kennung: "naechster", Bildschirm: NaechsterSchrittAnsicht },
  // P12 Monatsrückblick, Wert ist der Monat „2026-10“ (ui/bildschirme/Rueckblick.tsx).
  { kennung: "rueckblick", Bildschirm: Rueckblick },
  // Unterseiten der Einstellungen (Entwurf K2, 31.10.2026): Bots und Wertung, Daten, Über die App.
  ...EINSTELLUNGSANSICHTEN,
  // Steckbriefe nach Entwurf H2 (31.10.2026): ein Steckbrief (Wert: Name), die Fallenchecks.
  { kennung: ANSICHT_STECKBRIEF, Bildschirm: SteckbriefAnsicht },
  { kennung: ANSICHT_FALLENCHECKS, Bildschirm: FallencheckAnsicht },
  // Variationsbrowser Stufe 1 (1.11.2026): Liste (Wert: Filter) und eine Variante (Wert: Kennung
  // oder Quelle eines Entwurfs, ui/komponenten/varianten/variantenwert.ts).
  { kennung: "varianten", Bildschirm: Varianten },
  { kennung: "variante", Bildschirm: Variante },
  // Stufe 4: eine Variante oder die Varianten eines Eintrags abfragen (Wert: variantenwert.ts).
  { kennung: "variante-abfrage", Bildschirm: VariantenAbfrage },
  // Stufe 2: der ganze Baum als verschiebbare Karte (Wert: Kennung der Variante).
  { kennung: ANSICHT_VARIANTENKARTE, Bildschirm: Variantenkarte },
  // Q5-1c: eine Abbildung mit Ziel gegen die Engine ausspielen (Wert: Nummer der Abbildung).
  { kennung: ANSICHT_ZIELPARTIE, Bildschirm: Zielpartie },
  // Kapiteltest am Ende jedes Kapitels (Wunsch des Autors, 6.12.2026), Wert: Kapitelnummer.
  { kennung: ANSICHT_KAPITELTEST, Bildschirm: Kapiteltest },
  // Druckansicht: Arbeitsblatt mit Lösungsseite (Wert: „abbildungen:5“, „taktik:spiess“, druckwahl.ts).
  { kennung: ANSICHT_DRUCK, Bildschirm: Druckansicht },
  // Schach-Abenteuer (docs/spiel/, Schritt 5): die Hülle lädt das Spiel erst auf Wunsch.
  { kennung: ANSICHT_ABENTEUER, Bildschirm: AbenteuerAnsicht, vollbild: true },
  // Aufgabenrunde des Abenteuers im Trainer der App (Regelwerk R30 bis R32), Wert: Auftragskennung.
  { kennung: ANSICHT_AUFGABEN, Bildschirm: AufgabenAnsicht, vollbild: true },
  // Partie des Abenteuers in der Spielhülle (docs/spiel/18_Spielhuelle.md), Wert: Id der Partie.
  { kennung: ANSICHT_PARTIE, Bildschirm: PartieHuelle, vollbild: true },
  // Partiebesprechung mit Ambrose (docs/spiel/auftraege/partiebesprechung_25-11.md), Wert: Id.
  { kennung: ANSICHT_BESPRECHUNG, Bildschirm: Besprechung, vollbild: true },
];

/** Der eingetragene Bildschirm zu einer Kennung; undefined, wenn es ihn (noch) nicht gibt. */
export function zusatzansicht(
  kennung: string,
  liste: readonly Zusatzansicht[] = ZUSATZANSICHTEN,
): Zusatzansicht | undefined {
  return liste.find((a) => a.kennung === kennung);
}
