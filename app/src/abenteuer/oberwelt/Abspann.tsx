/**
 * Der Abspann des Schach-Abenteuers (Story-Bibel Akt 4, Technikliste Punkt 7): alle Figuren mit
 * Porträt, die Mitwirkenden und Lizenzen.
 *
 * Rolle im Gesamtbild: React-Overlay über der Welt; ein Dialog ruft `zeigeAbspann()`, die
 * Oberwelt zeigt ihn nach dem Dialog. Ambroses Zettel (Extra-Abspann, R29) liegt seit dem
 * 13.11.2026 im Epilog auf dem Dachboden (maple-falls-dachboden.epilog), nicht mehr hier.
 * Abhängigkeiten: daten/laden.ts, dialog/Portraet.tsx, texte/texte.ts, app/blattstapel.ts.
 */
import { useZurueckSchliesst } from "../../app/blattstapel";
import { useTipppause } from "../anbindung/useKurzsperre";
import type { Spieldaten } from "../daten/laden";
import { figurenDerWelt } from "./abspannfiguren";
import { Portraet } from "../dialog/Portraet";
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
        <h2>{tSpiel("abspann.titel")}</h2>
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
      </div>
      <div className="abenteuer-menue-fuss">
        <button type="button" className="knopf-haupt" disabled={!bereit} onClick={beiSchliessen}>
          {tSpiel("abspann.schliessen")}
        </button>
      </div>
    </section>
  );
}
