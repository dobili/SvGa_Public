/**
 * Das Clubtagebuch als Buch mit Lesezeichen (Wunsch des Autors, 29.11.2026): oben Uhr und Münzen,
 * darüber ragen die Lesezeichen der Kategorien heraus (oberwelt/Tagebuchreiter.tsx), darunter
 * steht die aufgeschlagene Seite (oberwelt/TagebuchSeiten.tsx). Vorher war es ein langes
 * Textfenster, das im Lauf des Spiels sehr groß wurde und viel Scrollen verlangte.
 *
 * Rolle im Gesamtbild: React-Overlay über der Welt (Entscheidung C4). Die Zurück-Taste schließt es.
 * Alle Seiten stehen im Dokument, nur die aufgeschlagene ist sichtbar (`hidden`); so finden
 * Vorleser und Suche den ganzen Inhalt, und das Wechseln ist sofort da.
 * Die zuletzt aufgeschlagene Seite bleibt für die Sitzung gemerkt (beim nächsten Öffnen wieder da).
 * „Meine Partien“ (docs/spiel/18, Abschnitt 8): die beendeten Partien des Abenteuers, knapp, mit
 * „Ansehen“ zum Nachspielen in der Hülle und „Besprechen“ mit Ambrose (anbindung/Besprechung.tsx,
 * seit 25.11.2026); der Rückruf sichert vorher die Position des Helden.
 * Tagesrätsel (6.12.2026): „Lösen“ auf der Aufgabenseite schließt das Buch und startet die Runde.
 * „Sammlung“ (Erweiterung K, 5.12.2026): Sammelziele mit Fortschritt (oberwelt/SammlungSeite.tsx),
 * darunter die Erfolge über alle Spielstände (6.12.2026). „Gegner“: die Gegnergalerie mit
 * Revanche (oberwelt/Gegnergalerie.tsx, 6.12.2026).
 * Zielpfeil auf Wunsch (Wunsch des Autors, 19.11.2026): auf der Seite „Aufgaben“ (TagebuchSeiten).
 * Münzen stehen oben unter dem Titel (Wunsch des Autors, 20.11.2026): In der Welt erscheint ihre
 * Anzeige nur noch, wenn sich die Zahl ändert (oberwelt/Muenzanzeige.tsx).
 * Abhängigkeiten: texte/texte.ts, app/blattstapel.ts, anbindung/meinePartien.ts,
 * speicher/speicher.ts (Partien der App), regeln/spieluhr.ts, Tagebuchreiter.tsx, TagebuchSeiten.tsx,
 * SammlungSeite.tsx.
 */
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { useSpeicher } from "../../speicher/speicher";
import { meinePartien } from "../anbindung/meinePartien";
import type { Spieldaten } from "../daten/laden";
import { besprechungOffen } from "../regeln/besprechung";
import { TAGESRAETSEL } from "../regeln/tagesraetsel";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { spielminuteJetzt, spieltag, stundeJetzt } from "../regeln/spieluhr";
import { Tageszeit } from "../anbindung/Tageszeit";
import { tSpiel } from "../texte/texte";
import { Himmelsbild } from "./Sonnenstand";
import { Seitensymbol, Tagebuchreiter } from "./Tagebuchreiter";
import { reiterId, seitenId, TAGEBUCHSEITEN, type Tagebuchseitenname } from "./tagebuchseiten";
import {
  AufgabenSeite,
  ClubsSeite,
  FundeSeite,
  GegnerSeite,
  GeschichteSeite,
  KartenSeite,
  NotizenSeite,
} from "./TagebuchSeiten";
import { SammlungSeite } from "./SammlungSeite";
import "../tagebuch.css";
import "../tagebuchkarten.css";

/** Die zuletzt aufgeschlagene Seite in dieser Sitzung (beim Öffnen wieder da). */
let zuletztAufgeschlagen: Tagebuchseitenname = "aufgaben";

