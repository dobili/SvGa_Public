/**
 * Der Kartenfächer der Partie (docs/spiel/29_Tischgespraech.md, Abschnitt Kartenfächer): die
 * Karten des Decks unter dem Brett; Antippen hebt eine Karte groß heraus, „Ausspielen“ spielt sie.
 * Eine aktive Karte mit Schalter (Fingerzeig, Gefahrenradar, Röntgenblick, Warnsignale, Abzählen)
 * schaltet ein Tipp direkt an und aus; lang drücken erklärt sie weiter (7.12.2026).
 *
 * Rolle im Gesamtbild: Teil der Kartenleiste (anbindung/KartenleisteAnzeige.tsx). Sie gibt Deck,
 * Lage und den Ablauf des Spielens herein; hier wird nur gezeigt und gewählt. Zustand und Grund je
 * Karte kommen aus regeln/kartenzustand.ts: Spielbare Karten sind hell, nicht spielbare gedämpft,
 * aber antippbar (damit man den Grund liest), gespielte Verbrauchskarten liegen umgedreht,
 * dauerhafte Karten glänzen, solange ihre Anzeige gilt.
 * Seit dem 6.12.2026 (Wunsch des Autors) liegt die Hand als Fächer, wenn die Karten nicht bequem
 * nebeneinander passen (anbindung/faecherlage.ts); gedrückt halten oder „Erklären“ in der
 * herausgehobenen Karte ruft Ambroses Kartenlehre (`beiErklaeren`, anbindung/Kartenlehre.tsx).
 * Karten mit Dauer (7.12.2026, regeln/kartendauer.ts) liegen nach dem Ausspielen „aktiv“ mit
 * Restzahl („2/3“ Einsätze, „3 Züge“); die herausgehobene Karte bietet dann Einsetzen, eine Wahl je
 * Werkzeug oder Aus- und Einblenden (anbindung/kartenaktionen.ts).
 * Abhängigkeiten: anbindung/Kartenfaecher.tsx, anbindung/kartenaktionen.ts, anbindung/Kartenblick.tsx, anbindung/Spielkarte.tsx,
 * regeln/kartenzustand.ts, regeln/karten.ts, texte/texte.ts.
 */
import { useState } from "react";
import { anzahlIn, nurAnwesenheit } from "../regeln/karten";
import {
  kartenzustand,
  zustandsschluessel,
  type Kartenbefund,
  type Kartenzustand,
  type Partielage,
  type Spiellage,
} from "../regeln/kartenzustand";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { kartenaktionen, type Kartenaktion } from "./kartenaktionen";
import { Kartenblick, type Blickknopf } from "./Kartenblick";
import { Kartenfaecher } from "./Kartenfaecher";
import { Spielkarte, type Kartenansicht } from "./Spielkarte";

/** So liegt eine Karte je Zustand im Fächer. */
const ANSICHT: Readonly<Record<Kartenzustand, Kartenansicht>> = {
  spielbar: "hell",
  gesperrt: "gedaempft",
  wirkt: "glanz",
  aktiv: "glanz",
  gespielt: "gedaempft",
  verbraucht: "rueckseite",
};

/** Die Ansicht einer Karte zu ihrem Befund (für Fächer und Kartenblick); ausgeblendet: hell. */
function ansichtVon(befund: Pick<Kartenbefund, "zustand" | "aus">): Kartenansicht {
  return befund.aus === true ? "hell" : ANSICHT[befund.zustand];
}

/** Rückrufe der Kartenleiste für die Knöpfe der herausgehobenen Karte. */
export interface Kartenablauf {
  readonly beiSpielen: (sorte: Kartensorte, werkzeug?: string) => void;
  readonly beiEinsetzen: (sorte: Kartensorte, werkzeug?: string) => void;
  readonly beiUmschalten: (sorte: Kartensorte) => void;
}

