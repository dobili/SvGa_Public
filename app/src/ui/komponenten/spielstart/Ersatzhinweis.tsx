/**
 * Hinweis zu einer aufgebauten Stellung mit mehr Figuren, als in einer Partie entstehen können:
 * Der Gegner rechnet dann mit Fairy-Stockfish, seine Spielstärke stimmt nur ungefähr.
 *
 * Rolle im Gesamtbild: Wunsch des Autors, 1.1.2027: beliebig viele Damen und Bauern sind erlaubt.
 * Stockfish 19 lehnt solche Stellungen ab, die Ersatzengine nicht (engine/engineDienst.ts); die
 * Stufen sind aber an Stockfish gemessen. Die Ersatzengine gehört nicht zur Installation der App;
 * der Hinweis lädt sie gleich, damit die Partie danach auch ohne Netz geht.
 * Abhängigkeiten: engine/stockfishlesbar.ts, varianten/useVariantenengineVorab.ts, i18n.
 */
import { stockfishNimmtSteine } from "../../../engine/stockfishlesbar";
import { t } from "../../../i18n/sprache";
import { useVariantenengineVorab } from "./varianten/useVariantenengineVorab";

/**
 * Der Hinweis; zu einer gewöhnlichen Stellung nichts. Zu zweit (`mensch`) spielt keine Engine,
 * dann steht er nicht da; geladen wird sie trotzdem, weil die Auswertung sie braucht.
 * Beispiel: acht Bauern und drei Damen gegen Tom → „… Spielstärke stimmt deshalb nur ungefähr.“
 */
export function Ersatzhinweis({ fen, mensch = false }: { fen: string; mensch?: boolean }) {
  const noetig = !stockfishNimmtSteine(fen);
  const stand = useVariantenengineVorab(noetig, false);
  if (!noetig || mensch) return null;
  return (
    <p className="hinweis" role="status" data-testid="ersatzhinweis">
      {t(stand === "fehler" ? "spielen.ersatz.ohneNetz" : "spielen.ersatz.hinweis")}
    </p>
  );
}
