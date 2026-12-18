"""Summit City: das einprägsame Ortsthema in D-Dur, Nacht, Lernen, das Kampfthema von Akt 4 und Hastings.

Seit 15.12.2026 (Akt 4 mit eigenem Klang, Klangplan A0.16) stehen die Fassungen der Stadt und
das Kampfthema in akt4_gipfel.py; hier bleiben der Kopf (Zitate in akt4_koepfe.py) und Hastings.

Warum: Summit City ist klar, kalt und karg (Klangplan 4A1); ihr Leitmotiv ist das Endspielmotiv,
der Quintenturm 1 – 5 – 2' – 6' – 3'' (A1). Der ganze Turm ist zu weit für einen Kopf zum
Mitsummen (Klangplan A0, höchstens eine Oktave). Seit der Umstellung auf A0 (Etappe Akt 4,
22.11.2026) gilt:

- Kopf (2 Takte): D A H | A E Fis. Die Quinte D–A ist der erste Schritt des Turms und das
  Kennzeichen; in den Takten 3 und 4 steigt der Turm weiter (1 – 5 – 2').
- Form A A' B A' offen; im B-Teil schweigt das Klavier oben, das Cello antwortet tief. Drei Spuren:
  grund (Klavier in einzelnen Tönen, Kontrabass), melodie, zusatz (das hohe Streicherflageolett).
- Das Kampfthema von Akt 4 ist derselbe Kopf in Achteln geschärft (Clubkampf gegen Ward, 126).
  Das Turnier in der Hauptstadt steigert es (``arena.vorrunde``, akt4_finale.py).

Ersatz: Das Flageolett sind die Violinen zwei Oktaven hoch, ohne eigenes Flageolett-Register.
Sonderfall: „Mit jedem Abtausch fällt ein Ton weg“ (Clubkampf) hängt am Spielverlauf.

Hastings: Wards Erzählung spielt Ambroses Walzer (``ambrose1``, mit der ♯4, wie 1857) als
Streichquartett: Geige, zweite Violine, Bratsche, Cello. Bei jedem Schach des Turms ein gezupfter
Ton, sechsmal steigend, über der Dominante; dann die warme Auflösung.
"""

from pipeline.abenteuer.ton.satzplan import Satz, Stimme, Teil
from pipeline.abenteuer.ton.stuecke.ambrose1 import WALZER_A, WALZER_B

AKT = 4
TONART = "D"
OBEN = 1
# Flageolett: zwei Oktaven über der Lage der Stufen.
FLAGEOLETT = 2

KOPF = "1:1 5:2 6:1 | 5:1 2:1 3:2"
A = Teil("I | IV | I | V", f"{KOPF} | 1:1 5:2 2':1 | 6:2 5:2")


def nur(*teile: str) -> frozenset[str]:
    """Kurzform für die Teile, in denen eine Stimme spielt."""
    return frozenset(teile)


# Sechs gezupfte Töne über der Dominante, je einer für ein Schach des Turms, steigend.
SCHACH = Teil(
    "V | V | V7 | V7 | V7 | V7 | V7 | V7",
    linien={"pizz": "5,:3 | 7,:3 | 2:3 | 4:3 | 5:3 | 7:3 | r:3 | r:3"},
)
HASTINGS_SCHLUSS = Teil("I | IV | V7 | I | I | I", "5:3 | 6:3 | 2':3 | 1':3 | 1':6")
HASTINGS = Satz(
    "hastings",
    "Hastings",
    "G",
    100,
    3,
    {
        "vor": Teil("I | I | V7 | V7"),
        "a": WALZER_A,
        "b": WALZER_B,
        "schach": SCHACH,
        "schluss": HASTINGS_SCHLUSS,
    },
    ("vor", "a", "b", "a", "schach", "schluss"),
    (
        Stimme("geige", "melodie", 0.85, 0.2, 0.4, 1, 56, nur("a", "b", "schluss")),
        Stimme("violinen", "halten", 0.35, -0.25, 0.4, 0, 34),
        Stimme("bratschen", "walzer", 0.5, -0.1, 0.4, -1, 38, nur("vor", "a", "b", "schluss")),
        Stimme("bratschen", "halten", 0.5, -0.1, 0.4, 0, 40, nur("schach")),
        Stimme("cello", "bass_zweier", 0.65, 0.1, 0.35, 1, 48, nur("vor", "a", "b", "schluss")),
        Stimme("cello", "bass_grund", 0.6, 0.1, 0.4, 1, 46, nur("schach")),
        Stimme("violinen_pizz", "noten", 0.8, 0.3, 0.35, 1, 62, nur("schach"), "pizz"),
    ),
    schleife=False,
    akt=AKT,
    beschreibung="Später, reifer: Ambroses Walzer als Streichquartett, sechs gezupfte Schachs, warm gelöst.",
)

STUECKE = (HASTINGS,)
