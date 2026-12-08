/**
 * Karte „Monatsturnier · Dezember“ (Wunsch des Autors, 6.12.2026): Stand („2 von 5 gespielt,
 * Platz 3“), der nächste Gegner mit Porträt und Farbe und der Knopf „Nächste Partie“; läuft die
 * Turnierpartie, „Weiterspielen“; nach dem Abschluss der Endplatz.
 *
 * Rolle im Gesamtbild: Steht auf der Startseite von „Spielen“ unter der Rivalenkarte, sobald der
 * Leser für diesen Monat angemeldet ist, und oben auf der Seite „Monatsturnier“
 * (TurnierSeite.tsx, dort ohne Link zur Tabelle). Der Knopf ist der BeginnenKnopf von „Spielen“:
 * Läuft schon eine andere Partie, fragt er erst, ob sie ersetzt werden soll.
 * Abhängigkeiten: training/monatsturnier.ts, training/turniertabelle.ts, useTurnierpartie.ts,
 * BeginnenKnopf, GegnerBild, turnierangaben.ts, Navigation, Speicher, i18n, Stil turnier.css.
 */
import { useNavigation } from "../../../app/navigationsKontext";
import { t } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import {
  farbeGegen,
  istAbgeschlossen,
  offeneGegner,
  type Monatsturnier,
} from "../../../training/monatsturnier";
import { turnierDesMonats } from "../../../training/turnierfolge";
import { zeitartname } from "../bausteine/zeitartzeichen";
import { GegnerBild } from "../gegner/GegnerBild";
import { BeginnenKnopf } from "../spielstart/BeginnenKnopf";
import { monatsname, standText, teilnehmername, TURNIERSEITE } from "./turnierangaben";
import { useTurnierpartie } from "./useTurnierpartie";
import "../../stil/turnier.css";

/** Der nächste Gegner mit Porträt, Farbe und Knopf; läuft die Partie, „Weiterspielen“. */
function NaechstePartie({ turnier }: { turnier: Monatsturnier }) {
  const { navigiere } = useNavigation();
  const laufend = useSpeicher((z) => z.daten.spiel.laufend);
  const spiele = useTurnierpartie(turnier);
  if (turnier.laeuft && laufend?.id === turnier.laeuft.partieId) {
    const id = turnier.laeuft.partieId;
    return (
      <button
        type="button"
        className="knopf-haupt"
        data-testid="turnier-weiter"
        onClick={() => navigiere({ bildschirm: "partie", id })}
      >
        {t("turnier.weiterspielen", { name: teilnehmername(turnier.laeuft.bot) })}
      </button>
    );
  }
  const bot = offeneGegner(turnier)[0];
  if (!bot) return null;
  const farbe = t(farbeGegen(turnier, bot) === "white" ? "turnier.weiss" : "turnier.schwarz");
  return (
    <>
      <div className="turnier-gegner">
        <GegnerBild bot={bot} eigene={[]} name={teilnehmername(bot)} />
        <p>
          {t("turnier.naechster", { name: teilnehmername(bot), farbe })}
          <span className="turnier-leise">{t("turnier.hinweisAbbruch")}</span>
        </p>
      </div>
      <BeginnenKnopf
        text={t("turnier.naechstePartie")}
        vorlesen={t("turnier.naechstePartieGegen", { name: teilnehmername(bot) })}
        laufend={laufend !== null}
        moeglich
        hinweis={null}
        beiBeginn={() => spiele(bot)}
      />
    </>
  );
}

/**
 * Die Karte. `mitTabelle`: Link „Tabelle und Paarungen“ (auf der Startseite von „Spielen“).
 * Beispiel: Dezember, zwei Partien → „Monatsturnier · Dezember“, „2 von 5 gespielt · Platz 3“.
 */
export function Turnierkarte({
  turnier,
  mitTabelle = true,
}: {
  turnier: Monatsturnier;
  mitTabelle?: boolean;
}) {
  const { navigiere } = useNavigation();
  const jetzt = new Date();
  const fertig = istAbgeschlossen(turnier, jetzt);
  return (
    <section className="karte turnierkarte" data-testid="turnierkarte" data-tour="spielen-turnier">
      <h2 className="karte-titel">
        {t("turnier.titelMonat", { monat: monatsname(turnier.monat) })}
      </h2>
      <p className="turnier-stand" data-testid="turnier-stand">
        <strong>{standText(turnier, jetzt)}</strong>
        <span className="turnier-leise">{zeitartname(turnier.tempo)}</span>
      </p>
      {fertig ? <p>{t("turnier.fertig")}</p> : <NaechstePartie turnier={turnier} />}
      {mitTabelle ? (
        <button
          type="button"
          className="knopf-link"
          data-testid="turnier-zur-tabelle"
          onClick={() => navigiere({ bildschirm: "spielen", seite: TURNIERSEITE })}
        >
          {t("turnier.zurTabelle")}
        </button>
      ) : null}
    </section>
  );
}

/** Die Karte für die Startseite von „Spielen“: nur mit einem Turnier in diesem Monat. */
export function TurnierkarteDesMonats() {
  const daten = useSpeicher((z) => z.daten);
  const turnier = turnierDesMonats(daten, new Date());
  return turnier ? <Turnierkarte turnier={turnier} /> : null;
}
