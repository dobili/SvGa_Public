/**
 * Die Deckwahl vor einer Partie: bis zu DECKGROESSE Karten aus dem Besitz (Regelwerk R24) und,
 * wo die Begegnung es erlaubt, die Bedenkzeit (Schritt 13: ohne Uhr, Schnellschach, Blitz).
 *
 * Rolle im Gesamtbild: React-Overlay über der Welt, aufgerufen von der Oberwelt, wenn eine
 * Begegnung Karten erlaubt und der Leser welche besitzt. „Ohne Karten spielen“ ist immer möglich
 * (Gold braucht keine). Welche Karte ins Deck darf, entscheidet regeln/karten.ts. Die Bedenkzeit
 * kostet keine Nadel (docs/spiel/08, Z2): Mit Uhr gerät der Gegner in Zeitnot und spielt schwächer.
 * Die Karten liegen als Fächer wie in der Partie (anbindung/Kartenfaecher.tsx, Spielkarte.tsx,
 * docs/spiel/29, Abschnitt Kartenfächer); Antippen nimmt eine Karte ins Deck oder heraus.
 * Kartenlehre (Wunsch des Autors, 6.12.2026): Gedrückt halten zeigt Ambroses Erklärung der Karte
 * (anbindung/Kartenlehre.tsx). Karten „vor der Partie“ (Vorgaben, Farbwahl, Schmeichelei) wirken,
 * sobald sie im Deck liegen; beim allerersten Mal erklärt Ambrose sie deshalb hier, bevor sie
 * hineinkommen (regeln/kartenlehre.ts). Die übrigen erklärt er beim ersten Ausspielen in der Partie.
 * Abhängigkeiten: regeln/karten.ts, regeln/zeitkarten.ts, schnittstelle/karten.ts, texte/texte.ts, app/blattstapel.ts.
 */
import { useEffect, useRef, useState } from "react";
import { useKurzsperre } from "../anbindung/useKurzsperre";
import { useZurueckSchliesst } from "../../app/blattstapel";
import type { Kartendaten } from "../daten/laden";
import { anzahlIn, deckErlaubt } from "../regeln/karten";
import { ZEITKLASSEN, type Zeitklasse } from "../regeln/zeitkarten";
import { DECKGROESSE, type Kartenbesitz, type Kartensorte } from "../schnittstelle/karten";
import { tSpiel } from "../texte/texte";
import { mitFugen } from "../texte/wortfugen";
import { deckhinweis } from "./deckhinweis";
import type { Deckwahlsteckbrief } from "./steckbrieftext";
import { istAmbrosesKarte } from "../regeln/abwesenheit";
import { Kartenfaecher } from "../anbindung/Kartenfaecher";
import { Spielkarte } from "../anbindung/Spielkarte";
import { Kartenlehre } from "../anbindung/Kartenlehre";
import { lehreVorWirkung, mitErklaerterKarte, mitLanghinweis } from "../regeln/kartenlehre";
import { aendere } from "../../speicher/speicher";

/** Name und Zustand der Karte für den Vorleser: „Fingerzeig, im Deck“. */
function deckbeschriftung(sorte: Kartensorte, gewaehlt: boolean, fehlt: boolean): string {
  const zustand = fehlt ? "gesperrt" : gewaehlt ? "imDeck" : "nichtImDeck";
  return `${tSpiel(sorte.name)}, ${tSpiel(`faecher.deck.${zustand}`)}`;
}

/** Die Zeitklassen in der Reihenfolge der Knöpfe. */
const KLASSEN: readonly Zeitklasse[] = ["ohne", "schnell", "blitz"];

