/**
 * Kleine Zeile „4:32 auf der Uhr · 3 s überlegt“ in einer Momentkarte der Auswertung.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (8.12.2026): Beim Rückblick auf einen Fehler soll man
 * sehen, ob man ihn in Zeitnot oder ohne Nachdenken gespielt hat. Die Zahlen rechnet
 * spiel/zugzeiten.ts aus der Restzeit, die jeder Zug seit 0.3 trägt; Partien ohne Uhr oder von
 * vorher zeigen nichts.
 * Abhängigkeiten: spiel/zugzeiten.ts, spiel/uhr.ts (zeitAlsText), i18n, lucide.
 */
import { Timer } from "lucide-react";
import { t } from "../../../i18n/sprache";
import type { Partie } from "../../../spiel/partie";
import { zeitAlsText } from "../../../spiel/uhr";
import { bedenkzeit } from "../../../spiel/zugzeiten";

const SYMBOLGROESSE = 14;
const SEKUNDE_MS = 1000;
const MINUTE_MS = 60_000;

/** Bedenkzeit als „3 s“, ab einer Minute „1:05“. Beispiel: 2 600 ms → „3 s“. */
export function bedenkzeittext(ms: number): string {
  if (ms >= MINUTE_MS) return zeitAlsText(ms);
  return t("auswertung.zugzeit.sekunden", { zahl: Math.round(ms / SEKUNDE_MS) });
}

/** Die Zeile zum Halbzug `index`; nichts, wenn der Zug keine Zeit trägt. */
export function Zugzeit({ partie, index }: { partie: Partie; index: number }) {
  const uhrMs = partie.zuege[index]?.uhrMs;
  if (uhrMs === undefined) return null;
  const bedacht = bedenkzeit(partie, index);
  const uhr = zeitAlsText(uhrMs);
  const text =
    bedacht === null
      ? t("auswertung.zugzeit.nurUhr", { uhr })
      : t("auswertung.zugzeit.text", { uhr, bedacht: bedenkzeittext(bedacht) });
  return (
    <p className="zeitleiste-zugzeit" data-testid="moment-zugzeit">
      <Timer size={SYMBOLGROESSE} aria-hidden="true" />
      {text}
    </p>
  );
}
