/**
 * Texte der Extras (Gamifizierung P7): Name eines Extras und Text seiner Bedingung.
 *
 * Rolle im Gesamtbild: Die Profilkarte „Dein Aussehen“ (Kacheln, Vorschau oben) zeigt diese Namen
 * und Bedingungen; die Texte stehen unter den Vorsilben „extras.“ (Namen, Bedingungen) und
 * „extrasneu.“ (Kurznamen der Kacheln, Reiter; Gestaltung vom 31.10.2026) in den Sprachdateien.
 * Fehlt einem neuen Extra der Kurzname oder einer neuen Art der Reitertext, gilt der lange Name
 * bzw. die Kennung der Art: Neues erscheint also auch ohne Text, nur weniger schön.
 * Seit 4.12.2026 dazu Abzeichen, Akt, Liga, Dialogvariablen und Clubnadeln als Bedingung.
 * Abhängigkeiten: fortschritt/abzeichen.ts (Namen der Abzeichen), training/extras.ts, training/themennamen.ts (Trainer der Meisterschaft),
 * extrawahl.ts, i18n.
 */
import { istTextschluessel, t, tZahl } from "../../../i18n/sprache";
import { extraZu, type Bedingung, type Extra, type Extraart } from "../../../training/extras";
import { trainerZumThema } from "../../../training/themennamen";
import { abzeichenname } from "../fortschritt/abzeichen";
import { extrawahl } from "./extrawahl";

/** Je Bedingungsart ein Text; eine neue Art bekommt hier eine Zeile. */
const BEDINGUNGSTEXTE: {
  readonly [A in Bedingung["art"]]: (bedingung: Extract<Bedingung, { art: A }>) => string;
} = {
  stufe: (b) => t("extras.bedingung.stufe", { stufe: b.ab }),
  orden: (b) => t(`extras.bedingung.orden.${b.gruppe}`),
  meisterschaft: (b) => meisterschaftstext(b),
  abenteuer: (b) => tZahl("extras.bedingung.abenteuer", b.funde.length, { anzahl: b.funde.length }),
  abzeichen: (b) => t("extras.bedingung.abzeichen", { name: abzeichenname(b.kennung) }),
  kapiteltests: (b) => tZahl("extras.bedingung.kapiteltests", b.anzahl, { anzahl: b.anzahl }),
  akt: (b) => t("extras.bedingung.akt", { akt: b.ab }),
  liga: (b) => t("extras.bedingung.liga", { liga: t(`themen.stufe.${b.stufe}`) }),
  dialog: (b) => textOderAllgemein(`extras.bedingung.dialog.${b.variable}`),
  nadeln: (b) => tZahl("extras.bedingung.nadeln", b.anzahl, { anzahl: b.anzahl }),
};

/**
 * Text einer Bedingung über eine Dialogvariable; ohne eigenen Text der allgemeine
 * („Ein Erlebnis im Schach-Abenteuer“). Beispiel: „victorGesehen“ → „Den Rivalen getroffen“.
 */
function textOderAllgemein(schluessel: string): string {
  return istTextschluessel(schluessel) ? t(schluessel) : t("extras.bedingung.dialog");
}

/**
 * Text einer Bedingung der Meisterschaft (P3). Beispiel: 5 Taktikmotive in Gold →
 * „5 Themen in Gold: Taktiktrainer“; ohne Präfix „3 Themen in Gold“. Die Stufe steht im Satz
 * (englisch klein: „in gold“); „1 Thema im Falle oder Köder in Gold“ las sich schief
 * (Selbstprüfung N2950, 6.12.2026).
 */
function meisterschaftstext(b: Extract<Bedingung, { art: "meisterschaft" }>): string {
  const stufe = t(`themen.stufeImSatz.${b.stufe}`);
  const trainer = b.praefix ? trainerZumThema(b.praefix) : null;
  return trainer
    ? tZahl("themen.bedingung.extraTrainer", b.anzahl, {
        anzahl: b.anzahl,
        stufe,
        trainer: t(`trainer.${trainer}.name`),
      })
    : tZahl("themen.bedingung.extra", b.anzahl, { anzahl: b.anzahl, stufe });
}

/** Text einer Bedingung. Beispiel: { art: "stufe", ab: 5 } → „Ab Stufe 5“. */
export function bedingungstext(bedingung: Bedingung): string {
  // Der Text gehört zur Art der Bedingung (BEDINGUNGSTEXTE ist danach getippt).
  const text = BEDINGUNGSTEXTE[bedingung.art] as (b: Bedingung) => string;
  return text(bedingung);
}

/** Name eines Extras. Beispiel: „figuren-gold“ → „Figurensatz Gold“. */
export function extraname(extra: Extra): string {
  const schluessel = `extras.name.${extra.kennung}`;
  return istTextschluessel(schluessel) ? t(schluessel) : extra.kennung;
}

/** Kurzname auf der Kachel. Beispiel: „rahmen-bronze“ → „Bronze“; ohne Kurznamen der lange Name. */
export function kurzname(extra: Extra): string {
  const schluessel = `extrasneu.kurz.${extra.kennung}`;
  return istTextschluessel(schluessel) ? t(schluessel) : extraname(extra);
}

/** Text des Reiters einer Art. Beispiel: „rahmen“ → „Rahmen“; unbekannte Art → ihre Kennung. */
export function reitertext(art: Extraart): string {
  const schluessel = `extrasneu.reiter.${art}`;
  return istTextschluessel(schluessel) ? t(schluessel) : art;
}

/**
 * Name des gewählten Werts einer Art für die Vorschau oben.
 * Beispiel: („brett“, „nacht-gold“) → „Nacht und Gold“; („konfetti“, „app“) → „Farben der App“.
 */
export function wertname(art: Extraart, wert: string): string {
  const extra = extraZu(art, wert);
  if (extra) return kurzname(extra);
  return extrawahl(art)?.name(wert) ?? wert;
}
