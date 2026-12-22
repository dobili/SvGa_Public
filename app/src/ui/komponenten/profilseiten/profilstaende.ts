/**
 * Der Stand unter jeder Zeile im Profil, etwa „12 von 48 Orden und Abzeichen“.
 *
 * Rolle im Gesamtbild: Umbau des Profils (22.12.2026): Die Karten liegen auf Unterseiten; ihre
 * Zeile zeigt das Wichtigste schon vorher, damit niemand zum Nachsehen tippen muss. Lädt eine
 * Zahl noch, bleibt die Unterzeile leer.
 * Abhängigkeiten: useErfolge.ts, fortschrittsringe.ts, extralage.ts, rekordvorschlaege.ts,
 * botalbum.ts, training/extras.ts, training/rueckblick.ts, Speicher, i18n.
 */
import { GEGNER } from "../../../engine/gegner";
import { t, tZahl } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import { bedingungErfuellt, sichtbareExtras } from "../../../training/extras";
import { REKORDARTEN } from "../../../training/rekordarten";
import { rueckblickMonate } from "../../../training/rueckblick";
import { besiegteAnzahl } from "../botalbum/botalbum";
import { useErfolge } from "../erfolge/useErfolge";
import { useExtralage } from "../extras/extralage";
import { useGewaehlteExtras } from "../extras/extrawahl";
import { useFortschrittsringe } from "../fortschritt/fortschrittsringe";
import { rekordstand } from "../rekorde/rekordvorschlaege";
import { useRekordnachtrag } from "../rekorde/useRekordpruefung";
import { useThemennachtrag } from "../themen/useMeisterschaft";

/** Verdiente Orden und Abzeichen, wie der Zähler der Karte „Deine Erfolge“. */
export function useErfolgsstand(): string {
  useThemennachtrag();
  const stand = useErfolge();
  if (!stand) return "";
  return t("profilseiten.erfolge.stand", { erreicht: stand.verdient, gesamt: stand.gesamt });
}

/** Aufgestellte Rekorde und, sobald es sie gibt, Rückblicke: „3 Rekorde · 2 Rückblicke“. */
export function useRekordzeile(): string {
  useRekordnachtrag();
  const daten = useSpeicher((z) => z.daten);
  const rekorde = rekordstand(daten, REKORDARTEN).aufgestellt.length;
  const monate = rueckblickMonate(daten.aktivitaet, new Date()).length;
  return [
    tZahl("profilseiten.rekorde.stand", rekorde, { anzahl: rekorde }),
    ...(monate > 0 ? [tZahl("profilseiten.rueckblicke.stand", monate, { anzahl: monate })] : []),
  ].join(" · ");
}

/** Angesehene Abbildungen des Buches. Beispiel: „424 von 765 Abbildungen angesehen“. */
export function useWegstand(): string {
  const anteil = useFortschrittsringe()?.buchringe.find(
    (r) => r.testid === "ich-abbildungen",
  )?.anteil;
  return anteil ? t("profilseiten.weg.stand", { ...anteil }) : "";
}

/** Freie Extras, gezählt wie in „Dein Aussehen“ (Gewähltes zählt immer als frei). */
export function useAussehenstand(): string {
  const lage = useExtralage();
  const gewaehlt: Readonly<Record<string, string>> = useGewaehlteExtras();
  const sichtbar = sichtbareExtras(lage);
  const frei = sichtbar.filter(
    (e) => gewaehlt[e.art] === e.wert || bedingungErfuellt(e.bedingung, lage),
  ).length;
  return t("extrasneu.zaehler", { frei, gesamt: sichtbar.length });
}

/** Besiegte Bots, wie im Album. */
export function useBotstand(): string {
  const besiegt = useSpeicher((z) => z.daten.spiel.besiegt);
  return t("botalbum.stand", { anzahl: besiegteAnzahl(besiegt), gesamt: GEGNER.length });
}

/** Zahl der gespeicherten Partien. */
export function usePartienstand(): string {
  const anzahl = useSpeicher((z) => z.daten.spiel.partien.length);
  return tZahl("profil.wertung.partien", anzahl, { anzahl });
}

/** Was auf der Seite „Wertung“ steht; die Zahlen selbst zeigt schon die Karte darüber. */
export function useWertungszeile(): string {
  return t("profilseiten.wertung.mehr");
}
