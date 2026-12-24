/**
 * Bildschirme und Bausteine des Schach-Abenteuers erst bei Bedarf laden (Auftrag 4.12.2026).
 *
 * Rolle im Gesamtbild: Die Buch-Fassung (pwa/fassung.ts) soll beim Start keinen Code aus
 * src/abenteuer/ laden; die Prüfung src/bau/startpfad.ts wacht darüber. Die Einhängepunkte der App
 * (Zusatzansichten, Karte auf „Spielen“, Kartenleiste der Partie, Aufgabenseite des Autors) nennen
 * deshalb die Bausteine des Spiels nur über einen dynamischen Import. Diese Datei macht daraus eine
 * gewöhnliche React-Komponente mit derselben Schnittstelle.
 * Scheitert das Laden, holt teilladen.ts den Teil einmal erneut; danach steht die Fehlerseite des
 * Bildschirms. Wer dann wieder hineingeht, bekommt einen neuen Versuch: React merkt sich einen
 * gescheiterten `lazy`-Baustein für immer, deshalb gibt es nach jedem Fehlschlag einen frischen
 * (24.12.2026: „Zurück“ und erneutes Öffnen blieben auf der Fehlerseite).
 * Abhängigkeiten: React (lazy, Suspense), teilladen.ts.
 */
import { lazy, Suspense, useState, type ComponentType } from "react";
import { t } from "../i18n/sprache";
import { ladeTeil } from "./teilladen";

/**
 * Eine Komponente, die ihren Inhalt beim ersten Zeigen nachlädt.
 *
 * Zweck: statische Kopplung der App an das Spiel lösen, ohne die Aufrufer zu ändern.
 * Warum meist ohne Platzhalter: Der Baustein liegt nach der Installation im Offline-Speicher
 * und ist nach wenigen Millisekunden da; ein Ladehinweis würde nur flackern.
 * Eingabe: Ladefunktion, die die Komponente liefert. Ausgabe: Komponente mit gleichen Eigenschaften.
 * Beispiel: `nachgeladen(() => import("…/Abenteuerkarte").then((m) => m.Abenteuerkarte))`.
 * Eingabe `mitHinweis`: für ganze Bildschirme ein verzögerter Ladehinweis statt nichts; Bausteine
 * in fremden Bildschirmen (Karte, Leiste) bleiben ohne, damit nichts springt.
 * Sonderfall: Ein Ladefehler (etwa offline ohne Speicher) geht an die Fehlergrenze des Bildschirms.
 */
export function nachgeladen<P extends object>(
  lade: () => Promise<ComponentType<P>>,
  mitHinweis = false,
): ComponentType<P> {
  const neuerBaustein = () =>
    lazy(async () => {
      try {
        return { default: await ladeTeil(lade) };
      } catch (fehler) {
        aktuell = neuerBaustein();
        throw fehler;
      }
    });
  let aktuell = neuerBaustein();
  function Nachgeladen(eigenschaften: P) {
    // Je Einbau fest: Ein Fehler geht an die Fehlergrenze, statt endlos neu zu laden.
    const [Faul] = useState(() => aktuell);
    // Hinweis erst nach kurzer Verzögerung sichtbar (CSS .nachladehinweis), damit er aus dem
    // Offline-Speicher nicht flackert; vorher blieb der Bildschirm nach dem Neuladen auf langsamen
    // Geräten mehrere Sekunden leer (Affentest, 4.12.2026).
    const hinweis = mitHinweis ? (
      <p className="nachladehinweis hinweis" role="status" data-testid="nachladen">
        {t("app.nachladen")}
      </p>
    ) : null;
    return (
      <Suspense fallback={hinweis}>
        <Faul {...eigenschaften} />
      </Suspense>
    );
  }
  return Nachgeladen;
}
