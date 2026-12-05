/**
 * Die beendeten Partien mit Filter und Sortierung (Profil, „Deine Partien“). Die laufende Partie
 * zeigt seit „Spielen neu“ (J3) spielstart/LaufendeKarte.tsx.
 *
 * Rolle im Gesamtbild: Die laufende Partie übersteht das Schließen der App (Speicher Format 2);
 * hier geht es mit einem Tipp weiter. Beendete Partien öffnen den Partie-Bildschirm mit Ergebnis,
 * Auswertung und PGN (Pflichtenheft 5.3).
 * Wünsche des Autors: je Partie Porträt des Gegners, gespielte Farbe, Zeitart (Zeichen
 * und Name, damit es nicht nur am Zeichen hängt) und die Zahlen beider Seiten; jede Zeile baut
 * Partiezeile.tsx. Filter und Sortierung, mehrere Filter zugleich (Partienfilterleiste.tsx),
 * „Weitere Partien zeigen“, „Partie einlesen (PGN)“ (PgnImport.tsx) und „Von Lichess oder
 * Chess.com holen“ (PartienAbruf.tsx, Funktion E), auch wenn noch keine Partie gespielt ist. Ungewertete Partien löscht man im Löschmodus (PartieLoeschen.tsx):
 * Papierkorb neben Filter und Sortieren, Partien antippen, „Ausgewählte löschen“.
 * Die Karte „Deine Spielstärke“ (LetzteSpielstaerke.tsx) steht unter Spielen.
 * Abhängigkeiten: Partiezeile, PartieLoeschen, spiel/partie.ts, spiel/wertung.ts, speicher/partien.ts,
 * i18n.
 */
import { Play } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigation } from "../../../app/navigationsKontext";
import { t } from "../../../i18n/sprache";
import { staerkeDerPartie } from "../../../spiel/wertung";
import {
  OHNE_FILTER,
  passtZumFilter,
  sortiere,
  type Partienfilter,
  type Sortierung,
  type Sortierwerte,
} from "../../../spiel/partienfilter";
import { gegnerstaerke } from "../../../engine/botstaerke";
import type { Partieeintrag } from "../../../speicher/partien";
import { Partienfilterleiste } from "./Partienfilterleiste";
import { Loeschleiste, LoeschmodusKnopf } from "./PartieLoeschen";
import { Partiezeile } from "./Partiezeile";
import { PartienAbruf } from "./PartienAbruf";
import { PgnImport } from "./PgnImport";
import { Titelsymbol } from "../bausteine/Titelsymbol";
import { MitInfoblase } from "../bausteine/Infoblase";
import { Leerzustand } from "../bausteine/Leerzustand";

/** So viele beendete Partien zeigt die Liste zuerst, je Tipp auf „Weitere“ so viele mehr. */
const SICHTBAR = 10;
/** Ab so vielen Partien erscheint der Filter; bei wenigen wäre er nur Ballast. */
const FILTER_AB = 4;

/** Zahlen zum Sortieren: Beginn, eigene Spielstärke in der Partie, Stärke des Gegners. */
function sortierwerte(eintrag: Partieeintrag): Sortierwerte {
  const e = eintrag.partie.einstellung;
  const mensch = e.gegner === "mensch";
  const eigene = mensch ? null : staerkeDerPartie(eintrag)?.[e.eigeneFarbe].spielstaerke;
  return {
    begonnen: eintrag.partie.begonnen,
    staerke: eigene ?? null,
    // Die feste Gegnerwertung der Partie (Zeitklasse, Gruppe, eigene Stufe wie in der Wertung).
    gegner: mensch ? null : gegnerstaerke(e),
  };
}

/**
 * Überschrift „Deine Partien“; `leer`: mit ⓘ, das den früheren Satz zur leeren Liste trägt
 * (Weniger Text P1, 31.10.2026).
 */
function Partienkopf({ leer = false }: { leer?: boolean }) {
  const titel = (
    <h2 className="karte-titel">
      <Titelsymbol art="partien" />
      {t("spielen.partien")}
    </h2>
  );
  if (!leer) return titel;
  return (
    <MitInfoblase
      zeile={titel}
      thema={t("spielen.partien")}
      erklaerung={<p>{t("spielen.partienLeer")}</p>}
    />
  );
}

/** Leere Liste mit „Erste Partie“; „Partie einlesen (PGN)“ steht darunter wie bisher. */
function LeerePartien() {
  const { wechsleBereich } = useNavigation();
  return (
    <Leerzustand
      bild="liste"
      zeile={t("wenigertext.seiten.partien.leer")}
      testid="partien-leer"
      knopf={{
        text: t("wenigertext.seiten.knopf.erstePartie"),
        symbol: Play,
        beiTipp: () => wechsleBereich("spielen"),
      }}
    />
  );
}