/** Der Text eines Knopfes: Werkzeugname der Auswahl und Restzahl eingesetzt. */
function knopftext(aktion: Kartenaktion): string {
  // Schlüssel ohne Bindestrich (Schema der Spieltexte): k8-opposition → karte.wahl.k8opposition.
  const werkzeug = aktion.werkzeug ? tSpiel(`karte.wahl.${aktion.werkzeug.replace("-", "")}`) : "";
  return tSpiel(aktion.text, { ...aktion.werte, werkzeug });
}

/** Die Knöpfe der Karte mit Text und Ablauf; schliesst die Karte vor dem Ablauf. */
function blickknoepfe(
  sorte: Kartensorte,
  aktionen: readonly Kartenaktion[],
  ablauf: Kartenablauf,
  schliesse: () => void,
): Blickknopf[] {
  return aktionen.map((a) => ({
    text: knopftext(a),
    an: a.an,
    testid: `abenteuer-karte-${a.art === "ausspielen" ? "ausspielen" : a.art}${a.werkzeug ? `-${a.werkzeug}` : ""}`,
    bei: () => {
      schliesse();
      if (a.art === "ausspielen") ablauf.beiSpielen(sorte, a.werkzeug);
      else if (a.art === "einsetzen") ablauf.beiEinsetzen(sorte, a.werkzeug);
      else ablauf.beiUmschalten(sorte);
    },
  }));
}

/** Ob die Karte nur einen Schalter anbietet (aktiv, Anzeige an oder aus): dann schaltet ein Tipp. */
function nurUmschalten(aktionen: readonly Kartenaktion[]): boolean {
  return aktionen.length === 1 && aktionen[0]?.art === "umschalten";
}

/** Name und Zustand für den Vorleser, etwa „Fingerzeig, spielbar“. */
function kartenbeschriftung(sorte: Kartensorte, zustand: Kartenzustand): string {
  return `${tSpiel(sorte.name)}, ${tSpiel(zustandsschluessel(zustand))}`;
}

/**
 * Fächer und herausgehobene Karte.
 * Eingaben: Partiekarten, die Sorten des Decks (in Deckreihenfolge), Spiel- und Partielage, die
 * gerade wirkende Karte und `ablauf` (Spielen, Einsetzen, Umschalten der Kartenleiste); `ambroseDa` (Vorgabe ja)
 * für die Erklärung im Kartenblick; `beiErklaeren` öffnet die Kartenlehre (ohne: kein Langdruck).
 */
