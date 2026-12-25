/**
 * Die Sätze der aktiven Karten mit Dauer unter der Kartenleiste, je Stellung neu.
 *
 * Rolle im Gesamtbild: Teil der Kartenleiste (anbindung/KartenleisteAnzeige.tsx); die Sätze kommen
 * aus useKartendauer.ts, zusammen mit den Markierungen derselben Stellung. Warum: Bis zum
 * 25.12.2026 blieb der Satz vom Ausspielen stehen, während die Markierungen weiterwanderten
 * (Kartenprobe, Gefahrenradar, Röntgenblick, Warnsignale). Wirken mehrere Karten zugleich, steht
 * wie in Brettzeichen.tsx der Kartenname davor.
 * Beispiel: Gefahrenradar aktiv, nach dem eigenen Zug hängt nichts mehr → „Gerade ist keine deiner
 * Figuren in Gefahr.“
 * Abhängigkeiten: anbindung/useKartendauer.ts (Typ), texte/texte.ts.
 */
import { tSpiel } from "../texte/texte";
import type { Kartenzeile } from "./useKartendauer";

/** Je aktiver Karte mit Satz eine Zeile; nichts, wenn keine etwas zu sagen hat. */
export function Kartenzeilen({ zeilen }: { readonly zeilen: readonly Kartenzeile[] }) {
  return zeilen.map(({ sorte, text }) => (
    <span
      key={sorte.kennung}
      className="abenteuer-karte-meldung"
      data-testid={`abenteuer-${sorte.kennung}-zeile`}
    >
      {zeilen.length > 1 && <strong>{tSpiel(sorte.name)}: </strong>}
      {text}
    </span>
  ));
}
