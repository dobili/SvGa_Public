/**
 * „Nochmal versuchen“: Brett mit der Stellung vor einem eigenen Fehler, der Leser zieht selbst
 * (Empfehlung Q5-1a, vom Autor zum Bauen freigegeben; Vorbild „Retry“ bei chess.com, aber mit einem
 * Hinweis aus der Denkroutine des Buches statt einer KI).
 *
 * Rolle im Gesamtbild: Öffnet sich unter der Zeitleiste (Auswertung.tsx), wenn der Leser auf einer
 * Fehler-, Patzer- oder Verpasst-Karte „Nochmal versuchen“ tippt. Ein Zug, der höchstens so viel
 * schwächer ist wie „gleichwertig“ erlaubt, gilt als gefunden (goldener Pfeil). Nach dem ersten
 * Fehlversuch kommt ein Hinweis passend zur Finde-Kategorie des besseren Zuges (F1 bis F10) mit
 * Fundstelle, nach dem zweiten die Lösung mit goldenem Pfeil. Die gespielte Partie bleibt, wie sie
 * war: Nichts hier ändert Züge, Werte oder den Speicher.
 * Regel: Kapitel 12, Denkroutine; die Hinweise je Kategorie mit ihrem Kapitel (nochmal.ts).
 * Abhängigkeiten: nochmal.ts, useNochmal.ts, buchzeilen.ts (Finde-Kategorie), brettbedienung,
 * schach/weiterspielen.ts, i18n.
 */
import { useEffect, useMemo, useRef } from "react";
import { sprache, t } from "../../../i18n/sprache";
import { sanInSprache } from "../../../schach/notation";
import { stellungAusFen, type Rolle } from "../../../schach/stellung";
import { spieleZug } from "../../../schach/weiterspielen";
import type { Findekennung } from "../../../spiel/buchbezug";
import { WARUM_KLASSEN } from "../../../spiel/buchzuege";
import type { Zugurteil } from "../../../spiel/auswertung";
import { Brettbereich } from "../brettbedienung/Brettbereich";
import { useBrettbedienung } from "../brettbedienung/useBrettbedienung";
import { useBuchzeilen, type Buchzeile } from "./buchzeilen";
import type { Darstellungsgrund } from "./momentdarstellung";
import { nochmalhinweis, nochmalpfeile, type Nochmalaufgabe, type Nochmalstand } from "./nochmal";
import { gleiten } from "./useWischreihe";
import { useNochmal } from "./useNochmal";

const KEINE_WAHL = () => undefined;

/** Die Finde-Kategorie einer Zeile (F1 bis F10), sonst null. */
function findekennung(zeile: Buchzeile | null): Findekennung | null {
  const kennung = zeile?.kennung ?? null;
  return kennung?.startsWith("F") ? (kennung as Findekennung) : null;
}

/** Ein Zug in der Sprache des Lesers. */
function inSprache(san: string): string {
  return sanInSprache(san, sprache());
}

/** Der Hinweis aus der Denkroutine mit Fundstelle. */
function Hinweis({ kennung }: { kennung: Findekennung | null }) {
  const hinweis = nochmalhinweis(kennung);
  return (
    <p className="nochmal-hinweis" data-testid="nochmal-hinweis" data-kennung={kennung ?? ""}>
      <b>{t("nochmal.hinweisTitel")}</b> {t(hinweis.text)}{" "}
      {t("buchbezug.fundstelle", { quelle: t(hinweis.quelle) })}
    </p>
  );
}

