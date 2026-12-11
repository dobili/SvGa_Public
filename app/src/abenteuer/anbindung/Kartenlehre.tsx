/**
 * Ambroses Kartenlehre (Wunsch des Autors, 6.12.2026, wörtlich: „Generell wäre es gut, wenn beim
 * allerersten Mal, wenn im Spiel eine Karte gespielt wird, Ambrose die Verwendung/Funktion
 * ausführlich erklärt. Am besten mit Beispielbildern, die aufpoppen … Wenn man die Erklärung dann
 * später gerne noch einmal haben möchte, muss man die Karte gedrückt halten.“).
 *
 * Rolle im Gesamtbild: Ein Fenster über Brett und Welt mit Ambroses Porträt, wenigen kurzen Seiten
 * und je Seite einem kleinen Brett, das aufpoppt. Die Kartenleiste öffnet es vor der Wirkung beim
 * allerersten Spielen einer Sorte (regeln/kartenlehre.ts) und auf Langdruck; die Deckwahl auf
 * Langdruck und beim ersten Mal, wenn eine Karte „vor der Partie“ ins Deck kommt. „Weiter“
 * blättert, auf der letzten Seite schließt es; danach wirkt die Karte wie bisher. Escape und die
 * Zurück-Taste schließen ohne zu spielen. Fehlt Ambrose (regeln/abwesenheit.ts), steht die Lehre
 * als Erinnerung ohne Porträt da. Gibt es zur Karte keine Lehre, endet das Fenster sofort.
 * Abhängigkeiten: anbindung/kartenlehredaten.ts, dialog/Portraet.tsx, dialog/ImBuchKnopf.tsx,
 * ui/brett/Brett.tsx, app/blattstapel.ts, texte/texte.ts, Stil in kartenlehre.css.
 */
import { useEffect, useId, useRef, useState } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { Brett } from "../../ui/brett/Brett";
import { ImBuchKnopf } from "../dialog/ImBuchKnopf";
import { Portraet } from "../dialog/Portraet";
import { AMBROSE } from "../regeln/abwesenheit";
import type { Kartensorte } from "../schnittstelle/karten";
import { hatSpieltext, tSpiel } from "../texte/texte";
import type { Kartenwirkung } from "../schnittstelle/karten";
import { kartenzeichen, type Zeichengruppe } from "./kartenzeichen";
import { useLehrseiten, type Lehrseite } from "./kartenlehredaten";
import type { Zeichenerklaerung } from "./zeichenerklaerung";
import { Zeichenliste } from "./Zeichenliste";
import "../kartenlehre.css";

/** Taste, die die Lehre schließt. */
const ESCAPE = "Escape";

/** Was die Lehre zum Schluss sagt: „Weiter“ vor der Wirkung, „Verstanden“ beim Nachlesen. */
export type Lehrabschluss = "weiter" | "fertig";

/**
 * Die Zeichenerklärung unter dem Brett (Befund des Autors, 10.12.2026): jedes Zeichen am Brett
 * mit Stichwort, darunter die Kennungen („W1 ungedeckte Figur“). Nichts, wenn das Brett leer ist.
 */
function Zeichenreihe({ erklaerung }: { readonly erklaerung: Zeichenerklaerung }) {
  if (erklaerung.zeichen.length === 0 && erklaerung.kennungen.length === 0) return null;
  return (
    <figcaption
      className="abenteuer-kartenlehre-zeichen"
      data-testid="abenteuer-kartenlehre-zeichen"
    >
      <Zeichenliste erklaerung={erklaerung} kennungTestid="abenteuer-kartenlehre-kennungen" />
    </figcaption>
  );
}

/**
 * Alle Zeichen der Karte auf der letzten Seite (Wunsch des Autors, 10.12.2026): auch was das
 * Beispielbrett nicht zeigt, jede Kennung mit ganzem Satz, damit die Karte ohne Buch verständlich
 * ist. Karten mit Auswahl (Endspielfibel) zeigen je Werkzeug eine Gruppe mit Titel.
 */
