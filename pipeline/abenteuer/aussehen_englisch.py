"""Englische Wortformen der Prüfung aussehen.py: Merkmal → Muster, gleiche Merkmale wie im Deutschen.

Warum: Die englischen Dialoge sind eigene Texte. Ändert jemand nur die deutsche Fassung, blieb der
Widerspruch zum Bild im Englischen stehen (Auftrag des Hauptchats, 24.12.2026).

Eingegrenzt sind Wörter mit einem zweiten Sinn („hood“ des Pickups, „tie“ als Remis, „pipe“ als Rohr) und
Wörter, die auch im Deutschen nicht zählen („Wanderschuhe“, „Sakko“, „Fliege“, die Tasche einer Jacke).

Abhängigkeiten: keine.
"""

MERKMALE_ENGLISCH = {
    "strohhut": r"[Ss]traw hat",
    # Mützen heißen im Englischen oft „hat“; sie zählen unter „muetze“, der Bauhelm unter „helm“.
    "hut": (
        r"(?<![Ss]traw )(?<![Hh]ard )(?<!knit )(?<!knitted )(?<!wool )(?<!woolly )(?<!bobble )(?<!chef's )"
        r"[Hh]at"
    ),
    "muetze": r"(?:[Cc]ap|[Bb]eanie|(?:[Kk]nit(?:ted)?|[Ww]ool(?:ly)?|[Bb]obble|[Cc]hef's) hat)",
    "kopftuch": r"(?:[Hh]eadscarf|[Hh]ead ?wrap|[Bb]andanna|[Bb]andana)",
    "sonnenbrille": r"[Ss]unglasses",
    "schutzbrille": r"(?:(?<!flying )[Gg]oggles|[Ss]afety glasses)",
    "brille": r"(?:(?<![Ss]afety )(?:reading |his |her |their )[Gg]lasses|[Ss]pectacles)",
    "bart": r"(?:[Bb]eard(?:ed)?|[Mm]o?ustache)",
    "glatze": r"[Bb]ald(?: head)?",
    "zoepfe": r"(?:[Bb]raids|[Pp]igtails|[Pp]laits)",
    "zopf": r"(?:[Bb]raid|[Pp]laited|[Pp]onytail)",
    "dutt": r"(?:[Hh]air ?bun|in a bun)",
    "locken": r"(?:[Cc]urls|[Cc]urly)",
    "lockenwickler": r"(?:[Cc]urlers|[Hh]air rollers)",
    "straehne": r"[Ss]trand of (?:\w+ )?hair",
    "haar": r"[Hh]air(?! (?:curlers|rollers|bun))",
    "uniform": r"[Uu]niform",
    "kapuze": r"(?:[Hh]oodie|[Hh]ooded|(?:in an?|his|her|with an?) hood)",
    "pullover": r"(?:[Ss]weater|[Pp]ullover|[Jj]umper)",
    "strickjacke": r"[Cc]ardigan",
    "jacke": r"(?<!suit )(?<!uniform )[Jj]acket(?! pockets?)",
    "weste": r"(?:[Vv]est|[Ww]aistcoat)",
    "mantel": r"(?:(?<!frock )[Cc]oat(?! pockets?)|[Oo]vercoat|[Ss]mock)",
    "schuerze": r"[Aa]pron(?: pocket)?",
    "hemd": r"(?:[Ss]hirt|T-shirt)",
    "bluse": r"[Bb]louse",
    "kleid": r"(?:a|the|her|his) (?:\w+ )?dress",
    "rock": r"(?:[Ss]kirt|[Ff]rock coat)",
    "latzhose": r"(?:[Oo]veralls|[Dd]ungarees)",
    "hose": r"(?:[Pp]ants|[Tt]rousers|[Jj]eans)(?! pockets?)",
    "laufkleidung": r"[Rr]unning (?:gear|clothes)",
    "oelzeug": r"(?:[Oo]ilskins?|[Rr]ain gear)",
    "krawatte": r"(?:[Nn]ecktie|(?<!be )(?:his|her) (?:\w+ )?(?<!bow )tie)",
    "hosentraeger": r"[Ss]uspenders",
    "kette": r"(?:[Pp]earl necklace|[Ss]tring of pearls|[Pp]earls)",
    "helm": r"(?:[Hh]elmet|[Hh]ard hat)",
    "stiefel": r"(?<!hiking )[Bb]oots",
    "rucksack": r"[Bb]ackpack",
    "fernglas": r"[Bb]inoculars",
    "pfeife": r"(?:(?<!finger )[Ww]histle|(?:his|her) pipe)",
    "fernrohr": r"(?:[Ss]pyglass|[Tt]elescope)",
}
