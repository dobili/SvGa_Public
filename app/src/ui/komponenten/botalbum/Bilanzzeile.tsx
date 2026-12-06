/**
 * Die Bilanz gegen einen Bot als kurze Zeile „2 S · 1 R · 0 N“ (Sammelalbum der Bots,
 * 6.12.2026), vorgelesen als „2 Siege, 1 Remis, 0 Niederlagen“.
 * Abhängigkeiten: botalbum.ts (Typ Bilanz), i18n.
 */
import { t } from "../../../i18n/sprache";
import type { Bilanz } from "./botalbum";

/** Die Zeile; `testid` für Tests der Bilanz je Zeitklasse. */
export function Bilanzzeile({ bilanz, testid }: { bilanz: Bilanz; testid?: string }) {
  return (
    <span
      className="botalbum-zeile botalbum-bilanz"
      role="img"
      aria-label={t("botalbum.bilanzLang", { ...bilanz })}
      data-testid={testid}
    >
      {t("botalbum.bilanz", { ...bilanz })}
    </span>
  );
}
