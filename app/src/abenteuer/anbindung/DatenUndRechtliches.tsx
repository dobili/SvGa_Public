/**
 * „Daten und Rechtliches“ im Spiel allein (Fassung „spiel“, pwa/fassung.ts, seit 3.12.2026): ein
 * Fenster im Stil des Spielmenüs mit den Wegen zu „Deine Daten“ (Sicherung speichern, einspielen,
 * alles löschen), „Über die App“ (Version, Update, Fehler melden), Lizenzen, Impressum und
 * Datenschutz.
 *
 * Rolle im Gesamtbild: In der Fassung „spiel“ fehlen Leiste und Profil der Buch-App. Ohne dieses
 * Fenster erreichte der Spieler weder die Sicherung (Umzug zwischen Adressen, docs/spiel/
 * CHESSFARE_WEB.md) noch Impressum und Datenschutz, die der Play Store und das Recht in der App
 * verlangen. Das Fenster baut nichts neu: Es legt die vorhandenen Bildschirme der Buch-App auf den
 * Stapel (Unterseiten der Einstellungen, Lizenzen); deren Zurück führt ins Spiel. Impressum und
 * Datenschutz sind die statischen Seiten derselben Herkunft (/impressum/, /datenschutz/), in einem
 * neuen Tab, damit das Spiel offen bleibt (in der Android-Hülle ein Chrome-Tab darüber).
 * Nach der Rückkehr steht das Fenster wieder offen (rechtlichesweg.ts): Die Abenteuer-Ansicht
 * beginnt beim Rückweg neu, und der Spieler soll dort landen, wo er war.
 * In der Fassung „voll“ gibt es den Eintrag nicht; dort hat man die Buch-App.
 * Abhängigkeiten: app/navigationsKontext.ts, app/blattstapel.ts, rechtlichesweg.ts, i18n.
 */
import { useNavigation } from "../../app/navigationsKontext";
import { useZurueckSchliesst } from "../../app/blattstapel";
import type { Ansicht } from "../../app/stapel";
import { t, type Textschluessel } from "../../i18n/sprache";
import { merkeRechtlichesFuerRueckkehr } from "./rechtlichesweg";

/** Die Bildschirme der Buch-App, die das Fenster öffnet, je Knopf. */
const BILDSCHIRME: readonly { readonly text: Textschluessel; readonly ziel: Ansicht }[] = [
  {
    text: "einstellungenneu.seite.daten",
    ziel: { bildschirm: "zusatz", kennung: "einstellungen-daten" },
  },
  {
    text: "abenteuer.rechtliches.ueber",
    ziel: { bildschirm: "zusatz", kennung: "einstellungen-ueber" },
  },
  { text: "installation.lizenzen", ziel: { bildschirm: "lizenzen" } },
];

/** Die statischen Seiten derselben Herkunft; der Pfad kommt aus der Sprachdatei (/en/… seit 19.12.2026). */
const SEITEN: readonly { readonly text: Textschluessel; readonly pfad: Textschluessel }[] = [
  { text: "lizenzen.impressum", pfad: "installation.impressumPfad" },
  { text: "lizenzen.datenschutz", pfad: "installation.datenschutzPfad" },
];

/**
 * Das Fenster „Daten und Rechtliches“. Eingabe: wie es sich schließt (Knopf und Zurück-Taste).
 * Sonderfall: Ein Bildschirm der Buch-App verlässt die Abenteuer-Ansicht; die Welt merkt sich
 * ihren Stand selbst (wie beim Weg in eine Partie), der Rückweg führt wieder hierher.
 */
export function DatenUndRechtliches({ beiSchliessen }: { readonly beiSchliessen: () => void }) {
  const { navigiere } = useNavigation();
  useZurueckSchliesst(true, beiSchliessen);
  const oeffne = (ziel: Ansicht) => {
    merkeRechtlichesFuerRueckkehr();
    navigiere(ziel);
  };
  return (
    <section
      className="abenteuer-menue"
      role="dialog"
      aria-label={t("abenteuer.rechtliches.titel")}
      data-testid="abenteuer-rechtliches"
    >
      <h2>{t("abenteuer.rechtliches.titel")}</h2>
      {BILDSCHIRME.map(({ text, ziel }) => (
        <button key={text} type="button" className="knopf-zweit" onClick={() => oeffne(ziel)}>
          {t(text)}
        </button>
      ))}
      {SEITEN.map(({ text, pfad }) => (
        <a key={pfad} className="knopf-zweit" href={t(pfad)} target="_blank" rel="noopener">
          {t(text)}
        </a>
      ))}
      <button type="button" className="knopf-haupt" onClick={beiSchliessen}>
        {t("abenteuer.rechtliches.schliessen")}
      </button>
    </section>
  );
}
