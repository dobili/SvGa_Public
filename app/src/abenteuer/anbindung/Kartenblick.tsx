/**
 * Die herausgehobene Karte (docs/spiel/29_Tischgespraech.md, Abschnitt Kartenfächer): groß über
 * dem Brett, mit Motiv, Name, Spruch der Karte und Ambroses Erklärung, dazu „Ausspielen“ und
 * „Zurück“. Geht die Karte gerade nicht, steht der Grund in einer Zeile und „Ausspielen“ ist aus.
 *
 * Rolle im Gesamtbild: Die Kartenleiste (anbindung/KartenleisteAnzeige.tsx) öffnet sie beim Tipp
 * auf eine Karte im Fächer. „Ausspielen“ ruft denselben Ablauf wie früher der Kartenknopf,
 * einschließlich der Sprechblasen des Tischgesprächs. Zurück-Taste und Escape schließen sie
 * (app/blattstapel.ts). Das Brett bleibt darunter unverändert; die Engine rechnet weiter.
 * „Erklären“ (6.12.2026) öffnet Ambroses ausführliche Kartenlehre (anbindung/Kartenlehre.tsx), der
 * Weg ohne Langdruck, auch für Tastatur und Vorleseprogramme.
 * Seit dem 7.12.2026 (Karten mit Dauer) kann der Kartenfächer statt „Ausspielen“ eigene Knöpfe geben
 * (`aktionen`): Einsetzen einer aktiven Karte, Aus- und Einblenden, ein Knopf je Werkzeug der Auswahl.
 * Abhängigkeiten: anbindung/Spielkarte.tsx, app/blattstapel.ts, schnittstelle/karten.ts,
 * texte/texte.ts, Stil in spielkarte.css und kartenblick-quer.css.
 */
import "../kartenblick-quer.css";
import { useEffect, useId, useRef } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import type { Kartensorte } from "../schnittstelle/karten";
import { tSpiel } from "../texte/texte";
import { mitFugen } from "../texte/wortfugen";
import { Kartenmotiv, type Kartenansicht } from "./Spielkarte";

/** Ein Knopf der Karte mit fertigem Text (anbindung/kartenaktionen.ts). */
export interface Blickknopf {
  readonly text: string;
  readonly an: boolean;
  readonly bei: () => void;
  readonly testid: string;
}

/** Taste, die die Karte schließt. */
const ESCAPE = "Escape";

/**
 * Die Karte groß. `grund` ist der Textschlüssel, warum sie gerade nicht geht (null: sie geht).
 * `ambroseDa` (Vorgabe ja): Ist er nicht da (regeln/abwesenheit.ts), steht die Erklärung ohne
 * „Ambrose:“ davor.
 * Beispiel: Zweite Chance vor dem ersten Zug → Grund „Erst nach deinem ersten Zug.“, Ausspielen aus.
 */
export function Kartenblick({
  sorte,
  ansicht,
  grund,
  spielbar,
  ambroseDa = true,
  beiAusspielen,
  beiZurueck,
  beiErklaeren,
  grundwerte,
  aktionen,
  kopf,
  frei = false,
}: {
  readonly sorte: Kartensorte;
  readonly ansicht: Kartenansicht;
  readonly grund: string | null;
  readonly spielbar: boolean;
  readonly ambroseDa?: boolean;
  readonly beiAusspielen: () => void;
  readonly beiZurueck: () => void;
  /** Ambroses Kartenlehre öffnen; fehlt: kein Knopf. */
  readonly beiErklaeren?: () => void;
  /** Werte für den Grund („Noch {rest} von {gesamt} Einsätzen.“). */
  readonly grundwerte?: Readonly<Record<string, number>>;
  /** Knöpfe statt „Ausspielen“ (aktive Karten, Auswahl); fehlt: „Ausspielen“ nach `spielbar`. */
  readonly aktionen?: readonly Blickknopf[];
  /** Zeile über der Karte, etwa „Neue Karte!“ (oberwelt/useKartenvorstellung.tsx); fehlt: keine. */
  readonly kopf?: string;
  /** Freie Karte der Begegnung (R29): Ambrose zieht nicht, er ist nur da. */
  readonly frei?: boolean;
}) {
  const knoepfe: readonly Blickknopf[] = aktionen ?? [
    {
      text: tSpiel("faecher.ausspielen"),
      an: spielbar,
      bei: beiAusspielen,
      testid: "abenteuer-karte-ausspielen",
    },
  ];
  const ersterAn = knoepfe.findIndex((k) => k.an);
  const titel = useId();
  const erster = useRef<HTMLButtonElement>(null);
  // Der neueste Rückruf gilt; der Fokus springt nur beim Öffnen auf den ersten Knopf.
  const zurueck = useRef(beiZurueck);
  useEffect(() => {
    zurueck.current = beiZurueck;
  }, [beiZurueck]);
  useZurueckSchliesst(true, beiZurueck);
  useEffect(() => {
    erster.current?.focus({ preventScroll: true });
    const taste = (e: KeyboardEvent) => {
      if (e.key === ESCAPE) zurueck.current();
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, []);
  return (
    <div className="abenteuer-kartenblick-grund" onClick={beiZurueck}>
      <section
        className="abenteuer-kartenblick"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titel}
        data-stufe={sorte.stufe}
        data-ansicht={ansicht}
        data-testid="abenteuer-karte-gross"
        data-karte={sorte.kennung}
        onClick={(e) => e.stopPropagation()}
      >
        {kopf && (
          <p className="abenteuer-kartenblick-kopf" data-testid="abenteuer-karte-kopf">
            {kopf}
          </p>
        )}
        <Kartenmotiv sorte={sorte} rueckseite={ansicht === "rueckseite"} />
        <h2 id={titel}>{mitFugen(tSpiel(sorte.name))}</h2>
        <p className="abenteuer-kartenblick-stufe">{tSpiel(`karte.stufe.${sorte.stufe}`)}</p>
        <p className="abenteuer-kartenblick-spruch">{tSpiel(sorte.spruch)}</p>
        <p className="abenteuer-kartenblick-erklaerung">
          {ambroseDa && <strong>{tSpiel("faecher.ambrose")}</strong>}{" "}
          {tSpiel(frei ? "karte.mentorzug.erklaerungFrei" : `karte.${sorte.kennung}.erklaerung`)}
        </p>
        {beiErklaeren && (
          <button
            type="button"
            className="knopf-zweit abenteuer-kartenblick-erklaeren"
            aria-label={tSpiel("kartenlehre.erklaerenLang", { karte: tSpiel(sorte.name) })}
            data-testid="abenteuer-karte-erklaeren"
            onClick={beiErklaeren}
          >
            {tSpiel("kartenlehre.erklaeren")}
          </button>
        )}
        {grund && (
          <p className="abenteuer-kartenblick-hinweis" data-testid="abenteuer-karte-grund">
            {tSpiel(grund, grundwerte)}
          </p>
        )}
        <div className="knopfreihe" data-viele={knoepfe.length > 1 || undefined}>
          {knoepfe.map((k, i) => (
            <button
              key={k.testid}
              ref={i === ersterAn ? erster : undefined}
              type="button"
              className="knopf-haupt"
              disabled={!k.an}
              data-testid={k.testid}
              onClick={k.bei}
            >
              {k.text}
            </button>
          ))}
          <button
            ref={ersterAn < 0 ? erster : undefined}
            type="button"
            className="knopf-zweit"
            data-testid="abenteuer-karte-zurueck"
            onClick={beiZurueck}
          >
            {tSpiel("faecher.zurueck")}
          </button>
        </div>
      </section>
    </div>
  );
}
