/**
 * Wahl für eine Variantenpartie: Gegner (Engine oder zweiter Spieler am selben Gerät, Wunsch des
 * Autors 14.12.2026), Stärke des Gegners (vier Stufen), Farbe (Weiß, Schwarz, Zufall) und Uhr
 * (Freigabe des Autors 14.12.2026, „die Wahl klein halten“). Gegen einen zweiten Spieler fallen
 * Stärke und Farbe weg: Weiß sitzt unten, beide ziehen abwechselnd am selben Brett.
 *
 * Rolle im Gesamtbild: Teil von seiten/VariantenSeite.tsx. Die Stärken zeigen ihre Elo auf der
 * Skala der Variante (spiel/variantenstart.ts); Blindschach nennt dazu die Stufe der App, gegen die
 * es spielt. Die Knöpfe sehen aus wie die Bedenkzeit auf Spielen (spielwahl.css, .zeitknopf).
 * Abhängigkeiten: spiel/variantenstart.ts, engine/stufen.ts, i18n.
 */
import { stufe } from "../../../../engine/stufen";
import { t } from "../../../../i18n/sprache";
import type { Gegnerart } from "../../../../spiel/partie";
import {
  BLINDSCHACH,
  VARIANTENSTAERKEN,
  stufeZurElo,
  type Farbwahl,
  type Variantenstaerke,
} from "../../../../spiel/variantenstart";

/** Die Farben der Wahl in ihrer Reihenfolge. */
const FARBEN: readonly Farbwahl[] = ["white", "black", "zufall"];

/** Die Gegner der Wahl: Engine zuerst. */
const GEGNER: readonly Gegnerart[] = ["engine", "mensch"];

/** Eine Reihe von Auswahlknöpfen (role „radio“). */
function Knopfreihe<T extends string>(p: {
  readonly name: string;
  readonly werte: readonly T[];
  readonly gewaehlt: T;
  readonly text: (wert: T) => string;
  readonly waehle: (wert: T) => void;
  readonly testid: string;
}) {
  return (
    <div className="zeitwahl" role="radiogroup" aria-label={p.name}>
      {p.werte.map((w) => (
        <button
          key={w}
          type="button"
          role="radio"
          aria-checked={w === p.gewaehlt}
          className="zeitknopf variantenknopf"
          data-testid={`${p.testid}-${w}`}
          onClick={() => p.waehle(w)}
        >
          {p.text(w)}
        </button>
      ))}
    </div>
  );
}

/** Was die Wahl ändert. */
export interface Wahlteile {
  readonly gegner: Gegnerart;
  readonly staerke: Variantenstaerke;
  readonly farbe: Farbwahl;
  readonly uhr: boolean;
}

/** Stärke und Farbe gegen die Engine. */
function Enginewahl({ kennung, wahl, setze }: Wahlprops) {
  const elo = VARIANTENSTAERKEN.find((s) => s.kennung === wahl.staerke)?.elo ?? 0;
  return (
    <>
      <h2>{t("spielvarianten.staerke")}</h2>
      <Knopfreihe
        name={t("spielvarianten.staerke")}
        werte={VARIANTENSTAERKEN.map((s) => s.kennung)}
        gewaehlt={wahl.staerke}
        text={(w) => t(`spielvarianten.staerke.${w}`)}
        waehle={(staerke) => setze({ staerke })}
        testid="variantenstaerke"
      />
      <p className="hinweis">
        {kennung === BLINDSCHACH
          ? t("spielvarianten.blindStufe", { stufe: t(stufe(stufeZurElo(elo)).name) })
          : t("spielvarianten.staerkeElo", { elo })}
      </p>
      <h2>{t("spielvarianten.farbe")}</h2>
      <Knopfreihe
        name={t("spielvarianten.farbe")}
        werte={FARBEN}
        gewaehlt={wahl.farbe}
        text={(w) => t(`spielvarianten.farbe.${w}`)}
        waehle={(farbe) => setze({ farbe })}
        testid="variantenfarbe"
      />
    </>
  );
}

/** Was der Block bekommt. */
interface Wahlprops {
  readonly kennung: string;
  readonly wahl: Wahlteile;
  readonly setze: (teil: Partial<Wahlteile>) => void;
}

/**
 * Der Block. Beispiel: Stärke „Stark“ → Knopf „Stark · etwa 1200“ gedrückt; Gegner „Zweiter
 * Spieler“ → nur noch der Hinweis „Ihr zieht abwechselnd …“ und die Uhr.
 */
export function Variantenwahl({ kennung, wahl, setze }: Wahlprops) {
  return (
    <section className="karte variantenwahl" data-tour="varianten-wahl">
      <h2>{t("spielvarianten.gegner")}</h2>
      <Knopfreihe
        name={t("spielvarianten.gegner")}
        werte={GEGNER}
        gewaehlt={wahl.gegner}
        text={(w) => t(`spielvarianten.gegner.${w}`)}
        waehle={(gegner) => setze({ gegner })}
        testid="variantengegner"
      />
      {wahl.gegner === "engine" ? (
        <Enginewahl kennung={kennung} wahl={wahl} setze={setze} />
      ) : (
        <p className="hinweis">{t("spielvarianten.menschHinweis")}</p>
      )}
      <label className="schalterzeile">
        <span>{t("spielvarianten.uhr")}</span>
        <input
          type="checkbox"
          role="switch"
          checked={wahl.uhr}
          onChange={(e) => setze({ uhr: e.target.checked })}
        />
      </label>
    </section>
  );
}
