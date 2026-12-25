"""Zwei Sitzende zugleich auf einem Platz (Teil der Stationsprüfung, stationslage.py).

Warum: Seit lange Bänke in Plätze geteilt sind (sitzplatz.ts, bankplatz; 1.12.2026), rücken zwei
Personen auf benachbarten Feldern einer kleinen Bank auf denselben Platz, wenn die Bank nur einen
hat (mfBank mit Maßstab 0,75 vor dem Rathaus in Ironwood: Teague 18–21 Uhr auf 30, 46 und Big Joe
17–21 Uhr auf 31, 46). Ihre Bilder lägen übereinander. Geprüft wird je Karte und Fassung jedes Paar
von Sitzblöcken der Tagesabläufe mit gemeinsamer Stunde: Überlappen sich ihre Bilder waagerecht um
mehr als ERLAUBT Pixel und liegen ihre Fußlinien weniger als VERSATZ_MINDESTENS auseinander, ist das
ein Befund ``doppelt``. Abhilfe in den Daten: eine der beiden Stationen auf einen anderen Platz.
Seit 25.12.2026 zählen auch die Sitzenden der Szenen mit, Statisten in den Stunden ihres ``wann`` und
Figuren ohne Tagesablauf immer (Waschsalon Cedar Creek: Der Mann mit der Zeitung, Feld 3, 8, verdeckte
mittags Jonah auf 3, 7 derselben Bank; feldbelegung.py vergleicht nur gleiche Felder).
Abhängigkeiten ohne Pillow.
"""

from itertools import combinations

from pipeline.abenteuer.belebung import sitzt
from pipeline.abenteuer.laufplatz import TAG, lade_stunden, unterwegs
from pipeline.abenteuer.tagesablauf_entwurf import stunden

# Bild einer Sitzenden (wie stationslage.py): halbe Breite und Höhe in Kartenpixeln.
SITZ_HALB, SITZ_HOEHE = 6, 20
# So viele Pixel dürfen sich zwei Sitzende nebeneinander überlappen (Schultern, Arme).
ERLAUBT = 3
# So weit müssen die Fußlinien zweier Sitzender mindestens auseinander liegen (hintereinander auf einer
# seitlich gesehenen Bank: die untere sitzt vor der oberen).
VERSATZ_MINDESTENS = 6

# Bekannte Paare (Karte, wer, wer), im Spiel angesehen am 25.12.2026: Die Person aus dem Tagesablauf sitzt
# unsichtbar hinter der anderen. Behebung in den Daten (S2); die Liste wird nur kürzer, der Dauertest
# meldet erledigte Einträge.
OFFEN: frozenset[tuple[str, str, str]] = frozenset(
    {
        ("cedarCreek.bibliothek", "boateng", "samBibliothek"),
        ("cedarCreek.bibliothek", "boateng", "student"),
        ("cedarCreek.bibliothek", "botErik", "samBibliothek"),
        ("cedarCreek.bibliothek", "botErik", "student"),
        ("cedarCreek.bibliothek", "botMoritz", "samBibliothek"),
        ("cedarCreek.bibliothek", "botMoritz", "student"),
        ("cedarCreek.waschsalon", "botFrauSchulz", "mannMitZeitung"),
        ("cedarCreek.waschsalon", "jonah", "mannMitZeitung"),
        ("lockport.gasthaus", "botSamira", "wanderinBeimEssen"),
        ("lockport.gasthaus", "botSvenja", "stammgast"),
        ("mapleFalls.park", "abernathy", "rentner"),
        ("steinbruch.grube", "botLars", "hargrove"),
        ("summitCity.aussen", "sol", "rentner"),
    }
)


def sitzbloecke(ablaeufe: dict) -> list[tuple[str, dict, set[int]]]:
    """(Person, Block, Stunden) jedes Sitzblocks mit Karte. Beispiel: Teague 18–21 → {18, 19, 20}."""
    return [
        (name, b, set(stunden(b["von"], b["bis"])))
        for name, eintrag in ablaeufe.items()
        for b in eintrag.get("bloecke", [])
        if b.get("karte") and b.get("tut") == "sitzt"
    ]


