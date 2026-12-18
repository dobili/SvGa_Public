/**
 * Bildschirm „Dein Weg durchs Buch“ (Gamifizierung P2, Lernpfad).
 *
 * Rolle im Gesamtbild: Macht den Fortschritt im Buch als Weg sichtbar (Ziel-Gradient): 13
 * Stationen für die Kapitel 0 bis 12, fünf Etappen nach den Teilen des Buches mit ihrem Orden als
 * Etappenziel, die eigene Figur an der aktuellen Station und darüber ein Satz, was bis zum Ende
 * des Kapitels und bis zum nächsten Orden fehlt. Erreichbar über „Als Weg anzeigen“ über der
 * Kapitelliste (Buch.tsx) und aus dem Profil; eingetragen als Zusatzansicht „lernpfad“
 * (app/zusatzansichten.ts). Kein eigenes Speicherfeld; nur der Merker „lernpfadStation“.
 * Entscheidung E3: eigener Bildschirm, die Kapitelliste bleibt. Gestaltung B1 (31.10.2026): der
 * Weg führt durch fünf Landschaften (komponenten/lernpfad/Landschaft.tsx). Weniger Text P5
 * (31.10.2026): oben ein Balken mit Resten und Ordenssilhouette (Lernpfadkopf.tsx); der Satz und
 * die Einleitung stehen im ⓘ. Seit dem 31.10.2026 stehen neben den Stationen die Nebenaufgaben
 * (komponenten/lernpfad/Nebenaufgaben.tsx): alle Orden, Abzeichen und Kapitelaufgaben, je beim
 * Kapitel, zu dem sie am besten passen; für den Weg braucht man nur die Übungen und die Lernziele
 * daraus, denn seit dem 6.11.2026 zählt eine Station auch die Warum-Fragen und die abgehakten
 * Lernziele der Gesamt-Checkliste (lernpfad.ts, STATIONSTEILE). Der Weg wartet deshalb, bis
 * nachschlagen.json geladen ist, damit keine Station kurz fertig aussieht.
 * Seit dem 18.12.2026 (Wunsch des Autors) zeigt die Karte, was seit dem letzten Öffnen frei
 * geworden ist, erst im alten Zustand, rückt es ins Bild und schaltet es dann sichtbar frei
 * (useFreischaltbuehne.ts); der Wächter in App.tsx öffnet sie dafür von selbst (Wert
 * „freischaltung“, dann führt „Weiter“ zurück). Den Stand rechnet useLernpfadstand.ts.
 * Abhängigkeiten: komponenten/lernpfad/ (useLernpfadstand, useFreischaltbuehne, freischaltung),
 * app/merker.ts, Navigation, i18n.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { liesMerker } from "../../app/merker";
import { useNavigation } from "../../app/navigationsKontext";
import { t, tZahl } from "../../i18n/sprache";
import {
  aktuelleStation,
  kapitelDerNummer,
  MERKER_STATION,
} from "../komponenten/lernpfad/lernpfad";
import { Lernpfadkopf } from "../komponenten/lernpfad/Lernpfadkopf";
import { zurueckhalten } from "../komponenten/lernpfad/freischaltung";
import {
  bewegungReduziert,
  useFreischaltbuehne,
  type Freischaltbuehne,
} from "../komponenten/lernpfad/useFreischaltbuehne";
import { useLernpfadstand, type Lernpfadstand } from "../komponenten/lernpfad/useLernpfadstand";
import { Weg } from "../komponenten/lernpfad/Weg";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import "../stil/lernpfad.css";
import "../stil/lernpfad-land.css";
import "../stil/freischaltung.css";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";

/** Wert der Ansicht, wenn der Wächter die Karte für eine Freischaltung geöffnet hat. */
export const WERT_FREISCHALTUNG = "freischaltung";

/**
 * Die Zeile über dem Weg, sobald etwas frei geworden ist; „Weiter“ führt zurück, wenn der
 * Wächter die Karte von selbst geöffnet hat (Freischaltwaechter.tsx).
 */
