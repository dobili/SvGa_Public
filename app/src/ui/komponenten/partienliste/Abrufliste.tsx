/**
 * Die geholten Partien von Lichess oder Chess.com zum Auswählen (Funktion E, 5.12.2026).
 *
 * Rolle im Gesamtbild: Teil von PartienAbruf.tsx. Je Partie eine Zeile mit Haken: Gegner,
 * Ergebnis, Datum, Bedenkzeit, Farbe. „Alle wählen“, dann „Übernehmen (n)“. Übernommen wird über
 * denselben Weg wie beim PGN-Import (speicher/partien.ts, legeAb): ungewertet, beendet, mit
 * Auswertung und Buchbezug beim Öffnen. Eine einzelne Partie öffnet gleich den Partie-Bildschirm;
 * mehrere bleiben in der Liste darunter. Partien, die schon im Speicher liegen (gleiche Kennung der
 * Plattform), sind grau und nicht wählbar; zweimal holen legt nichts doppelt ab.
 * Bildschirmleser: eine Gruppe mit Überschrift, jede Zeile ein beschrifteter Haken, Meldungen als
 * Status.
 * Abhängigkeiten: spiel/abrufpartien.ts, speicher, Navigation, i18n.
 */
import { useMemo, useState } from "react";
import { useNavigation } from "../../../app/navigationsKontext";
import { t, tZahl } from "../../../i18n/sprache";
import type { Abrufliste, Abrufpartie } from "../../../spiel/abrufpartien";
import { legeAb, MAX_PARTIEN } from "../../../speicher/partien";
import { aendere, useSpeicher } from "../../../speicher/speicher";
import { angaben } from "./abruftexte";

/**
 * Die Zahl der übersprungenen Partien in Worten, je Art ein Satz („2 Partien in Varianten (etwa
 * Chess960) übersprungen.“). Auch unter der Meldung „keine Partien“, damit der Leser weiß, warum.
 */
export function Uebersprungen({ liste }: { liste: Abrufliste }) {
  const { varianten, sonstige } = liste.uebersprungen;
  if (varianten === 0 && sonstige === 0) return null;
  return (
    <p className="hinweis klein" data-testid="abruf-uebersprungen">
      {varianten > 0 && tZahl("spielen.abruf.varianten", varianten, { anzahl: varianten })}{" "}
      {sonstige > 0 && tZahl("spielen.abruf.sonstige", sonstige, { anzahl: sonstige })}
    </p>
  );
}

/** Eine Zeile mit Haken; schon gespeicherte Partien sind nicht wählbar. */
function Zeile(props: {
  partie: Abrufpartie;
  vorhanden: boolean;
  gewaehlt: boolean;
  umschalten: () => void;
}) {
  const { partie, vorhanden, gewaehlt, umschalten } = props;
  return (
    <li className={vorhanden ? "abrufzeile vorhanden" : "abrufzeile"}>
      <label>
        <input
          type="checkbox"
          checked={vorhanden || gewaehlt}
          disabled={vorhanden}
          onChange={umschalten}
        />
        <span className="abrufzeile-text">
          <span className="abrufzeile-gegner">
            {t("spielen.abruf.gegner", { gegner: partie.gegner })}
          </span>
          <span className="abrufzeile-angaben">
            {angaben(partie)}
            {vorhanden && ` · ${t("spielen.abruf.schon")}`}
          </span>
        </span>
      </label>
    </li>
  );
}

/**
 * Hinweis, wenn die Auswahl ältere Partien über die Grenze drängt (speicher/partien.ts,
 * MAX_PARTIEN). Warum: Wer 20 Partien auf einmal holt, soll nicht still seine eigenen alten
 * Partien samt Auswertung verlieren.
 * Beispiel: 45 gespeichert, 10 gewählt → „Dafür fallen 5 ältere weg“.
 */
