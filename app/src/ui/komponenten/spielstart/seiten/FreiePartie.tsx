/**
 * Unterseite „Freie Partie“ (Entwurf J3): Mensch gegen Mensch am selben Gerät, Stellung aufbauen
 * (Editor) und eigene Stellung (FEN).
 *
 * Rolle im Gesamtbild: Vorher der Schalter „Engine | Mensch“ über der Gegnerwahl und die Karte
 * der Startstellung am Ende des Bildschirms. Seit dem 22.12.2026 ist „Mensch“ beim Öffnen
 * eingeschaltet, weil die Kachel „Mensch gegen Mensch“ verspricht (App-Prüfung). Mit einer eigenen
 * Stellung geht der Schalter von selbst aus: Die spielt man meist gegen die Engine. Wer ihn
 * antippt, hat das letzte Wort. Er gilt nur auf dieser Seite und kommt erst mit dem Beginn der
 * Partie in die Vorlieben. Ohne „Mensch“ spielt der zuletzt
 * gewählte Gegner (Bot oder eigene Stufe) aus der Stellung; eine aufgebaute Stellung zählt nicht
 * für die Wertung (die Zeile „Gegner ›“ wechselt ihn hier, Wunsch des Autors, 1.1.2027), aus ihr gibt es auch „Ohne Uhr“ (Blatt „Partie einstellen“).
 * Abhängigkeiten: Unterseite, Startstellung, spielwahl.ts, spiel/partie.ts, engine/gegner.ts,
 * engine/gruppe.ts, i18n, lucide-react.
 */
import { Users } from "lucide-react";
import { useState } from "react";
import { gegnerVon } from "../../../../engine/gegner";
import { istGruppe } from "../../../../engine/gruppe";
import { t } from "../../../../i18n/sprache";
import { spielbar } from "../../../../spiel/partie";
import { useSpeicher } from "../../../../speicher/speicher";
import { MitInfoblase } from "../../bausteine/Infoblase";
import { Blatt } from "../Blatt";
import { Ersatzhinweis } from "../Ersatzhinweis";
import { Gegnerteil, Gegnerzeile } from "../Gegnerteil";
import { Startstellung } from "../Startstellung";
import { Unterseite } from "../Unterseite";
import { GRUNDSTELLUNG } from "../spielwahl";
import { abgeleitet, useSpielwahl, type Spielwahl } from "../useSpielwahl";
import type { Startgegner } from "../startangaben";

/** Größe des Zeichens am Schalter (Bildpunkte). */
const ZEICHEN = 20;

/** Die Seite. Beispiel: geöffnet → „Mensch · Spielen“; Matt mit der Dame aufgebaut → „Tom · Spielen“. */
export function FreiePartie({ startFen, abbildung }: { startFen?: string; abbildung?: string }) {
  const roh = useSpielwahl(startFen, abbildung);
  const eigene = useSpeicher((z) => z.daten.spiel.eigeneGegner);
  const [gewaehlt, setzeMensch] = useState<boolean | null>(null);
  const [gegnerOffen, setzeGegnerOffen] = useState(false);
  // Wer einen Gegner der App wählt, spielt nicht mehr zu zweit: Der Schalter folgt der Wahl.
  const sw: Spielwahl = {
    ...roh,
    setze: (wahl) => {
      if (wahl.vorlieben.gegner === "engine") setzeMensch(false);
      roh.setze(wahl);
    },
  };
  const mensch = gewaehlt ?? sw.fen === GRUNDSTELLUNG;
  const gemerkt = sw.wahl.vorlieben;
  const v = { ...gemerkt, gegner: mensch ? ("mensch" as const) : ("engine" as const) };
  const bekannt =
    gegnerVon(v.bot) !== null || istGruppe(v.bot) || eigene.some((g) => g.kennung === v.bot);
  const art: Startgegner = mensch ? "mensch" : bekannt ? "bot" : "stufe";
  const seite = abgeleitet(sw, bekannt || mensch ? v : { ...v, bot: null });
  return (
    <Unterseite
      titel={t("spielenneu.seite.frei.titel")}
      kennung="frei"
      sw={seite}
      art={art}
      moeglich={spielbar(sw.fen)}
      mitGegner
      kinder={
        <>
          <section className="karte" data-tour="spielen-gegnerart">
            <MitInfoblase
              zeile={
                <label className="schalterzeile spielen-mensch">
                  <Users size={ZEICHEN} aria-hidden="true" />
                  <span>{t("spielen.gegner.mensch")}</span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={mensch}
                    onChange={(e) => setzeMensch(e.target.checked)}
                  />
                </label>
              }
              thema={t("spielen.gegner.mensch")}
              erklaerung={
                <p>{t(mensch ? "spielenneu.seite.frei.mensch" : "spielenneu.seite.frei.engine")}</p>
              }
            />
            {!mensch && <Gegnerzeile sw={seite} beiTipp={() => setzeGegnerOffen(true)} />}
            <Ersatzhinweis fen={sw.fen} mensch={mensch} />
          </section>
          <Startstellung fen={sw.fen} abbildung={sw.abbildung} setzeFen={sw.uebernimm} />
          <Blatt
            titel={t("spielen.gegnerwahl.titel")}
            offen={gegnerOffen}
            schliessen={() => setzeGegnerOffen(false)}
            testid="gegnerwahl"
            kinder={<Gegnerteil sw={seite} fertig={() => setzeGegnerOffen(false)} />}
          />
          {!spielbar(sw.fen) && <p className="fehlertext">{t("spielen.nichtSpielbar")}</p>}
        </>
      }
    />
  );
}
