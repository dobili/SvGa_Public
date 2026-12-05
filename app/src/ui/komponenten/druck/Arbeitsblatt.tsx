/**
 * Das Arbeitsblatt selbst: Seiten mit Diagrammen und Aufgaben, am Ende die Lösungsseite.
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“. Auf dem Bildschirm ist es die Vorschau, beim
 * Drucken das Einzige, was zu sehen ist (druck.css blendet mit @media print alles andere aus).
 * Jede Seite trägt höchstens so viele Diagramme wie gewählt und endet mit einem Seitenumbruch;
 * unten auf jeder Seite steht die Quelle (Buchtitel und Adresse der App, bei Lichess-Aufgaben
 * auch deren Lizenz). Gedruckt wird nur, was die App ohnehin zeigt.
 * Abhängigkeiten: druck/arbeitsblatt.ts, druck/druckwahl.ts, Druckbrett, i18n.
 */
import type { Blattaufgabe, Druckteil } from "../../../druck/arbeitsblatt";
import { aufSeiten, spaltenJeSeite, type Druckwahl } from "../../../druck/druckwahl";
import { t } from "../../../i18n/sprache";
import { Druckbrett } from "./Druckbrett";
import { aufgabenkopf } from "./drucktexte";

/** Druckteile als Text mit fett, kursiv und Zeilenumbrüchen. */
export function Drucktext({ teile }: { teile: readonly Druckteil[] }) {
  return teile.map((teil, index) => {
    if (teil.art === "umbruch") return <br key={index} />;
    if (teil.stil === "fett") return <strong key={index}>{teil.text}</strong>;
    if (teil.stil === "kursiv") return <em key={index}>{teil.text}</em>;
    return <span key={index}>{teil.text}</span>;
  });
}

/** Eine Aufgabe im Raster: Kopf, Diagramm, Seite am Zug und Aufgabentext. */
function Aufgabe({ nummer, aufgabe }: { nummer: number; aufgabe: Blattaufgabe }) {
  const kopf = aufgabenkopf(nummer, aufgabe);
  return (
    <li className="druckaufgabe" data-testid="druckaufgabe">
      <p className="druckaufgabe-kopf">{kopf}</p>
      {aufgabe.stellung && (
        <Druckbrett stellung={aufgabe.stellung} amZug={aufgabe.amZug} beschriftung={kopf} />
      )}
      <p className="druckaufgabe-text">
        {aufgabe.stellung && <strong>{t(`abbildung.amZug.${aufgabe.amZug}`)}. </strong>}
        {aufgabe.art === "taktik" && t("druck.taktikAufgabe")}
        <Drucktext teile={aufgabe.aufgabe} />
      </p>
    </li>
  );
}

/** Unten auf jeder Seite: Buchtitel und Quelle, bei Lichess-Aufgaben auch deren Lizenz. */
function Quelle({ lichess }: { lichess: boolean }) {
  return (
    <footer className="druckquelle" data-testid="druckquelle">
      {t("druck.quellenzeile")}
      {lichess && ` ${t("druck.quellenzeileLichess")}`}
    </footer>
  );
}

/**
 * Stichwort hinter einer Lösung: das Motiv, sonst das Mattbild (Thema „Mattbilder“), sonst nichts.
 * Beispiel: Spieß → „(Spieß)“, Grundreihenmatt ohne Motiv → „(Grundreihenmatt)“.
 */
function stichwort(aufgabe: Blattaufgabe): string | null {
  if (aufgabe.motiv) return t(`taktiktrainer.motiv.${aufgabe.motiv}`);
  if (aufgabe.mattbild) return t(`mattbild.${aufgabe.mattbild}`);
  return null;
}

/** Die Lösungsseite: je Aufgabe Nummer, Kopf, Lösung und bei Taktik das Motiv. */
function Loesungsseite({
  aufgaben,
  lichess,
}: {
  aufgaben: readonly Blattaufgabe[];
  lichess: boolean;
}) {
  return (
    <section className="druckseite druckloesungen" data-testid="druckloesungen">
      <h2 className="druckkopf-titel">{t("druck.loesungen")}</h2>
      <ol className="druckloesungsliste">
        {aufgaben.map((aufgabe, index) =>
          aufgabe.loesung.length === 0 ? null : (
            <li key={aufgabe.kennung}>
              <strong>{aufgabenkopf(index + 1, aufgabe)}:</strong>{" "}
              <Drucktext teile={aufgabe.loesung} />
              {stichwort(aufgabe) && ` (${stichwort(aufgabe)})`}
            </li>
          ),
        )}
      </ol>
      <Quelle lichess={lichess} />
    </section>
  );
}

/**
 * Das ganze Arbeitsblatt.
 *
 * Eingaben: Aufgaben, Auswahl (je Seite, Lösungsseite), Überschrift.
 * Beispiel: zwölf Taktikaufgaben zu sechs je Seite → zwei Seiten, dann die Lösungsseite.
 * Sonderfall: Ohne eine einzige Lösung entfällt die Lösungsseite, auch wenn sie gewählt ist.
 */
export function Arbeitsblatt({
  aufgaben,
  wahl,
  ueberschrift,
}: {
  aufgaben: readonly Blattaufgabe[];
  wahl: Druckwahl;
  ueberschrift: string;
}) {
  const seiten = aufSeiten(aufgaben, wahl.jeSeite);
  const lichess = aufgaben.some((a) => a.lichess);
  const mitLoesungen = wahl.loesungen && aufgaben.some((a) => a.loesung.length > 0);
  return (
    <div className="druckblatt" data-testid="druckblatt">
      {seiten.map((seite, index) => (
        <section
          key={index}
          className="druckseite"
          data-spalten={spaltenJeSeite(wahl.jeSeite)}
          data-jeseite={wahl.jeSeite}
          data-testid="druckseite"
        >
          {index === 0 && (
            <header className="druckkopf">
              <h2 className="druckkopf-titel">{ueberschrift}</h2>
              <p className="druckkopf-name">{t("druck.namenszeile")}</p>
            </header>
          )}
          <ol className="druckraster" start={index * wahl.jeSeite + 1}>
            {seite.map((aufgabe, i) => (
              <Aufgabe
                key={aufgabe.kennung}
                nummer={index * wahl.jeSeite + i + 1}
                aufgabe={aufgabe}
              />
            ))}
          </ol>
          <Quelle lichess={lichess} />
        </section>
      ))}
      {mitLoesungen && <Loesungsseite aufgaben={aufgaben} lichess={lichess} />}
    </div>
  );
}
