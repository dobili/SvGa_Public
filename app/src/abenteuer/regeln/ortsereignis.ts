/**
 * Wann ein Auslöser das Quest-Ereignis „Ort“ meldet (Befund des Autors 9.12.2026, Lockport: „Imogens
 * Tafel lösen“ stand im Tagebuch, bevor Imogen ein Wort gesagt hatte).
 *
 * Regel: Ein Auslöser ohne Dialog meldet das Ereignis, sobald der Held ihn berührt (Fundstelle,
 * Wegstück). Ein Auslöser mit Dialog meldet es erst, wenn sein Dialog sich öffnet (Aktionsknopf oder
 * von selbst); so entsteht der Tagebucheintrag erst, wenn jemand gesagt hat, worum es geht.
 * Die Gesamtsimulation (pipeline/abenteuer/gesamtsimulation.cjs) meldet ebenso unmittelbar vor dem
 * Dialog; das Werkzeug pipeline/abenteuer/auftragsherkunft.py prüft die Anfänge danach.
 * Abhängigkeiten: keine.
 */

/** Der Teil eines Auslösers (orte.json), der für die Regel zählt. */
export interface Ortsausloeser {
  readonly dialog?: string;
}

/**
 * Meldet das Berühren dieses Auslösers das Ort-Ereignis? Nein, wenn er einen Dialog hat: dann
 * meldet das Öffnen des Dialogs.
 * Beispiel: Tafel an der Schleuse mit Dialog `lockport-aussen.tafel_schleuse` → false.
 * Sonderfall: unbekannter Auslöser (undefined) → true, wie bisher.
 */
export function meldetBeimBeruehren(a: Ortsausloeser | undefined): boolean {
  return !a?.dialog;
}
