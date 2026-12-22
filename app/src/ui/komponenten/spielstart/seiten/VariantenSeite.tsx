/**
 * Unterseite „Varianten“ von Spielen (Freigabe des Autors 14.12.2026, Teil B): Schachvarianten
 * gegen eigene Variantengegner, Blindschach gegen die Stufen der App.
 *
 * Rolle im Gesamtbild: Kachel auf der Startseite von Spielen (spielseiten.tsx). Oben die Liste der
 * Varianten mit Schloss und Freischaltziel (Variantenliste.tsx), darunter Stärke (vier Stufen,
 * leicht bis sehr stark), Farbe und Uhr, unten „Spielen“. Die Partie läuft im gewohnten
 * Partie-Bildschirm; Varianten mit eigenen Regeln zeigt er schlank (bildschirme/Variantenpartie.tsx).
 * Die Wahl gilt nur auf dieser Seite (keine Vorlieben im Speicher), damit die gewohnte Wahl von
 * Spielen unberührt bleibt.
 * Abhängigkeiten: spiel/variantenstart.ts, spiel/partie.ts, useVariantenfreigabe.ts,
 * useVariantenengineVorab.ts, Variantenliste.tsx, Variantenwahl.tsx, BeginnenKnopf, Navigation.
 */
import { useState } from "react";
import { useNavigation } from "../../../../app/navigationsKontext";
import { t } from "../../../../i18n/sprache";
import { mitLaufender } from "../../../../speicher/partien";
import { aendere, useSpeicher } from "../../../../speicher/speicher";
import { neuePartie } from "../../../../spiel/partie";
import { varianteVon } from "../../../../spiel/varianten/alle";
import {
  farbeDerWahl,
  varianteneinstellung,
  type Farbwahl,
  type Variantenwahl,
} from "../../../../spiel/variantenstart";
import { Kopfzeile } from "../../rahmen/Kopfzeile";
import { BeginnenKnopf } from "../BeginnenKnopf";
import { neueKennung } from "../spielwahl";
import { useVariantenengineVorab } from "../varianten/useVariantenengineVorab";
import { useVariantenfreigabe } from "../varianten/useVariantenfreigabe";
import { Regelerklaerung } from "../varianten/Regelerklaerung";
import { Variantenliste } from "../varianten/Variantenliste";
import { Variantenwahl as Wahlblock } from "../varianten/Variantenwahl";
import { variantenname } from "../varianten/variantentexte";
import "../../../stil/spielvarianten.css";

/** Die Uhr „Mit Uhr“: 10 Minuten, 5 Sekunden je Zug. */
const VARIANTENUHR = { grundzeitMs: 600_000, zuschlagMs: 5_000 } as const;

/** Was die Seite in der Hand hat, außer der Variante. */
interface Seitenwahl {
  readonly gegner: Variantenwahl["gegner"];
  readonly staerke: Variantenwahl["staerke"];
  readonly farbe: Farbwahl;
  readonly uhr: boolean;
}

/** Legt die Partie an (nach dem Laden der Regeln) und öffnet sie; false, wenn es nicht ging. */
async function beginneVariante(wahl: Variantenwahl): Promise<string | null> {
  await varianteVon(wahl.kennung)?.vorbereiten?.();
  const name =
    wahl.gegner === "mensch"
      ? t("spielvarianten.gegner.mensch")
      : t("spielvarianten.gegnername", { staerke: t(`spielvarianten.staerke.${wahl.staerke}`) });
  const einstellung = varianteneinstellung(wahl, Math.random, name);
  const partie = einstellung && neuePartie(einstellung, neueKennung(), new Date().toISOString());
  if (!partie) return null;
  await aendere((d) => ({ ...d, spiel: mitLaufender(d.spiel, partie) }));
  return partie.id;
}

/**
 * Die Seite. Beispiel: Drei-Schach, Mittel, Weiß → Partie gegen den Variantengegner (900);
 * Gegner „Zweiter Spieler“ → beide ziehen am selben Gerät.
 */
export function VariantenSeite() {
  const { navigiere } = useNavigation();
  const laufend = useSpeicher((z) => z.daten.spiel.laufend !== null);
  const freigaben = useVariantenfreigabe();
  const frei = freigaben.filter((f) => f.weg !== "gesperrt").map((f) => f.angabe.kennung);
  const [kennung, setzeKennung] = useState(frei[0] ?? "blind");
  const [wahl, setzeWahl] = useState<Seitenwahl>({
    gegner: "engine",
    staerke: "mittel",
    farbe: "white",
    uhr: false,
  });
  const [fehler, setzeFehler] = useState(false);
  const fairy = frei.some((k) => varianteVon(k)?.engine.engine === "fairy");
  const maerchen = frei.some((k) => varianteVon(k)?.art === "figuren");
  const vorab = useVariantenengineVorab(fairy, maerchen);
  const beginne = () => {
    const ganz: Variantenwahl = {
      kennung,
      gegner: wahl.gegner,
      staerke: wahl.staerke,
      farbe: farbeDerWahl(wahl.farbe, Math.random),
      uhr: wahl.uhr ? VARIANTENUHR : null,
    };
    setzeFehler(false);
    beginneVariante(ganz).then(
      (id) => (id ? navigiere({ bildschirm: "partie", id }) : setzeFehler(true)),
      (grund: unknown) => {
        console.warn("Variantenpartie nicht begonnen", grund);
        setzeFehler(true);
      },
    );
  };
  return (
    <div className="bildschirm bildschirm-spielen spielvarianten" data-testid="spielvarianten">
      <Kopfzeile titel={t("spielvarianten.titel")} zurueckText={t("spielenneu.zurueck")} />
      <p className="hinweis">{t("spielvarianten.einleitung")}</p>
      {vorab === "laedt" && <p className="hinweis">{t("spielvarianten.offline")}</p>}
      {vorab === "fehler" && <p className="hinweis">{t("spielvarianten.offlineFehler")}</p>}
      <Variantenliste freigaben={freigaben} gewaehlt={kennung} waehle={setzeKennung} />
      <Regelerklaerung kennung={kennung} />
      <Wahlblock kennung={kennung} wahl={wahl} setze={(teil) => setzeWahl({ ...wahl, ...teil })} />
      {fehler && <p className="fehlertext">{t("spielvarianten.regelnFehlen")}</p>}
      <BeginnenKnopf
        text={t("spielvarianten.spielen")}
        vorlesen={
          wahl.gegner === "mensch"
            ? t("spielvarianten.spielenZuZweit", { variante: variantenname(kennung) })
            : t("spielvarianten.spielenGegen", {
                variante: variantenname(kennung),
                staerke: t(`spielvarianten.staerke.${wahl.staerke}`),
              })
        }
        gross
        laufend={laufend}
        moeglich={frei.includes(kennung)}
        hinweis={null}
        beiBeginn={beginne}
      />
    </div>
  );
}
