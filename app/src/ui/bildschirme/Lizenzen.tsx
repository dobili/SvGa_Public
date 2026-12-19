/**
 * Impressum, Datenschutz und Lizenzen aller Bausteine (Konzept 2 und 10.1).
 *
 * Rolle im Gesamtbild: Die GPL verlangt den Hinweis auf die Lizenz und den Quellcode; die
 * Figurenschrift SkakNew (LPPL) und die Schriften (OFL) verlangen Namensnennung.
 * Impressum und Datenschutz stehen als statische Seiten neben der Startseite des Buches
 * (/impressum/, /datenschutz/, englisch seit 19.12.2026 unter /en/…; Pfad aus der Sprachdatei);
 * hier nur die Verweise.
 * Alle Texte dieser Seite stehen in der Sprachdatei, damit es sie auch englisch gibt (AP 18).
 * Die Liste der Bausteine steht in lizenzbausteine.ts.
 * Im Spiel allein (Fassung „spiel“) öffnet „Lizenztext“ den Text in der App
 * (Lizenztextansicht.tsx, Befund des Autors 6.12.2026), in der Buch-App die Textdatei in einem Tab.
 * Abhängigkeiten: Kopfzeile, i18n, lizenzbausteine.ts, Lizenztextansicht.tsx, pwa/fassung.ts.
 */
import { useState, type MouseEvent } from "react";
import { t, type Textschluessel } from "../../i18n/sprache";
import { nurSpiel } from "../../pwa/fassung";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import { BAUSTEINE, type Lizenzbaustein } from "./lizenzbausteine";
import { Lizenztextansicht } from "./Lizenztextansicht";
import { tFassung } from "../../i18n/fassungstext";

/** Ein offener Lizenztext: Name des Bausteins und Adresse der Datei. */
interface OffenerText {
  readonly name: string;
  readonly adresse: string;
}

/** Ein Text eines Bausteins: Name, Lizenz oder Herkunft. */
function bausteintext(baustein: Lizenzbaustein, feld: "name" | "lizenz" | "herkunft"): string {
  const schluessel = baustein.extra
    ? `extras.lizenz.${baustein.kennung}.${feld}`
    : `lizenzen.${baustein.kennung}.${feld}`;
  return tFassung(schluessel as Textschluessel);
}

/** Die Seite mit Impressum, Datenschutz und den Lizenzen aller Bausteine der App. */
export function Lizenzen({ beiZurueck }: { beiZurueck?: () => void }) {
  const [offen, setzeOffen] = useState<OffenerText | null>(null);
  if (offen) {
    return <Lizenztextansicht {...offen} beiZurueck={() => setzeOffen(null)} />;
  }
  /** Im Spiel allein den Text in der App zeigen statt der nackten Datei im neuen Tab. */
  const zeigeText = (baustein: Lizenzbaustein, adresse: string) => (ereignis: MouseEvent) => {
    if (!nurSpiel()) return;
    ereignis.preventDefault();
    setzeOffen({ name: bausteintext(baustein, "name"), adresse });
  };
  return (
    <div className="bildschirm">
      <Kopfzeile
        titel={t("lizenzen.titel")}
        zurueckText={t("lizenzen.zurueck")}
        beiZurueck={beiZurueck}
      />
      <section className="karte">
        <h2 className="karte-titel">{t("lizenzen.rechtliches")}</h2>
        <p>
          <a href={t("installation.impressumPfad")}>{t("lizenzen.impressum")}</a> ·{" "}
          <a href={t("installation.datenschutzPfad")}>{t("lizenzen.datenschutz")}</a>
        </p>
      </section>
      <section className="karte">
        <h2 className="karte-titel">{t("lizenzen.titel")}</h2>
        <ul className="lizenzliste">
          {BAUSTEINE.map((baustein) => (
            <li key={baustein.kennung}>
              <strong>{bausteintext(baustein, "name")}</strong>
              <br />
              {bausteintext(baustein, "lizenz")} ·{" "}
              {baustein.quelle ? (
                <a href={baustein.quelle} target="_blank" rel="noreferrer">
                  {bausteintext(baustein, "herkunft")}
                </a>
              ) : (
                bausteintext(baustein, "herkunft")
              )}
              {baustein.text && (
                <>
                  {" · "}
                  <a
                    href={baustein.text}
                    target="_blank"
                    rel="noreferrer"
                    onClick={zeigeText(baustein, baustein.text)}
                  >
                    {t("lizenzen.lizenztext")}
                  </a>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