function Freischaltzeile({ anzahl, vonSelbst }: { anzahl: number; vonSelbst: boolean }) {
  const { zurueck } = useNavigation();
  return (
    <div className="freischaltzeile" role="status" data-testid="lernpfad-freischaltung">
      <span>{tZahl("lernpfad.freischaltung", anzahl, { n: anzahl })}</span>
      {vonSelbst && (
        <button type="button" className="knopf-haupt" onClick={zurueck}>
          {t("lernpfad.freischaltungWeiter")}
        </button>
      )}
    </div>
  );
}

/** Der Weg mit Satz; die aktuelle Station (oder das Neue) rückt beim Öffnen in die Mitte. */
function Pfad({
  stand,
  buehne,
  vonSelbst,
}: {
  stand: Lernpfadstand;
  buehne: Freischaltbuehne;
  vonSelbst: boolean;
}) {
  const rahmen = useRef<HTMLDivElement>(null);
  // Die Station vom letzten Öffnen; die Figur merkt sich danach die neue (Wegfigur.tsx).
  const [vorher] = useState(() => kapitelDerNummer(liesMerker(MERKER_STATION)));
  const gezeigt = useMemo(
    () => zurueckhalten(stand.etappen, stand.nebenaufgaben ?? new Map(), buehne.zurueck),
    [stand, buehne.zurueck],
  );
  const liste = gezeigt.etappen.flatMap((e) => e.stationen);
  const aktuell = aktuelleStation(liste, kapitelDerNummer(liesMerker("zuletzt")));
  const station = liste[aktuell];
  const mitNeuem = buehne.neu.length > 0;
  useEffect(() => {
    // Mit Neuem rückt die Bühne das Neue ins Bild (useFreischaltbuehne.ts).
    if (mitNeuem) return;
    const ziel = rahmen.current?.querySelector(".lernpfad-station.aktuell");
    ziel?.scrollIntoView?.({ block: "center", behavior: bewegungReduziert() ? "auto" : "smooth" });
  }, [mitNeuem]);
  const titel = (kapitel: number) =>
    stand.index.kapitel.find((k) => k.kapitel === kapitel)?.titel ?? "";
  return (
    <div ref={rahmen}>
      <Lernpfadkopf liste={liste} aktuell={aktuell} etappen={gezeigt.etappen} />
      {mitNeuem && buehne.zurueck.size === 0 && (
        <Freischaltzeile anzahl={buehne.neu.length} vonSelbst={vonSelbst} />
      )}
      <Weg
        etappen={gezeigt.etappen}
        titel={titel}
        aktuell={station?.kapitel ?? 0}
        vorher={vorher}
        nebenaufgaben={stand.nebenaufgaben ? gezeigt.nebenaufgaben : null}
      />
    </div>
  );
}

/** Wartet mit dem Weg, bis die Bühne weiß, was neu ist (sonst stünde Neues kurz fertig da). */
function Buehnenpfad({ stand, vonSelbst }: { stand: Lernpfadstand; vonSelbst: boolean }) {
  const rahmen = useRef<HTMLDivElement>(null);
  const buehne = useFreischaltbuehne(stand.etappen, stand.nebenaufgaben, rahmen);
  return (
    <div ref={rahmen}>
      {buehne ? (
        <Pfad stand={stand} buehne={buehne} vonSelbst={vonSelbst} />
      ) : (
        <p className="lade">…</p>
      )}
    </div>
  );
}

/** Der Bildschirm (Zusatzansicht „lernpfad“; Wert „freischaltung“, wenn der Wächter ihn öffnet). */
export function Lernpfad({ wert = null }: { wert?: string | null }) {
  const ladung = useLernpfadstand();
  return (
    <div className="bildschirm bildschirm-lernpfad">
      <Kopfzeile titel={t("lernpfad.titel")} zurueckText={t("lernpfad.zurueck")} />
      {ladung.art === "laedt" && <p className="lade">…</p>}
      {ladung.art === "fehler" && <Ladefehler meldung={ladung.meldung} />}
      {ladung.art === "fertig" && (
        <Buehnenpfad stand={ladung.stand} vonSelbst={wert === WERT_FREISCHALTUNG} />
      )}
    </div>
  );
}
