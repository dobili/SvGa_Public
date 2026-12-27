/**
 * Variantenpartie der App (Freigabe des Autors 14.12.2026, Teil B): Drei-Schach, Atomschach,
 * König der Hügel, Königsrennen, Räuberschach, Schach960, Falke und Bison, Drache gegen den
 * Variantengegner, schlank: Uhr, Brett mit den Zusätzen der Variante, Status mit Aufgeben, am
 * Ende das Ergebnis und „Noch eine Partie“.
 *
 * Warum ein eigener Bildschirm: Der Partie-Bildschirm rechnet Zugliste, Werkzeuge, Rückblick und
 * Auswertung mit den Regeln des gewöhnlichen Schachs; Varianten zählen nicht und werden nicht
 * besprochen (Teil D). Blindschach spielt gewöhnliches Schach und bleibt im Partie-Bildschirm (die
 * Figuren blendet der Rahmen aus, app/App.tsx). Die Spielhülle des Abenteuers zeigt dieselben
 * Zusätze (spiel/varianten/variantenbrett.ts). Märchenfiguren brauchen ihre Regeln (ffish), bevor
 * usePartie die Stellung rechnet; deshalb wartet das Brett auf useVariantenbereit.
 * Abhängigkeiten: usePartie, useLeserzug, useVariantenbereit, Brettbereich, Partiestatus,
 * Ergebnisblende, Partieuhr, spiel/varianten/variantenbrett.ts, spiel/appvariante.ts, i18n.
 */
import { useMemo } from "react";
import { useNavigation } from "../../app/navigationsKontext";
import { t } from "../../i18n/sprache";
import { zugFelder } from "../../schach/weiterspielen";
import { findePartie } from "../../speicher/partien";
import { useSpeicher } from "../../speicher/speicher";
import { varianteDerEinstellung } from "../../spiel/appvariante";
import {
  leserAmZug,
  stellungen,
  varianteDer,
  type Partie as Partiedaten,
} from "../../spiel/partie";
import {
  freierLetzterZug,
  tascheAus,
  variantenmarken,
  variantenstellung,
  variantenzaehler,
} from "../../spiel/varianten/variantenbrett";
import { BLINDSCHACH } from "../../spiel/variantenstart";
import { Brettbereich } from "../komponenten/brettbedienung/Brettbereich";
import { Ergebnisblende } from "../komponenten/partie/Ergebnisblende";
import { kurzergebnis } from "../komponenten/partie/partietexte";
import { Partiestatus } from "../komponenten/partie/Partiestatus";
import { Stellenuhr } from "../komponenten/partie/Partieuhr";
import { usePartie, type Partiesteuerung } from "../komponenten/partie/usePartie";
import { useLeserzug } from "../komponenten/partie/useLeserzug";
import { useVariantenbereit } from "../komponenten/partie/useVariantenbereit";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import { endeschluessel } from "../../spiel/varianten/variantenende";
import { variantenname, variantentext } from "../komponenten/spielstart/varianten/variantentexte";
import { Regelerklaerung } from "../komponenten/spielstart/varianten/Regelerklaerung";
import { Partie } from "./Partie";

/** Die Seite der Uhr über dem Brett: die des Gegners. */
function gegenseite(partie: Partiedaten) {
  return partie.einstellung.eigeneFarbe === "white" ? "black" : "white";
}

/** Die Zeile über dem Brett: Zähler (Drei-Schach) und Tasche (Märchenfiguren). */
function Zusatzzeilen({ variante, fen }: { variante: string; fen: string }) {
  const zaehler = variantenzaehler(variante, fen);
  const tasche = tascheAus(fen);
  const figuren = (buchstaben: string) =>
    [...buchstaben.toUpperCase()]
      .map((b) => variantentext(`spielvarianten.taschenfigur.${b}`) || b)
      .join(", ") || t("spielvarianten.leer");
  if (!zaehler && !tasche) return null;
  return (
    <div data-tour="variantenpartie-zusatz">
      {zaehler && (
        <p className="variantenpartie-zeile" data-testid="variantenzaehler">
          {variantentext(zaehler.text, zaehler.werte)}
        </p>
      )}
      {tasche && (
        <p className="variantenpartie-zeile" data-testid="variantentasche">
          {t("spielvarianten.tasche", {
            weiss: figuren(tasche.weiss),
            schwarz: figuren(tasche.schwarz),
          })}
        </p>
      )}
    </div>
  );
}