def szenensitze(szene: dict, ablaeufe: dict, zeiten: dict) -> list[tuple[str, tuple[int, int], str, set]]:
    """(Quelle, Feld, Sitzrichtung, Stunden) der Sitzenden einer Szene, die kein Tagesablauf führt.

    Eingaben: Szene einer Fassung, Tagesabläufe, Stunden je ``wann`` (laufplatz.lade_stunden).
    Beispiel: mannMitZeitung, ``wann`` „arbeit“ → Stunden 6 bis 17; Figur ohne Tagesablauf → alle.
    """
    gefuehrt = set(ablaeufe) | {
        b["figur"] for a in ablaeufe.values() for b in a.get("bloecke", []) if "figur" in b
    }
    sitze = []
    for f in szene.get("figuren", []):
        if f.get("sitzt") and f["name"] not in gefuehrt:
            sitze.append((f"szene {f['name']}", f["feld"], f["sitzt"], set(range(TAG))))
    for b in szene.get("belebung", []):
        if b.get("typ") != "statist" or "feld" not in b or not sitzt(b):
            continue
        e = b.get("eigenschaften", {})
        da = {h for h in range(TAG) if unterwegs(e.get("wann", "immer"), h, zeiten)}
        sitze.append((f"statist {b['name']}", b["feld"], e.get("sitzt"), da))
    return [(q, tuple(feld), r if isinstance(r, str) else "", da) for q, feld, r, da in sitze]


def ueberlappung(karte, a, b) -> float | None:  # noqa: ANN001
    """Pixel, um die sich zwei Sitzende auf demselben Platz überlappen; None, wenn beide Platz haben."""
    (xa, fa, _), (xb, fb, _) = karte.sitzpunkt(a), karte.sitzpunkt(b)
    breit = 2 * SITZ_HALB - abs(xa - xb)
    return breit if breit > ERLAUBT and abs(fa - fb) < VERSATZ_MINDESTENS else None


def doppelte(karten: dict, ablaeufe: dict, geprueft: dict) -> list:
    """Befunde ``doppelt`` für Paare von Sitzenden mit gemeinsamer Stunde, ohne die bekannten (OFFEN)."""
    return [b for paar, b in alle_paare(karten, ablaeufe, geprueft) if paar not in OFFEN]


def alle_paare(karten: dict, ablaeufe: dict, geprueft: dict) -> list[tuple[tuple[str, str, str], object]]:
    """((Karte, wer, wer), Befund) jedes Paars auf demselben Platz, auch der bekannten."""
    from pipeline.abenteuer.stationslage import Befund, Station

    bloecke = [
        (name, Station(f"ablauf {name} {b['von']}–{b['bis']}", b["karte"], tuple(b["feld"]), "sitzt"), da)
        for name, b, da in sitzbloecke(ablaeufe)
    ]
    zeiten = lade_stunden()
    gefunden = []
    for name, fassungen in karten.items():
        hier = [b for b in bloecke if b[1].karte == name]
        for karte in fassungen:
            fest = [
                (quelle, Station(quelle, name, feld, "sitzt", richtung, karte.fassung), da)
                for quelle, feld, richtung, da in szenensitze(karte.szene, ablaeufe, zeiten)
            ]
            for (wer, a, ha), (wer_b, b, hb) in combinations(hier + fest, 2):
                # Gleiches Feld zweier Tagesabläufe meldet feldbelegung.py.
                beide_ablauf = not a.fassung and not b.fassung
                if wer == wer_b or not ha & hb or (beide_ablauf and a.feld == b.feld):
                    continue
                if (name, a.feld, "doppelt") in geprueft:
                    continue
                if (px := ueberlappung(karte, a, b)) is not None:
                    text = f"{px:.0f} px auf demselben Platz wie {b.quelle} {b.feld} ({min(ha & hb)} Uhr)"
                    paar = (name, wer.split()[-1], wer_b.split()[-1])
                    gefunden.append((paar, Befund(a, karte.fassung, "doppelt", text)))
    return gefunden