function AlleZeichen({ gruppen }: { readonly gruppen: readonly Zeichengruppe[] }) {
  if (gruppen.length === 0) return null;
  return (
    <section className="abenteuer-kartenlehre-allezeichen" data-testid="abenteuer-kartenzeichen">
      <strong>{tSpiel("kartenzeichen.titel")}</strong>
      {gruppen.map((g, i) => (
        <div key={g.titel ?? i} className="abenteuer-kartenlehre-zeichen">
          {g.titel && <em>{g.titel}</em>}
          <Zeichenliste erklaerung={g.erklaerung} lang />
        </div>
      ))}
    </section>
  );
}

/** Eine Seite: Brett (poppt auf), Zeichenerklärung, Text, Befund des Werkzeugs, Verweis ins Buch. */
function Seite({
  seite,
  karte,
  nummer,
}: {
  readonly seite: Lehrseite;
  readonly karte: string;
  readonly nummer: number;
}) {
  return (
    <>
      {seite.brett && (
        <figure
          // Neuer Schlüssel je Seite: Das Brett poppt bei jedem Blättern neu auf.
          key={nummer}
          className="abenteuer-kartenlehre-brett"
          data-testid="abenteuer-kartenlehre-brett"
          data-beispiel={seite.marke ? `${seite.marke.kennung}.${seite.marke.bild}` : undefined}
        >
          <Brett
            fen={seite.brett.fen}
            markierungen={seite.brett.markierungen}
            letzterZug={seite.brett.letzterZug}
            beschriftung={tSpiel("kartenlehre.brett", { karte })}
            koordinaten={false}
          />
          <Zeichenreihe erklaerung={seite.zeichen} />
        </figure>
      )}
      <p className="abenteuer-kartenlehre-text" aria-live="polite">
        {seite.vorsatz && <strong>{seite.vorsatz}</strong>} {seite.text}
      </p>
      {seite.befund && (
        <p className="abenteuer-kartenlehre-befund" data-testid="abenteuer-kartenlehre-befund">
          <strong>{tSpiel("kartenlehre.befund")}</strong> {seite.befund}
        </p>
      )}
      {seite.marke && <ImBuchKnopf marke={seite.marke} />}
    </>
  );
}

/**
 * Die Fachbegriffe, die die Sätze der Karte nennen („Regel 2“, „Planfragen“, „Skelett“), in ganzen
 * Sätzen (Wunsch des Autors, 10.12.2026: verständlich auch ohne Buch); nichts ohne Text.
 */
function Begriffe({ karte }: { readonly karte: string }) {
  // Ein langer Text steht in Teilen („…endspielfibel“, „…endspielfibel2“), je Teil ein Absatz.
  const teile = ["", "2"]
    .map((nr) => `kartenbegriffe.${karte}${nr}`)
    .filter((schluessel) => hatSpieltext(schluessel));
  if (teile.length === 0) return null;
  return (
    <div className="abenteuer-kartenlehre-allezeichen" data-testid="abenteuer-kartenbegriffe">
      <strong>{tSpiel("kartenbegriffe.titel")}</strong>
      {teile.map((schluessel) => (
        <p key={schluessel}>{tSpiel(schluessel)}</p>
      ))}
    </div>
  );
}

/** Die Zeichen einer Karte aus der Sicht „bei dir“ und „beim Gegner“ (keine feste Farbe). */
function alleZeichenDer(wirkung: Kartenwirkung): Zeichengruppe[] {
  return kartenzeichen(wirkung, {
    eigen: tSpiel("kartenzeichen.eigen"),
    gegner: tSpiel("kartenzeichen.gegner"),
  });
}

/** Escape schließt; der neueste Rückruf gilt. */
function useEscape(beiEscape: () => void): void {
  const rueckruf = useRef(beiEscape);
  useEffect(() => {
    rueckruf.current = beiEscape;
  }, [beiEscape]);
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.key === ESCAPE) rueckruf.current();
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, []);
}

/**
 * Die Lehre zu einer Karte.
 * Eingaben: die Sorte; ob Ambrose da ist; ob der Hinweis auf den Langdruck darunter steht (erste
 * Lehre des Spielstands); der Abschluss; `beiEnde(gelesen)`: true nach der letzten Seite, false
 * bei Abbruch (Escape, Zurück-Taste, Tipp daneben).
 * Beispiel: <Kartenlehre sorte={fingerzeig} ambroseDa mitHinweis abschluss="weiter" beiEnde={…} />.
 */
