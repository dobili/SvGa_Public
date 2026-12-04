/**
 * Bildschirme und Bausteine des Schach-Abenteuers erst bei Bedarf laden (Auftrag 4.12.2026).
 *
 * Rolle im Gesamtbild: Die Buch-Fassung (pwa/fassung.ts) soll beim Start keinen Code aus
 * src/abenteuer/ laden; die Prüfung src/bau/startpfad.ts wacht darüber. Die Einhängepunkte der App
 * (Zusatzansichten, Karte auf „Spielen“, Kartenleiste der Partie, Aufgabenseite des Autors) nennen
 * deshalb die Bausteine des Spiels nur über einen dynamischen Import. Diese Datei macht daraus eine
 * gewöhnliche React-Komponente mit derselben Schnittstelle.
 * Abhängigkeiten: React (lazy, Suspense).
 */
import { lazy, Suspense, type ComponentType } from "react";

/**
 * Eine Komponente, die ihren Inhalt beim ersten Zeigen nachlädt.
 *
 * Zweck: statische Kopplung der App an das Spiel lösen, ohne die Aufrufer zu ändern.
 * Warum Suspense ohne Platzhalter: Der Baustein liegt nach der Installation im Offline-Speicher
 * und ist nach wenigen Millisekunden da; ein Ladehinweis würde nur flackern.
 * Eingabe: Ladefunktion, die die Komponente liefert. Ausgabe: Komponente mit gleichen Eigenschaften.
 * Beispiel: `nachgeladen(() => import("…/Abenteuerkarte").then((m) => m.Abenteuerkarte))`.
 * Sonderfall: Ein Ladefehler (etwa offline ohne Speicher) geht an die Fehlergrenze des Bildschirms.
 */
export function nachgeladen<P extends object>(
  lade: () => Promise<ComponentType<P>>,
): ComponentType<P> {
  const Faul = lazy(async () => ({ default: await lade() }));
  function Nachgeladen(eigenschaften: P) {
    return (
      <Suspense fallback={null}>
        <Faul {...eigenschaften} />
      </Suspense>
    );
  }
  return Nachgeladen;
}