function Grenzhinweis({ gespeichert, gewaehlt }: { gespeichert: number; gewaehlt: number }) {
  const weg = gespeichert + gewaehlt - MAX_PARTIEN;
  if (gewaehlt === 0 || weg <= 0) return null;
  return (
    <p className="hinweis klein" data-testid="abruf-grenze">
      {tZahl("spielen.abruf.grenze", weg, { anzahl: weg, grenze: MAX_PARTIEN })}
    </p>
  );
}

/** Speichert die gewählten Partien, älteste zuerst, damit die neueste vorn liegt. */
function speichere(partien: readonly Abrufpartie[]): Promise<boolean> {
  const reihenfolge = [...partien].reverse();
  return aendere((d) => ({
    ...d,
    spiel: reihenfolge.reduce((stand, p) => legeAb(stand, p.partie), d.spiel),
  }));
}

/**
 * Die Liste der geholten Partien mit Auswahl und „Übernehmen“.
 * Eingaben: die gelesene Liste und der Name der Plattform für die Überschrift.
 */
export function Abrufliste({ liste, plattform }: { liste: Abrufliste; plattform: string }) {
  const { navigiere } = useNavigation();
  const gespeichert = useSpeicher((z) => z.daten.spiel.partien);
  const vorhanden = useMemo(() => new Set(gespeichert.map((e) => e.partie.id)), [gespeichert]);
  const waehlbar = liste.partien.filter((p) => !vorhanden.has(p.id));
  const [gewaehlt, setzeGewaehlt] = useState<ReadonlySet<string>>(new Set());
  const [meldung, setzeMeldung] = useState<string | null>(null);
  const [laeuft, setzeLaeuft] = useState(false);
  const auswahl = waehlbar.filter((p) => gewaehlt.has(p.id));
  const alleGewaehlt = waehlbar.length > 0 && auswahl.length === waehlbar.length;
  const umschalten = (id: string) => {
    const neu = new Set(gewaehlt);
    if (!neu.delete(id)) neu.add(id);
    setzeGewaehlt(neu);
    setzeMeldung(null);
  };
  const uebernehmen = () => {
    if (laeuft || auswahl.length === 0) return;
    setzeLaeuft(true);
    speichere(auswahl)
      .then(() => {
        const [einzige] = auswahl;
        if (auswahl.length === 1 && einzige) {
          navigiere({ bildschirm: "partie", id: einzige.id });
          return;
        }
        setzeMeldung(
          tZahl("spielen.abruf.uebernommen", auswahl.length, { anzahl: auswahl.length }),
        );
        setzeGewaehlt(new Set());
      })
      .catch((grund: unknown) => {
        console.error("Geholte Partien nicht gespeichert:", grund);
        setzeMeldung(t("spielen.abruf.speicherfehler"));
      })
      .finally(() => setzeLaeuft(false));
  };
  return (
    <fieldset className="abrufliste" data-testid="abrufliste">
      <legend className="einstellung-name">{t("spielen.abruf.liste", { plattform })}</legend>
      <Uebersprungen liste={liste} />
      {waehlbar.length > 1 && (
        <button
          type="button"
          className="knopf-link"
          onClick={() => setzeGewaehlt(new Set(alleGewaehlt ? [] : waehlbar.map((p) => p.id)))}
        >
          {t(alleGewaehlt ? "spielen.abruf.keine" : "spielen.abruf.alle")}
        </button>
      )}
      <ul className="abrufzeilen">
        {liste.partien.map((p) => (
          <Zeile
            key={p.id}
            partie={p}
            vorhanden={vorhanden.has(p.id)}
            gewaehlt={gewaehlt.has(p.id)}
            umschalten={() => umschalten(p.id)}
          />
        ))}
      </ul>
      {meldung && (
        <p className="hinweis" role="status">
          {meldung}
        </p>
      )}
      <Grenzhinweis gespeichert={gespeichert.length} gewaehlt={auswahl.length} />
      <button
        type="button"
        className="knopf-haupt"
        disabled={auswahl.length === 0 || laeuft}
        onClick={uebernehmen}
      >
        {t("spielen.abruf.uebernehmen", { anzahl: auswahl.length })}
      </button>
    </fieldset>
  );
}