export function Kartenlehre({
  sorte,
  ambroseDa,
  mitHinweis,
  abschluss,
  beiEnde,
}: {
  readonly sorte: Pick<Kartensorte, "kennung" | "name" | "stufe"> & {
    readonly wirkung?: Kartenwirkung;
  };
  readonly ambroseDa: boolean;
  readonly mitHinweis: boolean;
  readonly abschluss: Lehrabschluss;
  readonly beiEnde: (gelesen: boolean) => void;
}) {
  const seiten = useLehrseiten(sorte.kennung);
  const [nummer, setzeNummer] = useState(0);
  const titel = useId();
  const weiter = useRef<HTMLButtonElement>(null);
  // Nur ein Ende: Ein doppelter Tipp auf „Weiter“ spielte die Karte sonst zweimal.
  const beendet = useRef(false);
  const ende = (gelesen: boolean) => {
    if (beendet.current) return;
    beendet.current = true;
    beiEnde(gelesen);
  };
  const abbrechen = () => ende(false);
  useZurueckSchliesst(true, abbrechen);
  useEscape(abbrechen);
  const leer = seiten !== null && seiten.length === 0;
  useEffect(() => {
    // Ohne Lehre (Paket ohne Datei, unbekannte Karte) wirkt die Karte gleich, als wäre sie gelesen.
    if (leer) ende(true);
    // `ende` wechselt mit jedem Zeichnen; maßgeblich ist nur, ob die Lehre leer ist.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leer]);
  useEffect(() => {
    weiter.current?.focus();
  }, [nummer, seiten]);
  const seite = seiten?.[nummer];
  if (!seiten || !seite) return null;
  const letzte = nummer === seiten.length - 1;
  const karte = tSpiel(sorte.name);
  return (
    <div className="abenteuer-kartenlehre-grund" onClick={abbrechen}>
      <section
        className="abenteuer-kartenlehre"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titel}
        data-stufe={sorte.stufe}
        data-erscheinung={ambroseDa ? "geist" : "notiz"}
        data-testid="abenteuer-kartenlehre"
        data-karte={sorte.kennung}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="abenteuer-kartenlehre-kopf">
          {ambroseDa && <Portraet sprecher={AMBROSE} stimmung={null} zeile={seite.text} />}
          <h2 id={titel}>
            {tSpiel(ambroseDa ? "kartenlehre.titel" : "kartenlehre.titelOhne", { karte })}
          </h2>
        </header>
        <Seite key={nummer} seite={seite} karte={karte} nummer={nummer} />
        {letzte && sorte.wirkung && <AlleZeichen gruppen={alleZeichenDer(sorte.wirkung)} />}
        {letzte && <Begriffe karte={sorte.kennung} />}
        {letzte && mitHinweis && (
          <p className="abenteuer-kartenlehre-hinweis" data-testid="abenteuer-kartenlehre-hinweis">
            {tSpiel("kartenlehre.hinweis")}
          </p>
        )}
        <div className="knopfreihe abenteuer-kartenlehre-knoepfe">
          {nummer > 0 && (
            <button
              type="button"
              className="knopf-zweit"
              data-testid="abenteuer-kartenlehre-zurueck"
              onClick={() => setzeNummer(nummer - 1)}
            >
              {tSpiel("kartenlehre.zurueck")}
            </button>
          )}
          <span className="abenteuer-kartenlehre-seite">
            {tSpiel("kartenlehre.seite", { nr: nummer + 1, anzahl: seiten.length })}
          </span>
          <button
            ref={weiter}
            type="button"
            className="knopf-haupt"
            data-testid="abenteuer-kartenlehre-weiter"
            onClick={() => (letzte ? ende(true) : setzeNummer(nummer + 1))}
          >
            {tSpiel(letzte && abschluss === "fertig" ? "kartenlehre.fertig" : "kartenlehre.weiter")}
          </button>
        </div>
      </section>
    </div>
  );
}
