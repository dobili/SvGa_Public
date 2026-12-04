/**
 * Die Zeile „gegen Derya · 10 + 0“ zu einer Partie: auf der Karte „Partie läuft“ (LaufendeKarte)
 * und in der Rückfrage „Partie ersetzen?“ (BeginnenKnopf) für eine zurückgestellte Partie.
 * Eigene Datei, weil Komponentendateien nur Komponenten ausgeben (Fast Refresh).
 * Abhängigkeiten: engine/gegner.ts, i18n, spiel/partie.ts (Typ).
 */
import { gegnername } from "../../../engine/gegner";
import { t } from "../../../i18n/sprache";
import type { Partie } from "../../../spiel/partie";

const MINUTE_MS = 60_000;
const SEKUNDE_MS = 1000;

/** Beispiel: Partie gegen Derya mit 10 + 0 → „gegen Derya · 10 + 0“. */
export function gegenzeile(partie: Partie, eigene: Parameters<typeof gegnername>[2]): string {
  const e = partie.einstellung;
  const gegner =
    e.gegner === "mensch"
      ? t("spielen.gegner.mensch")
      : (gegnername(e.bot, e.botName, eigene) ?? t("spielen.kategorie.stufe"));
  const uhr = e.uhr
    ? t("spielen.uhr.kurz", {
        minuten: e.uhr.grundzeitMs / MINUTE_MS,
        sekunden: e.uhr.zuschlagMs / SEKUNDE_MS,
      })
    : t("spielen.uhr.ohne");
  return t("spielenneu.laufend.zeile", { gegner, uhr });
}
