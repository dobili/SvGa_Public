# Übergabe Kontur Akt 4 (abgebrochen)

Stand: 28.11.2026, Zweig `uebergabe-kontur-akt4` auf `beta` 4821a43.

## Grund des Abbruchs

Die privaten Bilder ließen sich nicht holen:

- `git clone https://github.com/dobili/schach-abenteuer-inhalte ../schach-abenteuer-inhalte`
  endet mit `fatal: could not read Username for 'https://github.com': terminal prompts disabled`.
  Die Sitzung hat nur Zugriff auf `dobili/SvGa_Public`.
- Der Versuch, das Repository über `add_repo` an die Sitzung zu hängen, wurde von der
  Rechteprüfung der Sitzung abgelehnt.

Ohne die Bilder gehen die Bögen (`bauteil_bogen`), das Ansehen der vergrößerten Bilder zur
Berichtigung von `bauteile.json`, die Prüfung „unsichtbare Wand“ (`bauteilpruefung` mit
`SVGA_PRIVAT`) und die Verdeckungsfotos nicht. Nach dem Auftrag deshalb kein Teilergebnis.

## Geändert

Nichts. Keine Einträge, keine Szenen, keine Obergrenzen.

## Offen

Alle 103 Einträge des Auftrags (ca10Buero … wr5Ziegelturm2). Abhilfe für die nächste Sitzung:
`dobili/schach-abenteuer-inhalte` zur Sitzung hinzufügen (Lesezugriff) oder die
`add_repo`-Erlaubnis in den Einstellungen freigeben, dann den Auftrag neu starten.

## Prüfergebnisse

Keine gelaufen (nichts geändert).
