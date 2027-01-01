/**
 * Der Abspann des Schach-Abenteuers (Story-Bibel Akt 4, Technikliste Punkt 7): Glückwunsch mit den
 * Zahlen des ganzen Spiels, alle Figuren mit Porträt, die Mitwirkenden und Lizenzen, am Schluss „Ende“.
 *
 * Warum der Glückwunsch und warum erst nach dem Epilog (Wunsch des Autors, 1.1.2027, Punkt 22): Der
 * Abspann kam mitten in der Geschichte und sagte nicht, dass man es geschafft hat.
 * Rolle im Gesamtbild: React-Overlay über der Welt; ein Dialog ruft `zeigeAbspann()`, die
 * Oberwelt zeigt ihn nach dem Dialog. Ambroses Zettel (Extra-Abspann, R29) liegt seit dem
 * 13.11.2026 im Epilog auf dem Dachboden (maple-falls-dachboden.epilog), nicht mehr hier.
 * Abhängigkeiten: daten/laden.ts, dialog/Portraet.tsx, texte/texte.ts, app/blattstapel.ts.
 */
import { useZurueckSchliesst } from "../../app/blattstapel";
import { spielzeittext } from "../anbindung/platztext";
import { useTipppause } from "../anbindung/useKurzsperre";
import type { Spieldaten } from "../daten/laden";
import { figurenDerWelt } from "./abspannfiguren";
import { Portraet } from "../dialog/Portraet";
import { usePaketbild } from "../dialog/usePaketbild";
import { gesamtbilanz } from "../regeln/aktseite";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import "./aktseite.css";

/**
 * Die Bausteine, die das Spiel verwendet (vollständig in docs/spiel/LIZENZEN.md). Pflicht ist die
 * Nennung von LimeZu mit Link (Lizenz der Pakete); die übrigen sind freiwillig oder Dank. Die
 * KI-Zeile steht hier, weil die Bedingungen von Google verbieten, KI-Bilder als Menschenwerk
 * auszugeben (docs/spiel/31_Veroeffentlichung.md, Abschnitt 2, seit 15.11.2026).
 */
const MITWIRKENDE = [
  "abspann.mitwirkende.engine",
  "abspann.mitwirkende.phaser",
  "abspann.mitwirkende.ink",
  "abspann.mitwirkende.grafik",
  "abspann.mitwirkende.grafikWeitere",
  "abspann.mitwirkende.ki",
  "abspann.mitwirkende.portraets",
  "abspann.mitwirkende.figuren",
  "abspann.mitwirkende.schrift",
  "abspann.mitwirkende.musik",
  "abspann.mitwirkende.geraeusche",
] as const;

/** Das Schlussbild des Epilogs (dasselbe wie in maple-falls-dachboden.epilog_lily). */
const SCHLUSSBILD = "bilder/epilog-lily.webp";
/** Kürzer gespielt (nur in Prüfständen): „0 Min.“ sagt nichts. */
const SEKUNDEN_JE_MINUTE = 60;

/**
 * „Geschafft!“ mit Glückwunsch und den Zahlen des ganzen Spiels; Zahlen mit 0 fehlen.
 * Beispiel: Kim, 8 Nadeln, 120 Partien → „Herzlichen Glückwunsch, Kim!“ und die Zeilen dazu.
 */
function Glueckwunsch({ stand }: { readonly stand: Abenteuerstand }) {
  const bild = usePaketbild(SCHLUSSBILD);
  const b = gesamtbilanz(stand);
  const zahlen = (["nadeln", "partien", "aufgaben", "funde"] as const).filter((n) => b[n] > 0);
  return (
    <div className="abenteuer-geschafft" data-testid="abenteuer-geschafft">
      {bild && <img src={bild} alt="" />}
      <h2>{tSpiel("abspann.geschafft")}</h2>
      <p>{tSpiel("abspann.glueckwunsch", { name: stand.held.name })}</p>
      <dl>
        {zahlen.map((n) => (
          <div key={n}>
            <dt>{tSpiel(`abspann.zahl.${n}`)}</dt>
            <dd>{b[n]}</dd>
          </div>
        ))}
        {b.staerke !== null && (
          <div>
            <dt>{tSpiel("aktseite.staerke")}</dt>
            <dd>{b.staerke}</dd>
          </div>
        )}
        {b.spielzeitSekunden >= SEKUNDEN_JE_MINUTE && (
          <div>
            <dt>{tSpiel("abspann.zahl.spielzeit")}</dt>
            <dd>{spielzeittext(b.spielzeitSekunden)}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export function Abspann({
  stand,
  daten,
  beiSchliessen,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
  readonly beiSchliessen: () => void;
}) {
  useZurueckSchliesst(true, beiSchliessen);
  const bereit = useTipppause();
  return (
    <section
      className="abenteuer-menue abenteuer-abspann"
      role="dialog"
      aria-label={tSpiel("abspann.titel")}
      data-testid="abenteuer-abspann"
    >
      {/* Wie im Laden: Nur der Inhalt rollt, „Schließen“ steht im Fuß und verdeckt keine Zeile. */}
      <div className="abenteuer-menue-inhalt">
        <Glueckwunsch stand={stand} />
        <h3>{tSpiel("abspann.titel")}</h3>
        <p>{tSpiel("abspann.held", { name: stand.held.name })}</p>
        <ul className="abenteuer-abspann-figuren">
          {figurenDerWelt(daten).map((f) => (
            <li key={f.kennung}>
              <Portraet sprecher={f.kennung} stimmung={null} />
              <span>{tSpiel(f.name)}</span>
            </li>
          ))}
        </ul>
        <h3>{tSpiel("abspann.mitwirkendeTitel")}</h3>
        <ul>
          {MITWIRKENDE.map((k) => (
            <li key={k}>{tSpiel(k)}</li>
          ))}
        </ul>
        <p className="abenteuer-abspann-ende">{tSpiel("abspann.ende")}</p>
      </div>
      <div className="abenteuer-menue-fuss">
        <button type="button" className="knopf-haupt" disabled={!bereit} onClick={beiSchliessen}>
          {tSpiel("abspann.schliessen")}
        </button>
      </div>
    </section>
  );
}
