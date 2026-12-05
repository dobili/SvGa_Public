/**
 * Wiederholungskarte einer eigenen Eröffnungsabweichung im Repertoire-Trainer (Funktion B).
 *
 * Rolle im Gesamtbild: Die Stellung vor dem Zug, an dem der Leser in einer Partie das Buch
 * verließ (training/eigeneabweichungen.ts). Gesucht ist der Buchzug; jeder Buchzug der Stellung
 * ohne „?“ zählt (gleichwertige Buchzüge). Wie in der Variante des Repertoire-Trainers
 * (Repertoireaufgabe.tsx): Ein falscher Zug zeigt den Buchzug als goldenen Pfeil, der Leser zieht
 * ihn nach; „Zug zeigen“ hilft ebenso. Richtig ist die Karte nur ohne Fehler und Hilfe; die
 * Antwort geht an Runde und Karte (kartenantwort.ts). Danach nennt die Karte die Fundstelle und
 * den Zug aus der Partie.
 * Abhängigkeiten: training/eigeneabweichungen.ts, spiel/eroeffnungsabweichung.ts, Brettbereich,
 * useBrettbedienung, Rundenrahmen, kartenantwort.ts, i18n.
 */
import { useMemo, useState } from "react";
import type { Markierung } from "../../analyse/werkzeug";
import { sprache, t } from "../../i18n/sprache";
import { sanInSprache } from "../../schach/notation";
import { stellungAusFen, type Rolle } from "../../schach/stellung";
import { spieleZug, zugFelder } from "../../schach/weiterspielen";
import { ohneZeichen, zugMitNummer } from "../../spiel/eroeffnungsabweichung";
import { fenNach } from "../../spiel/zuege";
import {
  ABWEICHUNGSTRAINER,
  seiteDes,
  type Abweichungseintrag,
} from "../../training/eigeneabweichungen";
import { fundstelleText } from "../komponenten/auswertung/fundstelle";
import { Brettbereich } from "../komponenten/brettbedienung/Brettbereich";
import { useBrettbedienung } from "../komponenten/brettbedienung/useBrettbedienung";
import { antworteMitKarte } from "./kartenantwort";
import { Antwortmeldung } from "./Rundenrahmen";
import type { Runde } from "./useRunde";

const KEINE_WAHL = () => undefined;

/** Zug mit Nummer in der Sprache des Lesers („6. Le2“). */
function zugtext(fen: string, san: string): string {
  return zugMitNummer(fen, sanInSprache(san, sprache()));
}

/** Goldener Pfeil für den ersten Buchzug. */
function buchpfeil(eintrag: Abweichungseintrag): Markierung[] {
  const felder = zugFelder(eintrag.fen, eintrag.buchzuege[0] ?? "");
  return felder ? [{ typ: "pfeil", farbe: "gold", ...felder }] : [];
}

/**
 * Eine Karte: den Buchzug an der Stelle finden, an der die eigene Partie das Buch verließ.
 * Beispiel: Spanisch nach 5... Le7, in der Partie 6. Lc4 → gesucht 6. Te1; 6. Te1 → richtig,
 * „Buch: 6. Te1 (Spanische Partie, Kapitel 2, Abb. 2.5). In deiner Partie: 6. Lc4.“
 */
export function Abweichungskarte({
  kennung,
  eintrag,
  runde,
}: {
  kennung: string;
  eintrag: Abweichungseintrag;
  runde: Runde;
}) {
  const [gezogen, setzeGezogen] = useState<string | null>(null);
  const [fehler, setzeFehler] = useState(0);
  const [zeige, setzeZeige] = useState(false);
  const fen = gezogen ? (fenNach(eintrag.fen, gezogen) ?? eintrag.fen) : eintrag.fen;
  const fertig = runde.ergebnis !== null;
  const hilfe = () => {
    setzeFehler(fehler + 1);
    setzeZeige(true);
  };
  const spiele = (von: string, nach: string, umwandlung?: Rolle) => {
    if (fertig || gezogen) return "ungueltig" as const;
    const versuch = spieleZug(eintrag.fen, von, nach, umwandlung);
    if (versuch.art !== "gespielt") return versuch.art;
    if (!eintrag.buchzuege.some((b) => ohneZeichen(b) === ohneZeichen(versuch.san))) {
      hilfe();
      return "gespielt" as const;
    }
    setzeGezogen(versuch.san);
    antworteMitKarte(runde, ABWEICHUNGSTRAINER, kennung, fehler === 0);
    return "gespielt" as const;
  };
  const bedienung = useBrettbedienung({ fen, spiele }, fertig ? null : "ziehen", KEINE_WAHL);
  const stellung = useMemo(() => stellungAusFen(fen), [fen]);
  const letzter = gezogen ? zugFelder(eintrag.fen, gezogen) : null;
  return (
    <>
      <p className="trainer-auftrag">
        {t("eigeneabweichung.auftrag", {
          farbe: t(seiteDes(eintrag) === "white" ? "farbe.w" : "farbe.b"),
          eroeffnung: eintrag.eroeffnung ?? t("eigeneabweichung.ohneName"),
        })}
      </p>
      {stellung.ok && (
        <Brettbereich
          stellung={stellung.wert}
          markierungen={fertig || !zeige ? [] : buchpfeil(eintrag)}
          letzterZug={letzter}
          bedienung={bedienung}
          beschriftung={t("trainer.repertoire.name")}
          anfangsGedreht={seiteDes(eintrag) === "black"}
        />
      )}
      {!fertig && zeige && <p className="meldung schlecht">{t("repertoiretrainer.buchzug")}</p>}
      {!fertig && !zeige && (
        <button type="button" className="knopf-zweit" onClick={hilfe}>
          {t("repertoiretrainer.zeigen")}
        </button>
      )}
      {fertig && (
        <Antwortmeldung richtig={runde.ergebnis === true}>
          {t("eigeneabweichung.loesung", {
            buch: zugtext(eintrag.fen, gezogen ?? eintrag.buchzuege[0] ?? ""),
            quelle: fundstelleText(eintrag),
            gespielt: zugtext(eintrag.fen, eintrag.gespielt),
          })}
        </Antwortmeldung>
      )}
    </>
  );
}
