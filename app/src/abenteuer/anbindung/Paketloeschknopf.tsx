/**
 * Knopf „Spielpaket vom Gerät löschen“ mit Rückfrage im Knopf selbst (Befund der Menüdurchsicht,
 * 6.12.2026: ein versehentlicher Tipp löschte das Paket sofort, das Nachladen kostet über 100 MB).
 * Erster Tipp: Der Knopf fragt „Wirklich löschen? Noch einmal tippen“; zweiter Tipp innerhalb
 * weniger Sekunden löscht. Danach oder ohne zweiten Tipp steht wieder der alte Text da.
 * Rolle im Gesamtbild: letzte Zeile in anbindung/Menueeinstellungen.tsx. Der Fortschritt bleibt in jedem Fall.
 * Abhängigkeiten: i18n, ui/Symbol.tsx.
 */
import { useEffect, useState } from "react";
import { t } from "../../i18n/sprache";
import { Symbol } from "../ui/Symbol";
import { useFragesperre } from "./useKurzsperre";

/** So lange wartet der Knopf auf den zweiten Tipp (ms). */
const RUECKFRAGE_MS = 4000;

/**
 * Der Knopf. Eingabe: `beiLoeschen`, das eigentliche Löschen. Beispiel: Tipp → „Wirklich löschen?“,
 * zweiter Tipp → Paket weg; vier Sekunden nichts → Knopf wie vorher.
 */
export function Paketloeschknopf({ beiLoeschen }: { readonly beiLoeschen: () => void }) {
  const [fragt, setzeFragt] = useState(false);
  const bereit = useFragesperre(fragt ? "loeschen" : null); // ein Doppeltipp löscht nicht
  useEffect(() => {
    if (!fragt) return;
    const uhr = window.setTimeout(() => setzeFragt(false), RUECKFRAGE_MS);
    return () => window.clearTimeout(uhr);
  }, [fragt]);
  return (
    <button
      type="button"
      className="abenteuer-menuezeile abenteuer-menuezeile-knopf"
      data-testid="abenteuer-paket-loeschen"
      aria-live="polite"
      onClick={() => {
        if (!fragt) return setzeFragt(true);
        if (!bereit) return;
        setzeFragt(false);
        beiLoeschen();
      }}
    >
      <Symbol name="loeschen" />
      <span className="abenteuer-menuezeile-name">
        {fragt ? t("abenteuer.paketLoeschenRueckfrage") : t("abenteuer.paketLoeschen")}
      </span>
    </button>
  );
}
