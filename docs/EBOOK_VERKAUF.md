# E-Book-Verkauf mit persönlichem Wasserzeichen

Stand 19.12.2026. Wunsch des Autors: Das EPUB wird über die eigene Seite verkauft, mit leichtem
Kopierschutz. Vorerst nur auf der Beta. Für main fehlen noch das Einverständnis des Verlags, der
Produktlink, der Preis und die Freigabe.

## Ablauf

1. Der Leser klickt auf der Buchseite „E-Book kaufen“ und bezahlt bei Payhip.
2. Payhip schickt die Kaufmeldung (Webhook „paid“) an `https://schach-von-grund-auf.com/api/ebook/payhip`.
   Der Worker (`app/worker/ebook.ts`) prüft das Feld `signature` (SHA-256 des API-Schlüssels von
   Payhip) und speichert Bestellnummer, E-Mail-Adresse und Kaufzeit in der Tabelle `ebookkaeufe`
   der Datenbank `svga-admin`.
3. Payhip liefert statt des Buches eine kleine Anleitung mit dem Link `https://schach-von-grund-auf.com/ebook/`.
4. Auf der Abholseite gibt der Leser E-Mail-Adresse und Bestellnummer ein. Der Worker holt das EPUB
   aus dem R2-Speicher und setzt den Vermerk „Diese Ausgabe ist lizenziert für … (Bestellung …)“
   hinein, sichtbar im Buch und in den Metadaten (`app/worker/wasserzeichen.ts`). Dann liefert er
   die Datei aus. Das geht höchstens fünfmal innerhalb eines Jahres.
5. Bei einer vollen Erstattung (Webhook „refunded“) sperrt der Worker den Download.
6. Ein Jahr nach dem Kauf löscht der tägliche Lauf die Angaben (`app/worker/woche.ts`).

Auf der Beta (`EBOOK_PROBE = "1"` in `app/wrangler.jsonc`, Block `previews`) legt die Abholseite
Probekäufe an. Sie bekommen immer eine eingebaute Probedatei, nie das Buch, und werden nach zwei
Tagen gelöscht.

## Einrichtung durch den Autor (vor dem echten Verkauf)

1. **R2-Speicher:** Im Cloudflare-Dashboard unter R2 einen privaten Bucket `svga-ebook` anlegen
   und das EPUB als `schach-von-grund-auf.epub` hochladen. Danach trägt Claude die Bindung
   `EBOOK_DATEIEN` in `app/wrangler.jsonc` ein. Vorher nicht, sonst scheitert der Deploy.
2. **Ort des Vermerks im EPUB:** Auf der Impressumsseite des E-Books den Kommentar
   `<!-- lizenzvermerk -->` einsetzen, dort erscheint der Vermerk. Er muss unter den ersten
   15 Seiten der Lesereihenfolge stehen. Ohne ihn steht der Vermerk am Anfang der ersten Seite.
3. **Payhip:** Das Produkt als digitales Produkt anlegen. Als Datei nur eine kurze Anleitung
   hochladen (Text unten). Die Produktkennung aus dem Link (`payhip.com/b/KENNUNG`) kommt als
   Variable `EBOOK_PRODUKT` zum Worker.
4. **Webhook:** In Payhip unter Settings › Developer die Adresse
   `https://schach-von-grund-auf.com/api/ebook/payhip` eintragen.
5. **Secret:** Den API-Schlüssel von dort im Cloudflare-Dashboard beim Worker
   `schach-von-grund-auf` als Secret `PAYHIP_SCHLUESSEL` eintragen. Er gehört nie ins Repository
   und nie in den Chat.
6. **Probekauf mit echtem Geld:** Einmal selbst kaufen, abholen, erstatten. Dabei prüfen, unter
   welchem Namen Payhip dem Käufer die Bestellnummer zeigt (Feld `id` der Kaufmeldung). Heißt sie
   anders, passt Claude die Abholseite an.

## Anleitung als Payhip-Datei (Vorschlag)

> Vielen Dank für deinen Kauf von „Schach von Grund auf“!
> Dein E-Book holst du hier ab: https://schach-von-grund-auf.com/ebook/
> Gib dort die E-Mail-Adresse deines Kaufs und die Bestellnummer aus der Bestätigung von Payhip
> ein. Du bekommst das EPUB mit einem Vermerk, für wen diese Ausgabe lizenziert ist. Du kannst es
> bis zu fünfmal innerhalb eines Jahres herunterladen.

## Grenzen

Der Vermerk ist ein weicher Schutz: Wer es darauf anlegt, kann ihn entfernen. Er hält aber die
meisten davon ab, die Datei weiterzugeben, und die Leser behalten eine freie Datei für jedes Gerät.
Die Signatur von Payhip ist immer derselbe Hash des Schlüssels. Sie belegt nicht den Inhalt der
einzelnen Meldung. Wer den Hash kennt, könnte Käufe vortäuschen und bekäme damit nur ein Buch mit
erfundenem Vermerk. Der Hash steht nur in den Meldungen zwischen Payhip und dem Worker.
