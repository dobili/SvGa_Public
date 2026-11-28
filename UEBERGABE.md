# Übergabe Kontur Akt 2 – abgebrochen

Stand: 28.11.2026, Zweig `uebergabe-kontur-akt2` (von `beta` 4821a43).

## Grund des Abbruchs

Der Klon der privaten Bilder ging nicht:

```
git clone https://github.com/dobili/schach-abenteuer-inhalte ../schach-abenteuer-inhalte
fatal: could not read Username for 'https://github.com': terminal prompts disabled
```

Die Sitzung hat nur Zugriff auf `dobili/svga_public`. Der Versuch, das private Repository über
`add_repo` an die Sitzung zu hängen, wurde von der Rechteprüfung der Sitzung abgelehnt. Ohne
`SVGA_PRIVAT` lassen sich die Bauteilbögen nicht ansehen, die unsichtbaren Wände nicht prüfen
und die Verdeckungsfotos nicht machen; deshalb wie im Auftrag vorgesehen abgebrochen.

## Geändert

Nichts. Keine Einträge in `bauteile.json`, keine Szenen, keine Obergrenzen.

## Damit es klappt

Die Sitzung braucht Lesezugriff auf `dobili/schach-abenteuer-inhalte` (Repository der
Umgebung oder der Sitzung hinzufügen bzw. `add_repo` erlauben). Danach kann der Auftrag mit der
Liste der 72 Einträge unverändert neu gestartet werden.