export function Partiefaecher({
  karten,
  sorten,
  lage,
  partielage,
  laeuft,
  ambroseDa = true,
  ablauf,
  beiErklaeren,
}: {
  readonly karten: Partiekarten;
  readonly sorten: readonly Kartensorte[];
  readonly lage: Spiellage;
  readonly partielage: Partielage;
  readonly laeuft: string | null;
  readonly ambroseDa?: boolean;
  readonly ablauf: Kartenablauf;
  readonly beiErklaeren?: (sorte: Kartensorte) => void;
}) {
  const [offen, setzeOffen] = useState<string | null>(null);
  const befunde = new Map<string, Kartenbefund>(
    sorten.map((s) => [s.kennung, kartenzustand(karten, s, lage, partielage, laeuft)]),
  );
  const gewaehlt = sorten.find((s) => s.kennung === offen);
  const befund = gewaehlt ? befunde.get(gewaehlt.kennung) : undefined;
  const schliesse = () => setzeOffen(null);
  return (
    <>
      <Kartenfaecher
        beschriftung={tSpiel("faecher.titel")}
        testid="abenteuer-faecher"
        lage="hand"
        gehoben={offen}
        karten={sorten.map((sorte) => {
          const kartenbefund = befunde.get(sorte.kennung) ?? { zustand: "gesperrt", grund: null };
          const zustand = kartenbefund.zustand;
          return {
            kennung: sorte.kennung,
            karte: (
              <Spielkarte
                sorte={sorte}
                ansicht={ansichtVon(kartenbefund)}
                beschriftung={kartenbeschriftung(sorte, zustand)}
                testid={`abenteuer-karte-${sorte.kennung}`}
                frei={nurAnwesenheit(karten, sorte.kennung)}
                beiTipp={() => {
                  // Wunsch des Autors, 7.12.2026: Karten mit Anzeige über mehrere Züge schaltet
                  // ein Tipp direkt an und aus, ohne die Karte erst herauszuheben.
                  if (nurUmschalten(kartenaktionen(sorte, kartenbefund, karten, lage)))
                    ablauf.beiUmschalten(sorte);
                  else setzeOffen(sorte.kennung);
                }}
                beiLangdruck={beiErklaeren ? () => beiErklaeren(sorte) : undefined}
                zusatz={<Restzahl karten={karten} kennung={sorte.kennung} befund={kartenbefund} />}
              />
            ),
          };
        })}
      />
      {gewaehlt && befund && (
        <Kartenblick
          sorte={gewaehlt}
          frei={nurAnwesenheit(karten, gewaehlt.kennung)}
          ansicht={ansichtVon(befund)}
          grund={befund.grund}
          grundwerte={befund.werte}
          spielbar={befund.zustand === "spielbar"}
          aktionen={blickknoepfe(
            gewaehlt,
            kartenaktionen(gewaehlt, befund, karten, lage),
            ablauf,
            schliesse,
          )}
          ambroseDa={ambroseDa}
          beiZurueck={schliesse}
          beiErklaeren={
            beiErklaeren
              ? () => {
                  schliesse();
                  beiErklaeren(gewaehlt);
                }
              : undefined
          }
          beiAusspielen={() => {
            schliesse();
            ablauf.beiSpielen(gewaehlt);
          }}
        />
      )}
    </>
  );
}

/** Text der Restzahl einer aktiven Karte: „2/3“ Einsätze, „3 Züge“, „aktiv“. */
const RESTTEXT = {
  einsaetze: "faecher.rest.einsaetze",
  zuege: "faecher.rest.zuege",
  partie: "faecher.rest.partie",
} as const;

/** Der Schlüssel der Restzahl: „aus“ bei ausgeblendeter Anzeige, „1 Zug“ in der Einzahl. */
function restschluessel(art: keyof typeof RESTTEXT, rest: number, aus: boolean): string {
  if (aus) return "faecher.rest.aus";
  return art === "zuege" && rest === 1 ? "faecher.rest.zug" : RESTTEXT[art];
}

/**
 * „× 2“ auf einer Karte, die mehrfach im Deck liegt (Wunsch des Autors, 4.12.2026): wie viele
 * Kopien noch zu spielen sind. Bei einer Kopie steht nichts da. Eine aktive Karte (7.12.2026)
 * zeigt stattdessen ihren Rest: „2/3“ Einsätze, „3 Züge“ oder „aktiv“.
 */
function Restzahl({
  karten,
  kennung,
  befund,
}: {
  readonly karten: Partiekarten;
  readonly kennung: string;
  readonly befund: Kartenbefund;
}) {
  if (befund.zustand === "aktiv" && befund.rest) {
    const { art, rest, gesamt } = befund.rest;
    return (
      <small
        className="abenteuer-spielkarte-anzahl"
        data-rest={art}
        data-testid={`abenteuer-karte-rest-${kennung}`}
      >
        {tSpiel(restschluessel(art, rest, befund.aus === true), {
          rest,
          gesamt,
        })}
      </small>
    );
  }
  const imDeck = anzahlIn(karten.deck, kennung);
  const rest = imDeck - karten.gespielt.filter((k) => k.kennung === kennung).length;
  if (imDeck < 2 || rest < 1) return null;
  return <small className="abenteuer-spielkarte-anzahl">× {rest}</small>;
}