export function Tagebuch({
  stand,
  daten,
  beiSchliessen,
  beiPartie,
  beiZielpfeil,
  beiRevanche,
  beiRunde,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
  readonly beiSchliessen: () => void;
  /**
   * Öffnet eine beendete Partie zum Nachspielen oder, mit `besprechen`, zur Besprechung mit Ambrose
   * (Id der Partie in der App).
   */
  readonly beiPartie: (id: string, besprechen: boolean) => void;
  /** Symbol einer Quest angetippt: verfolgen oder aufhören (regeln/verfolgung.ts). */
  readonly beiZielpfeil: (kennung: string) => void;
  /** „Revanche“ in der Gegnergalerie: freie Partie gegen dieses Gegnerprofil (regeln/revanche.ts). */
  readonly beiRevanche: (gegner: string) => void;
  /** Startet eine Aufgabenrunde, hier das Tagesrätsel (regeln/tagesraetsel.ts). */
  readonly beiRunde: (runde: string) => void;
}) {
  useZurueckSchliesst(true, beiSchliessen);
  const [offen, setzeOffen] = useState<Tagebuchseitenname>(zuletztAufgeschlagen);
  const schlageAuf = (seite: Tagebuchseitenname) => {
    zuletztAufgeschlagen = seite;
    setzeOffen(seite);
  };
  // Eine neue Seite beginnt oben, auch wenn die vorige weit gerollt war (Querprobe, 25.12.2026).
  const rolle = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (rolle.current) rolle.current.scrollTop = 0;
  }, [offen]);
  const seiten: Readonly<Record<Tagebuchseitenname, ReactNode>> = {
    aufgaben: (
      <AufgabenSeite
        stand={stand}
        daten={daten}
        beiZielpfeil={beiZielpfeil}
        beiTagesraetsel={() => {
          beiSchliessen();
          beiRunde(TAGESRAETSEL);
        }}
      />
    ),
    geschichte: <GeschichteSeite stand={stand} daten={daten} />,
    clubs: <ClubsSeite stand={stand} daten={daten} />,
    karten: <KartenSeite stand={stand} daten={daten} />,
    gegner: <GegnerSeite stand={stand} daten={daten} beiRevanche={beiRevanche} />,
    funde: <FundeSeite stand={stand} daten={daten} />,
    sammlung: <SammlungSeite stand={stand} daten={daten} />,
    notizen: <NotizenSeite stand={stand} daten={daten} />,
    partien: (
      <MeinePartien
        beiPartie={beiPartie}
        besprechbar={besprechungOffen(stand.dialogvariablen)}
        seit={stand.begonnen}
      />
    ),
  };
  return (
    <section
      className="abenteuer-menue abenteuer-tagebuch abenteuer-buch"
      role="dialog"
      aria-label={tSpiel("tagebuch.titel")}
      data-testid="abenteuer-tagebuch"
    >
      <Tagebuchreiter offen={offen} beiWahl={schlageAuf} />
      {/* Blatt mit Ringbindung am linken Rand (Wunsch des Autors, 29.11.2026); die Ringe stehen
          fest, nur der Inhalt darin rollt. */}
      <div className="abenteuer-buch-blatt">
        <div className="abenteuer-buch-rolle" ref={rolle}>
          <header className="abenteuer-buch-kopf">
            {/* Tageszeit der Spieluhr (regeln/spieluhr.ts, 22.11.2026) und Münzen (20.11.2026):
              immer sichtbar, über jeder Seite. */}
            <p className="abenteuer-tagebuch-uhr" data-testid="abenteuer-tagebuch-uhr">
              <Himmelsbild spielminute={spielminuteJetzt(stand)} />
              <Tageszeit stunde={stundeJetzt(stand)} tag={spieltag(stand)} />
            </p>
            <p
              className="abenteuer-tagebuch-muenzen"
              data-testid="abenteuer-tagebuch-muenzen"
              title={tSpiel("tagebuch.muenzenErklaerung")}
            >
              <strong>{tSpiel("laden.muenzen", { anzahl: stand.muenzen })}</strong>
            </p>
          </header>
          {TAGEBUCHSEITEN.map((seite) => (
            <div
              key={seite}
              id={seitenId(seite)}
              role="tabpanel"
              aria-labelledby={reiterId(seite)}
              tabIndex={0} // Tastatur: Das Blatt lässt sich auch ohne Knopf darin rollen (axe).
              className="abenteuer-buch-seite"
              hidden={seite !== offen}
              data-testid={`abenteuer-tagebuch-seite-${seite}`}
            >
              <h2 className="abenteuer-buch-seitentitel">
                <Seitensymbol seite={seite} />
                {tSpiel(`tagebuch.reiter.${seite}`)}
              </h2>
              {seiten[seite]}
            </div>
          ))}
        </div>
      </div>
      <button type="button" className="knopf-haupt" onClick={beiSchliessen}>
        {tSpiel("tagebuch.schliessen")}
      </button>
    </section>
  );
}

/**
 * Die beendeten Partien des Abenteuers, neueste zuerst, je mit „Ansehen“ und, sobald Ambrose sie
 * angekündigt hat (regeln/besprechung.ts), „Besprechen“ (Partiebesprechung, 25.11.2026); nicht
 * bei Partien mit eigenen Regeln wie Schach960 (besprechbarePartie, 26.11.2026).
 */
function MeinePartien({
  beiPartie,
  besprechbar,
  seit,
}: {
  beiPartie: (id: string, besprechen: boolean) => void;
  besprechbar: boolean;
  /** Beginn dieses Spieldurchlaufs (Abenteuerstand.begonnen): nur seine Partien. */
  seit: string;
}) {
  const spiel = useSpeicher((z) => z.daten.spiel);
  const zeilen = meinePartien(spiel, seit);
  return (
    <>
      <h3>{tSpiel("tagebuch.partien")}</h3>
      {zeilen.length === 0 ? (
        <p>{tSpiel("tagebuch.keinePartien")}</p>
      ) : (
        <ul className="abenteuer-partienliste" data-testid="abenteuer-meine-partien">
          {zeilen.map((z) => (
            <li key={z.id}>
              <span>
                {tSpiel("tagebuch.notizPartie", {
                  gegner: z.gegner,
                  ausgang: tSpiel(`tagebuch.ausgang.${z.ausgang}`),
                })}
                {" · "}
                {z.zuege === 1
                  ? tSpiel("tagebuch.partieZug")
                  : tSpiel("tagebuch.partieZuege", { anzahl: z.zuege })}
              </span>
              <span className="abenteuer-partienknoepfe">
                {besprechbar && z.besprechbar && (
                  <button
                    type="button"
                    className="knopf-zweit"
                    data-testid="abenteuer-partie-besprechen"
                    onClick={() => beiPartie(z.id, true)}
                  >
                    {tSpiel("tagebuch.partieBesprechen")}
                  </button>
                )}
                {z.nachspielbar && (
                  <button
                    type="button"
                    className="knopf-zweit"
                    onClick={() => beiPartie(z.id, false)}
                  >
                    {tSpiel("tagebuch.partieAnsehen")}
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
