/**
 * Ein Lizenztext innerhalb der App statt als nackte Textdatei (Fassung „spiel“, Chessfare).
 *
 * Warum: Im Spiel allein öffnete „Lizenztext“ auf der Seite „Lizenzen“ die Textdatei selbst
 * (/lizenzen/gpl-3.0.txt) in einem neuen Tab: schwarze Schreibmaschinenschrift auf Weiß, ohne
 * Rückweg ins Spiel. Befund des Autors 6.12.2026: „Die Lizenzseite ist in der Standalone-Fassung
 * nicht im Spieldesign.“ Hier steht derselbe Text in einem Fenster der Seite (im Spielstil aus
 * abenteuer/spielstil-app.css), mit „Zurück“ zur Liste. Die Buch-App behält ihr Verhalten.
 * Eingaben: Name des Bausteins (Überschrift), Adresse der Textdatei, Rückweg.
 * Ausgabe: Kopfzeile und Karte mit dem Text; solange er lädt, „Lädt …“; ohne Netz und Cache ein
 * Satz mit Verweis auf die Datei.
 * Beispiel: Name „Schach von Grund auf (App)“, Adresse /lizenzen/gpl-3.0.txt → der GPL-Text.
 * Abhängigkeiten: Kopfzeile, app/blattstapel.ts (Zurück-Taste), i18n.
 */
import { useEffect, useState } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { t } from "../../i18n/sprache";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";

/**
 * Absätze eines Lizenztexts zum Umbrechen auf Handybreite: Die Dateien sind auf 72 bis 80 Zeichen
 * fest umbrochen; auf dem Handy brach jede Zeile noch einmal, und es blieben Zeilenreste („for“,
 * „copies“) stehen. Leerzeilen trennen Absätze, einfache Zeilenwechsel werden zu Leerzeichen.
 * Beispiel: "Version 3,\n29 June 2007\n\nPreamble" → ["Version 3, 29 June 2007", "Preamble"].
 */
function lizenzabsaetze(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((absatz) => absatz.replace(/\s*\n\s*/g, " ").trim())
    .filter((absatz) => absatz.length > 0);
}

/** Was gerade zu sehen ist: lädt, der Text oder ein Fehler. */
type Inhalt =
  | { readonly art: "laedt" }
  | { readonly art: "text"; readonly text: string }
  | { readonly art: "fehler" };

/** Der Lizenztext eines Bausteins als eigene Ansicht mit Zurück zur Liste. */
export function Lizenztextansicht({
  name,
  adresse,
  beiZurueck,
}: {
  readonly name: string;
  readonly adresse: string;
  readonly beiZurueck: () => void;
}) {
  const [inhalt, setzeInhalt] = useState<Inhalt>({ art: "laedt" });
  useZurueckSchliesst(true, beiZurueck);
  useEffect(() => {
    let aktiv = true;
    fetch(adresse)
      .then((antwort) => {
        if (!antwort.ok) throw new Error(`Lizenztext ${adresse}: ${antwort.status}`);
        return antwort.text();
      })
      .then((text) => {
        if (aktiv) setzeInhalt({ art: "text", text });
      })
      .catch((fehler: unknown) => {
        console.warn("Lizenztext nicht geladen", fehler);
        if (aktiv) setzeInhalt({ art: "fehler" });
      });
    return () => {
      aktiv = false;
    };
  }, [adresse]);
  return (
    <div className="bildschirm" data-testid="lizenztext">
      <Kopfzeile
        titel={t("lizenzen.lizenztext")}
        zurueckText={t("lizenzen.zurueck")}
        beiZurueck={beiZurueck}
      />
      <section className="karte">
        <h2 className="karte-titel">{name}</h2>
        {inhalt.art === "laedt" && <p className="lade">{t("lizenzen.textLaedt")}</p>}
        {inhalt.art === "fehler" && (
          <p>
            {t("lizenzen.textFehler")}{" "}
            <a href={adresse} target="_blank" rel="noreferrer">
              {adresse}
            </a>
          </p>
        )}
        {inhalt.art === "text" && (
          <div className="lizenztext-volltext">
            {lizenzabsaetze(inhalt.text).map((absatz, i) => (
              // Absätze ändern sich nie, solange der Text steht: die Stelle ist ein fester Schlüssel.
              <p key={i}>{absatz}</p>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