/** Ergebnis und „Noch eine Partie“ nach dem Ende. */
function Abschluss({ partie }: { partie: Partiedaten }) {
  const { navigiere } = useNavigation();
  const ende = partie.ende;
  if (!ende) return null;
  const grund = variantentext(endeschluessel(partie) ?? "");
  return (
    <section className="karte" data-testid="variantenergebnis" data-tour="variantenpartie-ergebnis">
      {grund && <p className="variantenpartie-zeile">{grund}</p>}
      <p>{kurzergebnis(partie)}</p>
      <button
        type="button"
        className="knopf-haupt"
        onClick={() => navigiere({ bildschirm: "spielen", seite: "varianten" })}
      >
        {t("spielvarianten.nochmal")}
      </button>
    </section>
  );
}

/** Brett, Uhren und Status, sobald die Regeln geladen sind. */
function Spielfeld({ s, partie }: { s: Partiesteuerung; partie: Partiedaten }) {
  const variante = varianteDer(partie) ?? "";
  const stellung = useMemo(() => variantenstellung(s.fen, variante), [s.fen, variante]);
  const alle = useMemo(() => stellungen(partie), [partie]);
  const anzahl = partie.zuege.length;
  const vorher = anzahl > 0 ? (alle[anzahl - 1] ?? null) : null;
  const san = partie.zuege[anzahl - 1]?.san ?? "";
  const letzter = vorher
    ? (zugFelder(vorher, san) ?? freierLetzterZug(variante, vorher, san))
    : null;
  const bedienung = useLeserzug(s, s.fen, false);
  if (!stellung.ok) return <p className="fehlertext">{stellung.fehler}</p>;
  const amZug = leserAmZug(partie) && !partie.ende;
  const uhr = (farbe: "white" | "black") =>
    partie.uhr ? (
      <Stellenuhr partie={partie} farbe={farbe} stelle={anzahl} jetztMs={s.jetztMs} />
    ) : null;
  return (
    <>
      <Zusatzzeilen variante={variante} fen={s.fen} />
      {uhr(gegenseite(partie))}
      <Brettbereich
        stellung={stellung.wert}
        markierungen={variantenmarken(variante, s.fen, vorher, letzter?.von ?? null)}
        letzterZug={letzter}
        bedienung={
          amZug ? bedienung : { ...bedienung, ziele: [], beiFeld: () => undefined, ziehen: null }
        }
        beschriftung={variantenname(variante)}
        anfangsGedreht={partie.einstellung.eigeneFarbe === "black"}
        tour="variantenpartie-brett"
        ueberlagerung={<Ergebnisblende partie={partie} />}
      />
      {uhr(partie.einstellung.eigeneFarbe)}
      <Partiestatus s={s} partie={partie} ruhig={false} />
      <Abschluss partie={partie} />
      <Regelerklaerung kennung={variante} />
    </>
  );
}

/** Rechnet die Partie erst, wenn die Regeln da sind (Märchenfiguren). */
function BereitesSpielfeld({ id }: { id: string }) {
  const s = usePartie(id);
  return s.partie ? <Spielfeld s={s} partie={s.partie} /> : null;
}

/** Der Bildschirm einer Variantenpartie. */
function Variantenpartie({ id, kennung }: { id: string; kennung: string }) {
  const bereit = useVariantenbereit(kennung);
  return (
    <div className="bildschirm bildschirm-partie variantenpartie" data-testid="partie">
      <Kopfzeile titel={variantenname(kennung)} zurueckText={t("partie.zurueck")} />
      <p className="hinweis">{t("spielvarianten.zaehltNicht")}</p>
      {bereit === "laedt" && <p className="lade">{t("spielvarianten.laedt")}</p>}
      {bereit === "fehler" && <p className="fehlertext">{t("spielvarianten.regelnFehlen")}</p>}
      {bereit === "bereit" && <BereitesSpielfeld id={id} />}
    </div>
  );
}

/**
 * Der Partie-Bildschirm der App: Variantenpartien (außer Blindschach) schlank, alle anderen wie
 * bisher. Beispiel: Partie mit Variante „dreischach“ → Variantenpartie; ohne Variante → Partie.
 */
export function PartieOderVariante({ id }: { id: string }) {
  const kennung = useSpeicher((z) => {
    const partie = findePartie(z.daten.spiel, id);
    return partie ? varianteDerEinstellung(partie.einstellung) : undefined;
  });
  if (kennung && kennung !== BLINDSCHACH) return <Variantenpartie id={id} kennung={kennung} />;
  return <Partie id={id} />;
}