export function Deckwahl({
  besitz,
  sorten,
  mitKarten,
  groesse = DECKGROESSE,
  clubkampfBekannt = true,
  sprueche = false,
  zeitwahl,
  farbeFrei = false,
  vorgabeErlaubt = true,
  mentorGesperrt = false,
  ambroseNichtDa = false,
  schutzengelGesperrt = false,
  freieKarten = [],
  steckbrief = { titel: "", zeilen: [] },
  erklaerteKarten,
  beiWahl,
  beiAbbruch,
}: {
  readonly besitz: readonly Kartenbesitz[];
  readonly sorten: readonly Kartendaten[];
  /** Erlaubt die Begegnung Karten (Story-Sperre, R24)? */
  readonly mitKarten: boolean;
  /** Deckgröße: 5 (R24, seit 6.12.2026 ohne Kartentasche). */
  readonly groesse?: number;
  /** Kennt der Leser den Clubkampf (regeln/kartenregel.ts)? Sonst fehlt der Satz zu Gold. */
  readonly clubkampfBekannt?: boolean;
  /** Sind Sprüche erlaubt (nur gegen Straßengegner)? Sonst stehen sie nicht zur Wahl. */
  readonly sprueche?: boolean;
  /** Darf der Leser die Bedenkzeit wählen? */
  readonly zeitwahl: boolean;
  /** Wird die Farbe ausgelost? Nur dann gibt es die Karte Farbwahl in der Auswahl. */
  readonly farbeFrei?: boolean;
  /** Beginnt eine ganze Partie in der Grundstellung? Sonst liegen Vorgaben grau mit Grund da (R24). */
  readonly vorgabeErlaubt?: boolean;
  /** Regel R29: Mentor-Zug zwischen Tiefpunkt und Versöhnung gesperrt. */
  readonly mentorGesperrt?: boolean;
  /** Ambrose ist nicht da (Tiefpunkt, nach dem Abschied): seine Karten grau mit „Er ist nicht da.“ */
  readonly ambroseNichtDa?: boolean;
  /** Schutzengel (K4) gesperrt: ohne Ambrose (regeln/schutzengel.ts). */
  readonly schutzengelGesperrt?: boolean;
  /** Freie Karten der Begegnung (R29), liegen ohne Besitz zusätzlich im Deck. */
  readonly freieKarten?: readonly string[];
  /** Was die Lupe des Uhrmachers verrät und was der Leser freigeschaltet hat (steckbrieftext.ts). */
  readonly steckbrief?: Deckwahlsteckbrief;
  /** Karten, die Ambrose schon erklärt hat (Spielstand, regeln/kartenlehre.ts). */
  readonly erklaerteKarten?: readonly string[];
  readonly beiWahl: (
    deck: readonly string[],
    zeit: Zeitklasse,
    farbe: "white" | "black" | null,
  ) => void;
  readonly beiAbbruch: () => void;
}) {
  const [deck, setzeDeck] = useState<readonly string[]>([]);
  const [zeit, setzeZeit] = useState<Zeitklasse>("ohne");
  const [farbe, setzeFarbe] = useState<"white" | "black">("white");
  // Nur die Erklärung der zuletzt angetippten Karte steht da (Handy hoch, 24.11.2026): Alle
  // Erklärungen untereinander drückten die Kartenreihe zusammen und füllten das Fenster.
  const [zuletzt, setzeZuletzt] = useState<string | null>(null);
  // Quer liegt der Kasten unter der Kartenreihe oft knapp unter dem Rand: nach jedem Tipp ins Bild.
  const erklaerungsfeld = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (zuletzt) erklaerungsfeld.current?.scrollIntoView?.({ block: "nearest" });
  }, [zuletzt]);
  // Ein doppelter Tipp auf die Antwort davor traf sonst „Zurück“ (useKurzsperre.ts).
  const bereit = useKurzsperre();
  useZurueckSchliesst(true, beiAbbruch);
  const alleSorten = sorten as unknown as readonly Kartensorte[];
  const kartenname = (k: string) => tSpiel(alleSorten.find((s) => s.kennung === k)?.name ?? k);
  // Ohne Angabe (ältere Aufrufer, Tests) erklärt Ambrose nichts von selbst, Langdruck geht.
  const stand = erklaerteKarten ? { erklaerteKarten } : null;
  // Die offene Kartenlehre: vor dem Hineinlegen (erstes Mal, Karte „vor der Partie“) oder Langdruck.
  const [lehre, setzeLehre] = useState<{ sorte: Kartensorte; vorWirkung: boolean } | null>(null);
  const waehlbar = besitz.filter((k) => {
    const sorte = alleSorten.find((s) => s.kennung === k.kennung);
    if (sorte?.spruch_art && !sprueche) return false;
    if (sorte?.wirkung.art === "farbwahl" && !farbeFrei) return false;
    return sorte !== undefined && sorte.zeitpunkt !== "nachher";
  });
  /**
   * Der Grund einer gesperrten Karte (Textschlüssel) oder null: Sie bleibt sichtbar, aber grau.
   * Ambrose ist nicht da (regeln/abwesenheit.ts), oder die Vorgabe passt nicht zur Partie (R24).
   */
  const sperrgrund = (sorte: Kartensorte): string | null => {
    if (sorte.wirkung.art === "vorgabe" && !vorgabeErlaubt) return "deck.vorgabeFehlt";
    const fehlt =
      (ambroseNichtDa && istAmbrosesKarte(sorte)) ||
      (sorte.wirkung.art === "mentorzug" && mentorGesperrt) ||
      (sorte.wirkung.art === "schutzengel" && schutzengelGesperrt);
    return fehlt ? "deck.ambroseFehlt" : null;
  };
  /** Wie oft der Leser die Karte besitzt (Grenze für Kopien im Deck). */
  const bestand = (kennung: string) => besitz.find((k) => k.kennung === kennung)?.anzahl ?? 1;
  // Tippen legt eine weitere Kopie ins Deck, solange das geht (bis zu 3-mal dieselbe Karte,
  // Wunsch des Autors, 4.12.2026 und 6.12.2026); geht keine mehr, nimmt der nächste Tipp alle heraus.
  const lege = (kennung: string) => {
    if (deckErlaubt(deck, kennung, alleSorten, groesse, bestand(kennung))) {
      setzeDeck([...deck, kennung]);
      setzeZuletzt(kennung);
    } else if (deck.includes(kennung)) {
      const rest = deck.filter((k) => k !== kennung);
      setzeDeck(rest);
      setzeZuletzt(rest.at(-1) ?? null);
    }
  };
  /** Wie `lege`; eine Karte „vor der Partie“ erklärt Ambrose beim allerersten Mal zuerst. */
  const schalte = (kennung: string) => {
    const sorte = alleSorten.find((s) => s.kennung === kennung);
    const neu = !deck.includes(kennung) && sorte?.zeitpunkt === "vorher";
    if (sorte && neu && stand && lehreVorWirkung(stand, sorte, !ambroseNichtDa)) {
      setzeLehre({ sorte, vorWirkung: true });
    } else lege(kennung);
  };
  /** Ende der Lehre: zu Ende gelesen merken und, wenn sie vor dem Hineinlegen kam, hineinlegen. */
  const beendeLehre = (gelesen: boolean) => {
    const offen = lehre;
    setzeLehre(null);
    if (!offen || !gelesen) return;
    void aendere((d) => ({
      ...d,
      abenteuer: d.abenteuer ? mitErklaerterKarte(d.abenteuer, offen.sorte.kennung) : d.abenteuer,
    }));
    if (offen.vorWirkung) lege(offen.sorte.kennung);
  };
  const mitFarbwahl = deck.some(
    (k) => alleSorten.find((s) => s.kennung === k)?.wirkung.art === "farbwahl",
  );
  const mitVorgabe = deck.some(
    (k) => alleSorten.find((s) => s.kennung === k)?.wirkung.art === "vorgabe",
  );
  return (
    <section
      className="abenteuer-menue"
      role="dialog"
      aria-label={tSpiel("deck.titel")}
      data-testid="abenteuer-deckwahl"
    >
      {/* Nur der Inhalt rollt, die Knöpfe stehen darunter (Querformat, 19.11.2026): Der am Rand
          feststehende Hauptknopf verdeckte sonst die Bedenkzeit-Knöpfe. */}
      <div
        className="abenteuer-menue-inhalt abenteuer-deckwahl-inhalt"
        data-testid="abenteuer-deckwahl-inhalt"
      >
        <h2>{tSpiel("deck.titel")}</h2>
        {steckbrief.zeilen.length > 0 && (
          <div className="abenteuer-steckbrief" data-testid="abenteuer-lupe">
            <h3>{steckbrief.titel}</h3>
            <ul>
              {steckbrief.zeilen.map((zeile) => (
                <li key={zeile}>{zeile}</li>
              ))}
            </ul>
          </div>
        )}
        {zeitwahl && (
          <>
            <h3>{tSpiel("deck.zeit")}</h3>
            <div className="abenteuer-deck" role="radiogroup" aria-label={tSpiel("deck.zeit")}>
              {KLASSEN.map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  className="abenteuer-karte"
                  aria-checked={zeit === k}
                  data-testid={`abenteuer-zeit-${k}`}
                  onClick={() => setzeZeit(k)}
                >
                  {tSpiel(`deck.zeit.${k}`)}
                </button>
              ))}
            </div>
            {ZEITKLASSEN[zeit] && <p>{tSpiel("deck.zeitHinweis")}</p>}
          </>
        )}
        {mitKarten && (
          <p data-testid="abenteuer-deck-hinweis">
            {deckhinweis(waehlbar.length > 0 ? besitz : [], groesse, clubkampfBekannt)}
          </p>
        )}
        {!mitKarten ? null : waehlbar.length === 0 ? (
          <p>{tSpiel(besitz.length > 0 ? "deck.keineFuerPartie" : "deck.keine")}</p>
        ) : (
          <Kartenfaecher
            beschriftung={tSpiel("deck.titel")}
            karten={waehlbar.flatMap((k) => {
              const sorte = alleSorten.find((s) => s.kennung === k.kennung);
              if (!sorte) return [];
              const imDeck = anzahlIn(deck, k.kennung);
              const gewaehlt = imDeck > 0;
              const grund = sperrgrund(sorte);
              const fehlt = grund !== null;
              const geht = gewaehlt || deckErlaubt(deck, k.kennung, alleSorten, groesse);
              return [
                {
                  kennung: k.kennung,
                  karte: (
                    <Spielkarte
                      sorte={sorte}
                      ansicht={fehlt || !geht ? "gedaempft" : "hell"}
                      beschriftung={deckbeschriftung(sorte, gewaehlt, fehlt)}
                      testid={`abenteuer-deckkarte-${k.kennung}`}
                      gewaehlt={gewaehlt}
                      gesperrt={fehlt}
                      deaktiviert={fehlt || !geht}
                      beiTipp={() => schalte(k.kennung)}
                      beiLangdruck={() => setzeLehre({ sorte, vorWirkung: false })}
                      zusatz={
                        <>
                          {k.anzahl > 1 && (
                            <small className="abenteuer-spielkarte-anzahl">× {k.anzahl}</small>
                          )}
                          {imDeck > 1 && (
                            <small className="abenteuer-karte-grund">
                              {tSpiel("deck.kopien", { anzahl: imDeck })}
                            </small>
                          )}
                          {grund && (
                            <small className="abenteuer-karte-grund">{tSpiel(grund)}</small>
                          )}
                        </>
                      }
                    />
                  ),
                },
              ];
            })}
          />
        )}
        {mitKarten && waehlbar.length > 0 && (
          <p
            className="abenteuer-karte-erklaerung"
            data-testid="abenteuer-deck-erklaerung"
            ref={erklaerungsfeld}
            aria-live="polite"
          >
            {/* Der Name steht auf der schmalen Karte klein, hier in der Schrift des Lesers (N181). */}
            {zuletzt && <strong>{mitFugen(kartenname(zuletzt))}: </strong>}
            {zuletzt ? tSpiel(`karte.${zuletzt}.erklaerung`) : tSpiel("deck.erklaerungLeer")}
          </p>
        )}
        {mitVorgabe && <p>{tSpiel("deck.vorgabeHinweis")}</p>}
        {freieKarten.length > 0 && (
          <p data-testid="abenteuer-freie-karten">
            {tSpiel("deck.frei", {
              karten: freieKarten.map(kartenname).join(", "),
            })}
          </p>
        )}
        {mitFarbwahl && <Farbknoepfe farbe={farbe} setzeFarbe={setzeFarbe} />}
      </div>
      {lehre && (
        <Kartenlehre
          sorte={lehre.sorte}
          ambroseDa={!ambroseNichtDa}
          mitHinweis={stand ? mitLanghinweis(stand) : false}
          abschluss={lehre.vorWirkung ? "weiter" : "fertig"}
          beiEnde={beendeLehre}
        />
      )}
      <div className="abenteuer-menue-fuss">
        <button
          type="button"
          className="knopf-haupt"
          data-testid="abenteuer-deck-los"
          disabled={!bereit}
          onClick={() => beiWahl(deck, zeit, mitFarbwahl ? farbe : null)}
        >
          {deck.length === 0
            ? tSpiel("deck.ohne")
            : deck.length === 1
              ? tSpiel("deck.losEine")
              : tSpiel("deck.los", { anzahl: deck.length })}
        </button>
        {/* Ein sichtbarer Rückweg (Affentest 14.11.2026): Wer „Übungspartie“ aus Versehen tippte,
          kam bisher nur über die Zurück-Taste heraus, die es in der installierten App auf dem
          iPhone nicht gibt. */}
        <button
          type="button"
          className="knopf-zweit"
          data-testid="abenteuer-deck-zurueck"
          disabled={!bereit}
          onClick={beiAbbruch}
        >
          {tSpiel("faecher.zurueck")}
        </button>
      </div>
    </section>
  );
}

