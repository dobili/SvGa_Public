// Doors with nothing behind them (playtest check B5). English version of the German file.

// Winter im Süden (S3, 25.12.2026): vom Kauf des Werks bis zur Nadel in Desert Springs, hier nur gelesen.
VAR kaufGesehen = false
VAR nadelDesertSprings = 0
VAR angesehenMotelTuer = false
VAR angesehenRaststaetteKuechentuer = false
VAR angesehenAntiquariatLuke = false
VAR angesehenTankstelleLagertuer = false
VAR angesehenWohnungBlauTuer = false
VAR angesehenWohnungGrauTuer = false
VAR angesehenBauernhausKammertuer = false
VAR angesehenGasthausHintertuer = false
VAR angesehenSchleuseStemmtor = false
VAR angesehenWohnzimmerFlurtuer = false
VAR angesehenBergstationPlattformtuer = false
VAR angesehenBibliothekSeiteneingang = false
VAR angesehenLandstrasseHolztor = false

=== motel_tuer ===
{angesehenMotelTuer:
    The door stays shut. Behind it, a fridge hums. #sprecher:erzaehler
- else:
    ~ angesehenMotelTuer = true
    A plain wooden door with a brass sign: “Staff only.” #sprecher:erzaehler
}
-> END

=== raststaette_kuechentuer ===
{angesehenRaststaetteKuechentuer:
    The door stays shut. Inside, a pan clatters. #sprecher:erzaehler
- else:
    ~ angesehenRaststaetteKuechentuer = true
    The kitchen door. Through the gap comes a smell of frying fat and coffee. #sprecher:erzaehler
}
-> END

=== antiquariat_luke ===
{angesehenAntiquariatLuke:
    The hatch stays shut. Down there it smells of old paper. #sprecher:erzaehler
- else:
    ~ angesehenAntiquariatLuke = true
    A trapdoor in the floor with an iron ring. Someone has pushed a rug half over it. #sprecher:erzaehler
}
-> END

=== tankstelle_lagertuer ===
{angesehenTankstelleLagertuer:
    The door stays shut. Behind it, the air smells of rubber and oil. #sprecher:erzaehler
- else:
    ~ angesehenTankstelleLagertuer = true
    A door with an oil stain on the handle. The sign says: “Storage.” #sprecher:erzaehler
}
-> END

=== wohnung_blau_tuer ===
{angesehenWohnungBlauTuer:
    The door stays shut. A strip of light glows beneath it. #sprecher:erzaehler
- else:
    ~ angesehenWohnungBlauTuer = true
    The bedroom door is closed. What lies behind it is none of your business. #sprecher:erzaehler
}
-> END

=== wohnung_grau_tuer ===
{angesehenWohnungGrauTuer:
    The door stays shut. Behind it, an alarm clock ticks softly. #sprecher:erzaehler
- else:
    ~ angesehenWohnungGrauTuer = true
    The bedroom door is closed. You'd rather not knock. #sprecher:erzaehler
}
-> END

=== bauernhaus_kammertuer ===
{angesehenBauernhausKammertuer:
    The door stays shut. Something rustles behind it, maybe a mouse. #sprecher:erzaehler
- else:
    ~ angesehenBauernhausKammertuer = true
    A low door to the pantry. It smells of apples and flour. #sprecher:erzaehler
}
-> END

=== gasthaus_hintertuer ===
{angesehenGasthausHintertuer:
    The door stays shut. Cutlery clinks inside. #sprecher:erzaehler
- else:
    ~ angesehenGasthausHintertuer = true
    A door behind the counter. A smell of stew drifts over from there. #sprecher:erzaehler
}
-> END

=== schleuse_stemmtor ===
{angesehenSchleuseStemmtor:
    The gate stays shut. Water drips from the seams. #sprecher:erzaehler
- else:
    ~ angesehenSchleuseStemmtor = true
    A massive lock gate. The water behind it stands higher than here. #sprecher:erzaehler
}
-> END

=== wohnzimmer_flurtuer ===
{angesehenWohnzimmerFlurtuer:
    The door stays shut. There are even more boxes behind it. #sprecher:erzaehler
- else:
    ~ angesehenWohnzimmerFlurtuer = true
    The door to the hallway. A smell of coffee comes from behind it. #sprecher:erzaehler
}
-> END

=== bergstation_plattformtuer ===
{angesehenBergstationPlattformtuer:
    The glass door rattles in the wind. Out on the platform it's cold. #sprecher:erzaehler
- else:
    ~ angesehenBergstationPlattformtuer = true
    A glass door to the platform. Outside, the wind whistles. #sprecher:erzaehler
}
-> END

=== bibliothek_seiteneingang ===
{angesehenBibliothekSeiteneingang:
    The door stays shut. Paper rustles inside. #sprecher:erzaehler
- else:
    ~ angesehenBibliothekSeiteneingang = true
    The library's side entrance. A sign: “Deliveries only.” #sprecher:erzaehler
}
-> END

=== landstrasse_holztor ===
{angesehenLandstrasseHolztor:
    The gate stays shut. {kaufGesehen and nadelDesertSprings < 1:The wind moves over the stubble.|The corn rustles in the wind.} #sprecher:erzaehler
- else:
    ~ angesehenLandstrasseHolztor = true
    A wooden gate tied shut with wire. {kaufGesehen and nadelDesertSprings < 1:Behind it lies a field of stubble.|Corn stands behind it.} #sprecher:erzaehler
}
-> END

