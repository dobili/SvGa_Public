/**
 * Das Zeitfenster: großes Himmelsbild, Tag und Uhrzeit, was die Leute gerade tun, und „Warten …“ eine
 * oder zwei Stunden oder bis Morgen, Mittag, Abend, Nacht.
 *
 * Warum (Wunsch des Autors, 28.12.2026): „Die Optionen zum warten passen übrigens besser zur
 * Sonnenstandsanzeige als in das Einstellungsmenü.“ Jeder Knopf zeigt den Himmel, den man danach sieht,
 * so geht es auch ohne viel Lesen. Es öffnet sich vom Sonnenstand in der Kopfleiste und beim Ausruhen
 * an einer Bank. Ist die Welt nicht frei, sind die Knöpfe gesperrt, und nur dann steht der Grund da.
 * Rolle im Gesamtbild: gezeigt von useWarten.tsx; Stil in warteauswahl.css.
 * Abhängigkeiten: app/blattstapel.ts, Sonnenstand.tsx, sonnenstand.ts, regeln/spieluhr.ts, texte/texte.ts,
 * wartewunsch.ts.
 */
import "./warteauswahl.css";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { MINUTEN_JE_STUNDE, nachWarten, phase, spieltag } from "../regeln/spieluhr";
import { tSpiel } from "../texte/texte";
import { Himmelsbild } from "./Sonnenstand";
import { sonnenlage, tageszeitInWorten } from "./sonnenstand";
import { WARTEZIELE, type Warteziel } from "./wartewunsch";

const STUNDEN_JE_TAG = 24;

/** Das Fenster mit Uhrzeit und den sechs Wartezielen. */
export function Warteauswahl({
  spielminute,
  moeglich,
  ruht,
  beiZiel,
  beiAbbruch,
}: {
  readonly spielminute: number;
  /** Ist die Welt frei? Sonst sind die Knöpfe gesperrt. */
  readonly moeglich: boolean;
  /** Satz, wann das nächste Ziel wieder da ist (zielruhe.ts), sonst null. */
  readonly ruht: string | null;
  readonly beiZiel: (ziel: Warteziel) => void;
  readonly beiAbbruch: () => void;
}) {
  useZurueckSchliesst(true, beiAbbruch);
  const stunde = Math.floor(spielminute / MINUTEN_JE_STUNDE) % STUNDEN_JE_TAG;
  const tag = String(spieltag({ spieluhr: spielminute }));
  const zeit = { tag, phase: tSpiel(`uhr.${phase(stunde)}`), stunde: String(stunde) };
  return (
    <section
      className="abenteuer-ergebnis abenteuer-warteauswahl"
      role="dialog"
      aria-label={tSpiel("warten.titel")}
      data-testid="abenteuer-warteauswahl"
    >
      <div className="abenteuer-himmel">
        <Himmelsbild spielminute={spielminute} />
      </div>
      <h2
        className="abenteuer-wartezeit"
        data-phase={phase(stunde)}
        data-testid="abenteuer-uhrzeit"
      >
        {tSpiel("uhr.anzeige", zeit)}
      </h2>
      <p>{tageszeitInWorten(sonnenlage(spielminute), "uhr.sonnenstand.blase")}</p>
      {ruht && (
        <p className="abenteuer-hinweistext" data-testid="abenteuer-warten-ruht">
          {ruht}
        </p>
      )}
      <h3>{tSpiel("warten.titel")}</h3>
      <div className="abenteuer-wartezeile" data-testid="abenteuer-warten">
        {WARTEZIELE.map((z) => (
          <button
            key={z}
            type="button"
            className="knopf-zweit"
            disabled={!moeglich}
            data-ziel={z}
            onClick={() => beiZiel(z)}
          >
            <span className="abenteuer-warteziel">
              <Himmelsbild spielminute={nachWarten(spielminute, z)} />
              {tSpiel(`warten.bis.${z}`)}
            </span>
          </button>
        ))}
      </div>
      {!moeglich && <p className="abenteuer-hinweistext">{tSpiel("warten.nichtJetzt")}</p>}
      <button
        type="button"
        className="knopf-zweit"
        data-testid="abenteuer-warten-schliessen"
        onClick={beiAbbruch}
      >
        {tSpiel("warten.abbrechen")}
      </button>
    </section>
  );
}