/**
 * Die Liste der beendeten Partien im Bereich Spielen, mit Filter und Sortierung; ein Tipp öffnet
 * Ergebnis und Auswertung.
 */
export function Partienliste({ partien }: { partien: readonly Partieeintrag[] }) {
  const [filter, setzeFilter] = useState<Partienfilter>(OHNE_FILTER);
  const [anzahl, setzeAnzahl] = useState(SICHTBAR);
  const [sortierung, setzeSortierung] = useState<Sortierung>("datum");
  const [aufsteigend, setzeAufsteigend] = useState(false);
  // Löschmodus (seit 0.2.142): null aus, sonst die gewählten Partien.
  const [gewaehlt, setzeGewaehlt] = useState<ReadonlySet<string> | null>(null);
  // Die Spielstärke je Partie kostet Rechenzeit; einmal je Liste.
  const werte = useMemo(() => new Map(partien.map((e) => [e, sortierwerte(e)])), [partien]);
  if (partien.length === 0)
    return (
      <section className="karte partienliste" data-tour="spielen-partien">
        <Partienkopf leer />
        <LeerePartien />
        <PgnImport key="pgnimport" />
        <PartienAbruf key="partienabruf" />
      </section>
    );
  // Ohne sichtbaren Filter (weniger als FILTER_AB Partien) gilt auch keiner, etwa nach dem Löschen.
  const mitFilter = partien.length >= FILTER_AB;
  const aktiv = mitFilter ? filter : OHNE_FILTER;
  const passend = sortiere(
    partien.filter((e) => passtZumFilter(e.partie, aktiv)),
    mitFilter ? sortierung : "datum",
    (e) => werte.get(e) ?? sortierwerte(e),
    mitFilter && aufsteigend,
  );
  const rest = passend.length - anzahl;
  const loeschbar = partien.filter((e) => !e.partie.einstellung.gewertet).map((e) => e.partie.id);
  const loeschknopf = loeschbar.length > 0 && (
    <LoeschmodusKnopf
      an={gewaehlt !== null}
      beiTipp={() => setzeGewaehlt(gewaehlt ? null : new Set())}
    />
  );
  const umschalte = (id: string) => {
    if (!gewaehlt) return;
    const neu = new Set(gewaehlt);
    if (!neu.delete(id)) neu.add(id);
    setzeGewaehlt(neu);
  };
  return (
    <>
      <section className="karte partienliste" data-tour="spielen-partien">
        <Partienkopf />
        {/* Gleiche Schlüssel wie in der leeren Liste: Nach der ersten übernommenen Partie bleiben
            beide Aufklapper offen, samt geholter Liste (Funktion E, 5.12.2026). */}
        <PgnImport key="pgnimport" />
        <PartienAbruf key="partienabruf" />
        {mitFilter && (
          <Partienfilterleiste
            filter={filter}
            setzeFilter={setzeFilter}
            sortierung={sortierung}
            aufsteigend={aufsteigend}
            setzeSortierung={(s, auf) => {
              setzeSortierung(s);
              setzeAufsteigend(auf);
            }}
            zusatz={loeschknopf}
          />
        )}
        {!mitFilter && loeschknopf && <div className="filterknoepfe">{loeschknopf}</div>}
        {gewaehlt && (
          <Loeschleiste
            gewaehlt={gewaehlt}
            waehlbar={loeschbar}
            setzeGewaehlt={setzeGewaehlt}
            beiFertig={() => setzeGewaehlt(null)}
          />
        )}
        {passend.length === 0 && <p className="hinweis">{t("spielen.filter.leer")}</p>}
        <ul className="begriffsliste">
          {passend.slice(0, anzahl).map((eintrag) => (
            <Partiezeile
              key={eintrag.partie.id}
              eintrag={eintrag}
              loeschmodus={gewaehlt !== null}
              gewaehlt={gewaehlt?.has(eintrag.partie.id) ?? false}
              beiWahl={() => umschalte(eintrag.partie.id)}
            />
          ))}
        </ul>
        {rest > 0 && (
          <button
            type="button"
            className="knopf-zweit"
            onClick={() => setzeAnzahl(anzahl + SICHTBAR)}
          >
            {t("spielen.partienMehr", { anzahl: rest })}
          </button>
        )}
      </section>
    </>
  );
}