/** Die Meldung unter dem Brett zum Stand des Versuchs. */
function Meldung({ aufgabe, stand }: { aufgabe: Nochmalaufgabe; stand: Nochmalstand }) {
  const eigen = inSprache(stand.letzter ?? "");
  const bester = inSprache(aufgabe.besterSan);
  if (stand.art === "rechnet") return <p className="hinweis">{t("nochmal.rechnet")}</p>;
  if (stand.art === "gefunden") {
    const gleich = stand.letzter === aufgabe.besterSan;
    return (
      <p className="meldung gut" role="status" data-testid="nochmal-gefunden">
        {gleich ? t("nochmal.gefundenBester", { eigen }) : t("nochmal.gefunden", { eigen, bester })}
      </p>
    );
  }
  if (stand.art === "loesung") {
    return (
      <p className="meldung schlecht" role="status" data-testid="nochmal-loesung">
        {t("nochmal.loesung", { eigen, bester })}
      </p>
    );
  }
  if (stand.unpruefbar) return <p className="hinweis">{t("nochmal.unpruefbar", { eigen })}</p>;
  if (stand.fehlversuche > 0) {
    return (
      <p className="meldung schlecht" role="status" data-testid="nochmal-falsch">
        {t("nochmal.falsch", { eigen })}
      </p>
    );
  }
  return null;
}

/** Eingaben des Versuchs. */
interface NochmalEigenschaften {
  aufgabe: Nochmalaufgabe;
  grund: Darstellungsgrund;
  /** Titel des Fehlers mit Zeichen, etwa „12. O-O-O??“. */
  titel: string;
  beiSchliessen: () => void;
}

/**
 * Das Brett zum Versuch mit Auftrag, Meldung, Hinweis und den Knöpfen „Noch einmal“ und
 * „Schließen“. Beispiel: 12. O-O-O?? → „Finde einen besseren Zug als 12. O-O-O??“; zweimal
 * O-O-O → Lösung 12. Lxd7+ mit goldenem Pfeil.
 */
export function Nochmalversuch({ aufgabe, grund, titel, beiSchliessen }: NochmalEigenschaften) {
  const s = useNochmal(aufgabe);
  const urteil: Zugurteil | null = useMemo(
    () => grund.urteile.find((u) => u.index === aufgabe.index) ?? null,
    [grund.urteile, aufgabe.index],
  );
  const kennung = findekennung(useBuchzeilen(grund.eintrag, urteil, WARUM_KLASSEN).finde);
  const spiele = (von: string, nach: string, umwandlung?: Rolle) => {
    if (!s.ziehbar) return "ungueltig" as const;
    const versuch = spieleZug(aufgabe.fen, von, nach, umwandlung);
    if (versuch.art === "gespielt") s.ziehe(versuch.san);
    return versuch.art;
  };
  const bedienung = useBrettbedienung(
    { fen: aufgabe.fen, spiele },
    s.ziehbar ? "ziehen" : null,
    KEINE_WAHL,
  );
  const stellung = useMemo(() => stellungAusFen(aufgabe.fen), [aufgabe.fen]);
  const bereich = useRef<HTMLElement>(null);
  useEffect(() => {
    bereich.current?.scrollIntoView?.({ block: "start", behavior: gleiten() });
  }, []);
  if (!stellung.ok) return null;
  const fertig = s.stand.art === "gefunden" || s.stand.art === "loesung";
  const mitHinweis = s.stand.fehlversuche > 0 && s.stand.art !== "gefunden";
  return (
    <section
      ref={bereich}
      className="karte nochmal"
      data-testid="nochmal"
      aria-label={t("nochmal.titel")}
    >
      <h3 className="zeitleiste-titel">{t("nochmal.titel")}</h3>
      <p className="zeitleiste-text">{t("nochmal.auftrag", { zug: titel })}</p>
      <Brettbereich
        stellung={stellung.wert}
        markierungen={nochmalpfeile(aufgabe, s.stand)}
        letzterZug={null}
        bedienung={bedienung}
        beschriftung={t("nochmal.brett", { zug: titel })}
        anfangsGedreht={stellung.wert.amZug === "black"}
      />
      <Meldung aufgabe={aufgabe} stand={s.stand} />
      {mitHinweis && <Hinweis kennung={kennung} />}
      <p className="zeitleiste-zusatz">{t("nochmal.partieBleibt")}</p>
      <div className="zeitleiste-fuss">
        {(fertig || s.stand.fehlversuche > 0) && (
          <button type="button" className="zeitleiste-sprung" onClick={s.neu}>
            {t("nochmal.vonVorn")}
          </button>
        )}
        <button type="button" className="zeitleiste-sprung" onClick={beiSchliessen}>
          {t("nochmal.schliessen")}
        </button>
      </div>
    </section>
  );
}