/** Figur je Farbe auf den Farbknöpfen. */
const FARBFIGUR = { white: "♔", black: "♚" } as const;

/**
 * Die Farbwahl unter den Karten (Wunsch des Autors, 4.12.2026: „Farbknöpfe deutlicher“): eigener
 * Kasten mit Überschrift und Satz, große Knöpfe mit König, die gewählte Farbe golden. Der Kasten
 * rollt beim Erscheinen ins Bild, denn er kommt erst mit der Karte Farbwahl und lag sonst oft unter
 * dem Rand.
 */
function Farbknoepfe({
  farbe,
  setzeFarbe,
}: {
  readonly farbe: "white" | "black";
  readonly setzeFarbe: (f: "white" | "black") => void;
}) {
  const kasten = useRef<HTMLDivElement>(null);
  useEffect(() => {
    kasten.current?.scrollIntoView?.({ block: "nearest" });
  }, []);
  return (
    <div className="abenteuer-farbwahl" ref={kasten} data-testid="abenteuer-farbwahl">
      <h3>{tSpiel("deck.farbe")}</h3>
      <p>{tSpiel("deck.farbeHinweis")}</p>
      <div className="abenteuer-deck" role="radiogroup" aria-label={tSpiel("deck.farbe")}>
        {(["white", "black"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            className="abenteuer-karte abenteuer-farbknopf"
            aria-checked={farbe === f}
            data-testid={`abenteuer-farbe-${f}`}
            onClick={() => setzeFarbe(f)}
          >
            <span aria-hidden="true">{FARBFIGUR[f]}</span> {tSpiel(`deck.farbe.${f}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
