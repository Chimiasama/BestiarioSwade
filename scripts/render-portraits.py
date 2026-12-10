"""Render local creature illustrations using Pillow and the original reference sheets.

Pass the JSON export of services/monsterData.ts and a directory of reference sheets
(listed in LAYOUT, as PNG or WebP).
"""
import argparse
import csv
import hashlib
import io
import json
import math
import random
import re
import unicodedata
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SIZE = 304
LAYOUT = {
    "beasts": "wolf snake dragon raven bear cat stag boar crocodile spider scorpion centipede frog bat octopus shark",
    "people": "knight wizard elf dwarf orc goblin troll demon skeleton zombie ghost vampire rogue cowboy hero soldier",
    "oddities": "golem robot tree eye fire ice water air slime plant gargoyle mushroom griffin werewolf alien bone-dragon",
    "wildlife": "horse bison rat hyena eagle owl turtle lizard hornet ant beetle mantis crab jellyfish anglerfish leech",
    "fantasy": "angel minotaur giant mermaid lamia ogre imp wisp samurai nomad noble nun fishfolk horror cyborg alchemist",
    "people-variants": "masked-hero queen bandit ranger sorceress merchant woman-guard shaman marshal vaquero necromancer gangster service-robot amphibian-alien cave-alien pilot",
    "rarities": "ape tanuki kappa qilin manticore mimic jester harpy lava-golem leviathan cactus dead-cowboy haunted-armor shadow drone orb",
    "legends": "loira chupacabra puppet hag curupira saci frankenstein mummy chimera fox roc owlbear sphinx dryad worm metal-beetle",
}

# Compound identities precede their components so that, for example, a
# humanoid rat is distinguished from an ordinary rat and an undead dragon
# from a living dragon. Terms are normalized before matching.
IDENTITIES = [
    ("loira", r"loira do banheiro"),
    ("dead-cowboy", r"pistoleiro retornado|regimento negro"),
    ("haunted-armor", r"armadura assombrada|estatua viva"),
    ("harpy", r"harpia|manananggal"),
    ("lava-golem", r"golem de lava"),
    ("leviathan", r"leviata"),
    ("cactus", r"cardo|cacto|arbusto agulha|salsola"),
    ("shadow", r"(?:homem|andarilho|manto) sombri|homem esguio|neblina|nevoa|sombra assassin|noppera bo"),
    ("drone", r"hiperdrone|drone|esfera de guerra"),
    ("ape", r"macaco|chimpanz|gorila"),
    ("tanuki", r"tanuki|mangusto"),
    ("kappa", r"kappa"),
    ("qilin", r"qilin"),
    ("manticore", r"manticora"),
    ("mimic", r"mimico"),
    ("jester", r"bufao|palhaco"),
    ("marshal", r"agente da lei|xerife"),
    ("necromancer", r"necroman"),
    ("gangster", r"gangue|mafia|triade"),
    ("service-robot", r"robo (?:diplomata|engenheiro|medico|trabalhador|de prazer)"),
    ("merchant", r"mercador|artesao|apostador|executivo|diplomata|cortesao|bibliotecario"),
    ("pilot", r"piloto|navegador celeste|artilheiro|minerador"),
    ("ranger", r"arqueir|patrulheir|rastreador"),
    ("shaman", r"xama"),
    ("sorceress", r"bruxa|consertadora|feiticeira|profetisa"),
    ("chupacabra", r"chupacabra"),
    ("puppet", r"boneco|marionete|pelucias"),
    ("hag", r"pisadeira|estriga|baba yaga"),
    ("curupira", r"curupira"), ("saci", r"saci"),
    ("frankenstein", r"frankenstein|homem retalho|golem de carne"),
    ("mummy", r"mumia|ressecador"),
    ("chimera", r"quimera"), ("fox", r"raposa|kitsune"),
    ("roc", r"p[aá]ssaro trovao|roca|pterossauro|p[ae]ssaro gigante"),
    ("owlbear", r"urso coruja|gatoruja"),
    ("sphinx", r"esfinge"), ("dryad", r"driade|ninfa|spriggan|espirito da natureza"),
    ("metal-beetle", r"(?:besouro|tarantula|aranha).*(?:mecanic[oa]|ferro)|anansi"),
    ("bone-dragon", r"(?:dragao|draco|t rex).*(?:osso|esquele|zumbi)|(?:osso|esquele|zumbi).*(?:dragao|draco)"),
    ("air", r"elemental.*(?:ar|tempo)|nuvem de fumaca|dervixe"),
    ("ice", r"(?:elemental|gigante|rainha|guerreiro).*(?:gelo|geada)|yeti"),
    ("fire", r"(?:elemental|tempestade|salamandra|gigante|esqueleto).*(?:fogo|plasma|atomico|flamejante)|fenix|vulcano|surtr|enxofre"),
    ("water", r"elemental.*(?:agua|mar)|tsunami"),
    ("golem", r"golem|elemental.*terra|pedregulho|colosso|gigante de pedra"),
    ("wisp", r"fogo fatuo|luz verde|manifestacao elemental|elemental de luz"),
    ("fishfolk", r"ictinita|sahaugin|atlante|aquariano|homem tubarao|monstro aquatico"),
    ("werewolf", r"lobisomem|licantrop|(?:homem|hibrido).*(?:lobo|cachorro|cao|rato|ratazana|urso|tigre|jaguar)|povo ratazana|lupino"),
    ("lamia", r"lamia|medusa|naga|povo serpente|mulher venenosa"),
    ("mermaid", r"sereia|tritao"), ("minotaur", r"minotauro|centauro"),
    ("horror", r"cthulhu|nyarlathotep|shoggoth|glomer|leviata|horror celestial|devorador.*(?:psiquico|cerebro)|tentacul|mi go|p[oa]lipo"),
    ("worm", r"verme|tenia|lesma|boca de areia|bicho dos tuneis"),
    ("leech", r"sanguessuga|sugadora"),
    ("slime", r"limo|gosma|gelatin|superglom"),
    ("mushroom", r"cogumelo|micel|fungo|esporo|enxamideo"),
    ("tree", r"arvore|arb[oó]reo|rameiro|topiaria|espantalho"),
    ("plant", r"arbusto|cardo|vinha|floran|vegetal|planta|raiz ambulante|algas|deusa verde|salsola|vagem"),
    ("eye", r"observador|beyonder|grande olho|olhos negros"),
    ("gryphon", r"grifo|hipogrifo"),
    ("gargoyle", r"gargula"),
    ("ghost", r"fantasm|espectr|assombr|aparicao|banshee|espirito|poltergeist|manitu|chinook|dama branca|sombra conjurada"),
    ("skeleton", r"esquele|ossada|caveira|lich|mictlantecuhtli|draugr|fossil"),
    ("vampire", r"vampir|nosferatu|dhampyr|jiangshi"),
    ("zombie", r"zumbi|carni[cç]al|cadaver|morto errante|morto ardente|retornado|ressuscit|desmorto|afogado|possessor"),
    ("imp", r"diabrete"),
    ("angel", r"anjo|angel|celestial|harpia"),
    ("demon", r"demon|inferna[lri]|diabo|asmod|balor|pazuzu|succub|sucubo|incubo|oni|kyton|faminita"),
    ("dragon", r"dragao|draco|draken|wyvern|hidra|uktena|draconiano"),
    ("gryphon", r"peritio"),
    ("horse", r"cavalo|corcel|pegaso|unicorn|sleipnir|mula"),
    ("bison", r"bufalo|bisao|rinobisao|gado|elefante|mamute|rinoceronte|touro"),
    ("stag", r"cervo|alce|carneiro|satiro"),
    ("hyena", r"hiena|gnoll|crocota"),
    ("wolf", r"lobo|cao|caes|cachorro|coiote|worg|canino|barghest"),
    ("cat", r"gato|felin|tigre|leao|pantera|jaguar|puma|rakash|povo fera"),
    ("bear", r"urso|carcaju|sasquatch|wendigo|pe grande"),
    ("boar", r"javali|porco"),
    ("rat", r"rato|ratazana|ratroz|guaxinim|toupeira|coelho|roedor"),
    ("scorpion", r"escorpi|escorpiodilo"), ("spider", r"aranh|t[ae]rr?antul|arachne|aracne|viuva sangrenta"),
    ("centipede", r"centopeia|lacraia"),
    ("hornet", r"vespa|abelha|mosquito|mariposa|insetoide"),
    ("ant", r"formiga"),
    ("beetle", r"besouro|barata|carrapato|ferrugem"),
    ("mantis", r"louva deus|gafanhoto|inseto"),
    ("crocodile", r"crocodil|jacare|aligat"),
    ("snake", r"cobra|cascavel|serpente|anaconda|vibora|basilisc"),
    ("turtle", r"tartaruga|jabuti|cagado"),
    ("lizard", r"lagarto|saurio|salamandra|troglodita|velocirraptor|raptor|dinossauro|tiranossauro|t rex"),
    ("frog", r"sapo|ranideo|anfibio|saltador"),
    ("crab", r"caranguej|craca|lagosta|ortocone"),
    ("jellyfish", r"agua viva|medusa marinha"),
    ("octopus", r"polvo|lula|octop|quadrapus"),
    ("anglerfish", r"peixe|enguia|cardume|arraia|baleia|golfinho|marinho"),
    ("shark", r"tubarao|mako"),
    ("bat", r"morceg"), ("owl", r"coruja"), ("raven", r"corvo|gralha|hugin"),
    ("eagle", r"ave|aviano|passar|aguia|gaviao|pelicano|basabasa|cocatriz|tordo"),
    ("dwarf", r"anao"), ("elf", r"elfo|elfic|elfa"),
    ("orc", r"orc|hobgoblin"), ("goblin", r"goblin|bugbear|kobold|gremlin|duende|pequenino|leprechaun"),
    ("troll", r"troll"), ("ogre", r"ogro"), ("giant", r"ciclope|golias|gigante"),
    ("cyborg", r"ciborg|cyber|ciber"), ("robot", r"robo|droide|drone|android|automa|maquina|mecha|mecanic|simulacro|eliminador"),
    ("alien", r"xenomorf|alien|extraterrest|xerin|daniken|cinzento|parasita|aswang|mutante|metamorfo"),
    ("samurai", r"ronin|samurai"), ("cowboy", r"pistoleir|cauboi|cowboy|cocheiro|juiz enforcado"),
    ("alchemist", r"alquimist|cientist|engenheir|consertador|inventor"),
    ("wizard", r"feiticeir|mago|tecnomago|arquiconjurador|conjurador|aprendiz|psionista|cultista|sabio|oraculo|ocultista|jinni"),
    ("nun", r"sacerdot|clerig|acolit|religios"),
    ("noble", r"nobre|diplomata|cortes|princes|duques|rainha|realeza|atriz"),
    ("rogue", r"assassin|ladrao|ladra|gatuno|bandido|ninja|espiao|contrabandi|criminos|pirata|capanga|rufiao"),
    ("knight", r"cavaleiro|escudeiro|cruzado|gladiador|armadura|legionario|minotauro|atirador"),
    ("soldier", r"soldad|fuzileir|swat|policial|oficial medico|piloto|bombardeiro"),
    ("knight", r"guard|sentinela|mercenari|milicia|combatente|guerreiro|veteran|patrulheir|oficial|comandante|capitao|tenente"),
    ("nomad", r"selvagem|barbar|cacador|campones|plebeu|ilheu|servo|bosqu|trabalhador|pastor|tripulacao|cidadao|morador|bogoviano|masseiano|maseiano|tripulante"),
]

SPECIAL_NAMES = {
    "basabasa": "eagle", "escorpiodilo": "scorpion", "rinobisao": "bison",
    "arame sangrento": "horror", "quimera mitologica": "chimera", "pihu": "nomad",
    "yamya o necromante": "wizard", "shamni": "wizard", "neogolfinho": "anglerfish",
    "saltador": "frog", "caranguejos aranha": "crab", "t re x esqueletico": "bone-dragon",
    "espirito vinculado": "wisp", "anjo infernal": "demon", "cavalo esqueletico": "skeleton",
    "hugin passaro mecanico": "metal-beetle", "sleipnir cavalo mecanico": "robot",
    "hanuman automato de combate": "robot", "assistente": "robot",
    "bando": "wolf", "amikiri": "crab", "joroguma": "spider", "naos": "tree",
    "raptor sombrio": "lizard", "ajudante": "nomad", "magnetron": "robot",
    "minga": "wizard", "capitao da forca expedicionaria": "samurai",
    "maseiano principe": "noble", "guerra das sombras": "shadow",
    "cidade flutuante": "alien", "planeta vivo": "tree", "sargaco espacial": "plant",
    "cavalo do cocheiro sombrio": "horse", "o rei de amarelo": "horror",
    "feira dos mortos": "ghost", "rastro de sangue": "shadow", "buraco negro": "orb",
    "nuvem neural": "orb", "cerebro": "orb", "criatura do id": "horror",
    "cabeca de areia": "golem", "decompositor": "mushroom",
    "toupeira do lago": "rat", "aberracao do rebanho": "chimera",
    "tempestade": "air", "rainha do gelo": "ice", "atomico": "fire",
    "apex": "amphibian-alien", "kaliano": "cave-alien", "setneru": "lamia",
    "espantalho": "plant", "perseguidor do milharal": "plant",
    "neochimpanze": "ape", "neocachorro": "wolf", "neogolfinho": "anglerfish",
    "polipo voador": "horror", "cria negra": "horror", "kinoko": "mushroom",
    "abominacao jindan": "horror", "khazok": "golem", "bocarra": "crocodile",
    "boomer": "lizard", "emotor": "ape", "fera terremoto": "lizard",
    "enceph": "orb", "vazio": "shadow", "andarilho dimensional": "shadow",
    "hibrido homem reptil": "fishfolk", "perseguidor do medo": "shadow",
    "agente governamental": "marshal", "investigador": "rogue", "vitima": "merchant",
    "strygoth": "gargoyle", "precursor": "harpy", "cabeca voadora": "orb",
    "jordan": "rogue", "nui": "woman-guard", "kelly": "ranger", "garridan": "alchemist",
    "nyama": "bandit", "tokpela": "samurai", "jamila whapi": "ranger", "texu topeira": "rat",
    "casaco de carne": "shadow", "gramafaca": "plant",
    "animal com raiva modelo": "wolf", "hibrido animal modelo": "chimera",
    "veiculo senciente": "drone", "cidadao": "merchant",
    "electron": "masked-hero", "quilowatt": "masked-hero",
    "guardiao povo fera leao": "cat", "cascavel do deserto desert rattler": "worm",
}

ATMOSPHERES = {
    "forest": ((12, 34, 28), (161, 170, 88)),
    "desert": ((47, 24, 19), (227, 163, 90)),
    "cosmos": ((16, 24, 54), (128, 175, 235)),
    "crypt": ((35, 17, 29), (173, 105, 151)),
    "forge": ((47, 29, 22), (240, 172, 97)),
    "abyss": ((10, 31, 49), (76, 193, 201)),
    "frost": ((20, 36, 51), (155, 212, 233)),
    "flame": ((55, 19, 14), (248, 135, 67)),
    "citadel": ((33, 28, 37), (211, 174, 102)),
    "storm": ((22, 27, 54), (156, 177, 249)),
    "city": ((30, 24, 49), (186, 134, 225)),
}

FACETS = {
    "flora": r"floresta|mata|planta|espinhos|vinha|raizes|veneno vegetal",
    "ice": r"gelo|geada|frig|nevasca|congel|glacial",
    "fire": r"fogo|chamas|queim|lava|calor|plasma|incend",
    "venom": r"veneno|toxina|peconh|acido|corrosivo",
    "water": r"aquatic|marinho|submers|correnteza|natacao|agua|abissal",
    "lightning": r"eletric|relampago|trovao|tempestade",
    "spirit": r"etereo|espiritual|incorporeo|assombr|intangivel",
    "artifice": r"mecanico|constructo|vapor|engrenag|eletronico|automa",
    "arcane": r"magia|feitico|arcano|conjur|psiqu|telecines",
    "armor": r"armadura|couraca|carapaca|blindagem|escudo",
    "flight": r"voo|asas|alado|voador",
    "hunt": r"garras|mordida|predador|rastrear|faro|presas",
}

NATURAL = set(LAYOUT["beasts"].split() + LAYOUT["wildlife"].split()) | {
    "worm", "fox", "chupacabra", "owlbear", "griffin", "roc", "tree", "plant", "dryad", "mushroom",
    "ape", "tanuki", "qilin", "cactus", "harpy",
}
AQUATIC = {"fishfolk", "mermaid", "water", "octopus", "shark", "anglerfish", "jellyfish", "crab", "leech", "crocodile", "kappa", "leviathan"}
UNDEAD = {"ghost", "loira", "skeleton", "bone-dragon", "zombie", "vampire", "mummy", "wisp", "hag", "dead-cowboy", "haunted-armor", "shadow", "necromancer"}
HUMAN_ROLES = {"knight", "soldier", "rogue", "nomad", "wizard", "noble", "nun", "cowboy", "hero", "alchemist", "samurai"}


def fold(value):
    ascii_text = unicodedata.normalize("NFKD", str(value or "")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", ascii_text).strip()


IDENTITIES = [(("griffin" if key == "gryphon" else key), re.compile(rf"\b(?:{pattern})\w*\b"))
              for key, pattern in IDENTITIES]
FACETS = {key: re.compile(rf"\b(?:{pattern})\w*\b") for key, pattern in FACETS.items()}


def infer(monster):
    name = fold(monster["name"])
    title = fold(monster.get("archetype"))
    ancestry = fold(monster.get("race"))
    book = fold(monster.get("sourcebook"))
    history = fold(monster.get("sourceText") if monster.get("referenceOnly") else monster.get("history"))[:2200]
    first_description = history.split("atributos")[0][:850]
    traits = " ".join(fold(a["name"] + " " + a["description"]) for a in monster.get("abilities", []))
    features = " ".join((title, ancestry, history, traits, fold(monster.get("powers")), fold(monster.get("weapons"))))
    options = [(key, pattern.search(name)) for key, pattern in IDENTITIES]
    family = SPECIAL_NAMES.get(name) or next((key for key, hit in options if hit), None)
    basis = "nome"
    if family is None:
        family = next((key for key, rule in IDENTITIES if rule.search(f"{ancestry} {title}")), None)
        basis = "tipo"
    if name == "assistente" and "constructo" not in ancestry:
        family = "merchant"
    if family is None and "morto vivo" in ancestry:
        family, basis = "zombie", "tipo"
    if family is None and "constructo" in ancestry:
        family, basis = ("robot" if "sci fi" in book or "vapor" in book else "golem"), "tipo"
    if family is None and "elemental" in ancestry:
        family, basis = "air", "tipo"
    if family is None and "animal" in ancestry:
        family, basis = "wolf", "tipo"
    if family is None:
        family = next((key for key, rule in IDENTITIES if rule.search(first_description)), None)
        basis = "descrição"
    if family is None:
        basis = "cenário"
        if "sci fi" in book:
            family = "alien"
        elif "superpoderes" in book:
            family = "hero"
        elif "deadlands" in book:
            family = "cowboy"
        elif "horror" in book:
            family = "horror"
        else:
            family = "nomad"

    if family == "soldier" and "sci fi" not in book:
        family = "knight"
    if family in HUMAN_ROLES:
        if "deadlands" in book and family in {"knight", "soldier", "rogue", "nomad"}:
            family = "cowboy"
        elif "sci fi" in book and family in {"knight", "soldier", "hero"}:
            family = "soldier"
        elif "superpoderes" in book and family in {"knight", "soldier", "wizard"}:
            family = "hero"
        elif "arte da guerra" in book and family in {"knight", "soldier"}:
            family = "samurai"

    descriptor = f"{name} {title} {ancestry}"
    variation = hashlib.sha256(monster["id"].encode()).digest()[0]
    if family == "hero":
        family = "masked-hero"
    elif family == "cowboy" and variation % 3:
        family = "marshal" if variation % 3 == 1 else "vaquero"
    elif family == "knight" and variation % 3 == 0:
        family = "woman-guard"
    elif family == "rogue" and variation % 3 == 0:
        family = "bandit"
    elif family == "noble" and re.search(r"rainha|duquesa|princesa", descriptor):
        family = "queen"
    elif family == "alien" and variation % 3:
        family = "cave-alien" if variation % 3 == 1 else "amphibian-alien"

    scores = {
        key: (5 if pattern.search(name) else 0) + (2 if pattern.search(f"{ancestry} {title}") else 0)
        + min(4, len(pattern.findall(features)))
        for key, pattern in FACETS.items()
    }
    motifs = sorted((key for key in scores if scores[key]), key=lambda key: -scores[key])[:3]
    if name in {"quilowatt", "electron", "magnetron"} and "lightning" not in motifs:
        motifs = ["lightning", *motifs[:2]]
    first = motifs[0] if motifs else ""
    if family == "ice" or first == "ice":
        scene = "frost"
    elif family in {"fire", "lava-golem"} or (first == "fire" and scores[first] >= 5):
        scene = "flame"
    elif family in AQUATIC or (first == "water" and scores[first] >= 5):
        scene = "abyss"
    elif family in UNDEAD or family in {"horror", "demon", "bone-dragon", "imp"}:
        scene = "crypt"
    elif family in {"robot", "metal-beetle", "cyborg", "service-robot"} and "sci fi" not in book:
        scene = "forge"
    elif first == "lightning" or family in {"air", "roc"}:
        scene = "storm"
    elif "deadlands" in book or family in {"mummy", "sphinx"}:
        scene = "desert"
    elif "sci fi" in book or family in {"alien", "soldier", "cave-alien", "amphibian-alien", "pilot", "drone"}:
        scene = "cosmos"
    elif "superpoderes" in book or family == "masked-hero":
        scene = "city"
    elif family in NATURAL or family in {"curupira", "saci"}:
        scene = "forest"
    else:
        scene = "citadel"
    return family, scene, motifs, basis


REVISED_PORTRAITS = ("curupira-revised", "fofao-revised", "spider-friendly")


# Artwork for specific fichas, keyed by source ID so names shared by other
# books (such as Anão and Anão espacial) retain their own visual identity.
CONTEXT_SHEETS = {
    "context-scifi": (3, (
        ("book-swade_scifi-15959", "space-dwarf-miner", "cosmos"),
        ("book-swade_scifi-16896", "psionic-knight-adept", "cosmos"),
        ("book-swade_scifi-16916", "psionic-knight-master", "cosmos"),
        ("book-swade_scifi-18208", "space-elf-force-sword", "cosmos"),
        ("book-swade_scifi-16834", "space-cowboy-powered-whip", "desert"),
        ("book-swade_scifi-17607", "psionic-slug", "cosmos"),
        ("book-swade_scifi-15929", "psionic-squid-parasite", "cosmos"),
        ("book-swade_scifi-9353", "gatling-war-robot", "cosmos"),
        ("book-swade_scifi-21247", "armored-space-marine", "cosmos"),
    )),
    "context-vapor": (2, (
        ("book-swade_csv_livro_do_criador-2872", "clockwork-centurion", "forge"),
        ("book-swade_csv_livro_do_criador-2703", "expedition-technomage", "forge"),
        ("book-swade_csv_livro_dos_mortais-8778", "clockwork-spy-raven", "forge"),
        ("book-swade_csv_livro_dos_mortais-8823", "clockwork-horse", "forge"),
    )),
    "context-variants": (3, (
        ("book-swade_csv_livro_dos_mortais-8733", "clockwork-gorilla", "forge"),
        ("book-swade_fantasia-17996", "stained-glass-golem", "citadel"),
        ("book-swade_fantasia-17944", "straw-golem", "forest"),
        ("book-swade_fantasia-17915", "four-armed-bone-golem", "crypt"),
        ("book-swade_scifi-16744", "space-bounty-hunter", "cosmos"),
        ("book-swade_scifi-16764", "elite-space-bounty-hunter", "cosmos"),
        ("book-swade_scifi-15893", "space-law-officer", "cosmos"),
        ("book-swade_scifi-20829", "armored-psionist", "cosmos"),
        ("book-swade_scifi-20269", "extraterrestrial-oracle", "cosmos"),
    )),
    "context-gear": (2, (
        ("book-swade_scifi-22650", "tazanian-lion-infantry", "cosmos"),
        ("book-swade_scifi-21616", "starship-crew-technician", "cosmos"),
        ("book-swade_scifi-18256", "skeletal-eliminator", "cosmos"),
        ("book-swade_scifi-18302", "liquid-metal-eliminator", "cosmos"),
    )),
    "context-factions": (2, (
        ("book-swade_scifi-22677", "tazanian-lion-officer", "cosmos"),
        ("book-swade_csv_livro_do_criador-3013", "clockwork-greek-hoplite", "forge"),
        ("book-swade_scifi-21958", "xok-xok-repair-technician", "cosmos"),
        ("book-swade_csv_livro_dos_mortais-8713", "friendly-clockwork-lab-assistant", "forge"),
    )),
    "context-horror-urban": (3, (
        ("book-swade_horror-13953", "modern-government-investigator", "city"),
        ("book-swade_horror-13975", "modern-police-lieutenant", "city"),
        ("book-swade_horror-13994", "modern-patrol-officer", "city"),
        ("book-swade_horror-14011", "private-security-guard", "city"),
        ("book-swade_horror-14035", "modern-swat-officer", "city"),
        (None, None, None),
        ("book-swade_horror-8354", "wind-up-jester-in-spring-box", "city"),
        ("book-swade_horror-8394", "wooden-hinged-jaw-dummy", "city"),
        ("book-swade_horror-7648", "disguised-amanojaku", "city"),
    )),
    "context-ray": (3, (
        ("book-swade_scifi-16174", "airborne-fractal-ray", "cosmos"),
        ("book-swade_scifi-16207", "airborne-thunder-ray", "storm"),
    )),
    "context-horror-objects": (3, (
        ("book-swade_horror-8754", "haunted-sedan", "city"),
        ("book-swade_horror-8806", "enchanted-screaming-skull", "crypt"),
        ("book-swade_horror-14146", "possessed-framed-portrait", "city"),
        ("book-swade_horror-14402", "animated-tiger-hide-rug", "crypt"),
        ("book-swade_horror-7874", "museum-haunted-armor", "city"),
        ("book-swade_horror-13807", "animated-animal-pelt", "crypt"),
        ("book-swade_horror-12871", "crawling-hand", "crypt"),
        ("book-swade_horror-10667", "possessed-field-scarecrow", "forest"),
        ("book-swade_horror-8977", "victorian-shadow-carriage", "crypt"),
    )),
    "context-horror-folklore": (3, (
        ("book-swade_horror-13497", "faceless-nopperabo", "city"),
        ("book-swade_horror-12475", "masked-kuchisake-onna", "city"),
        ("book-swade_horror-14204", "floating-head-rokurokubi", "crypt"),
        ("book-swade_horror-13658", "black-eyed-visitor", "city"),
        ("book-swade_horror-12429", "masked-shadow-judge", "crypt"),
        ("book-swade_horror-12188", "miniature-homunculus", "crypt"),
        ("book-swade_horror-13538", "sentient-soot-cloud", "city"),
        ("book-swade_horror-8628", "junkyard-guard-dog", "city"),
    )),
    "context-horror-and-adg": (3, (
        ("book-swade_horror-9234", "blue-demon-librarian", "crypt"),
        ("book-swade_horror-11799", "demonic-grimoire-cover", "crypt"),
        ("book-swade_horror-11691", "wooden-string-marionette", "crypt"),
        ("book-swade_horror-8453", "two-legged-folklore-head", "crypt"),
        ("book-swade_horror-13267", "corrupted-metal-guitarist", "city"),
        ("book-swade_adg-14145", "flightless-pack-bird", "forest"),
        ("book-swade_adg-14163", "armored-flightless-bird", "forest"),
        ("book-swade_adg_diario_do_kui-390", "puma-with-owl-wings", "forest"),
        ("book-swade_adg-14218", "house-cat-with-owl-wings", "forest"),
    )),
    "context-adg-extra": (2, (
        ("book-swade_adg_diario_do_kui-259", "tropical-flightless-pack-bird", "forest"),
        ("book-swade_adg_diario_do_kui-409", "tabby-with-owl-wings", "forest"),
        ("book-swade_adg-14184", "friendly-swamp-escorpiodilo", "forest"),
        ("book-swade_adg_diario_do_kui-307", "friendly-spotted-escorpiodilo", "forest"),
    )),
    "context-heart-priority": (3, (
        ("ch-1", "syn-agent-chest-crystal", "citadel"),
        ("book-swade_fantasia-16637", "high-elf-spearman-chainmail", "citadel"),
        ("book-swade_fantasia-16658", "high-elf-mage-power-stone", "citadel"),
        ("book-swade_fantasia-16702", "wood-elf-mage-enchanted-armor", "forest"),
        ("book-swade_fantasia-16620", "high-elf-archer-chainmail", "citadel"),
        ("book-swade_fantasia-16683", "wood-elf-archer-leather", "forest"),
        ("book-swade_horror-7619", "demonic-deepwater-kelp", "abyss"),
        ("book-swade_fantasia-19867", "feather-winged-pegasus", "forest"),
    )),
    "context-heart-crystal-agents": (3, (
        ("book-swade_crystal_heart-11035", "kino-island-syn-agent", "city"),
        ("book-swade_crystal_heart-11078", "huna-disguised-surveyor", "forest"),
        ("book-swade_crystal_heart-13921", "ivan-two-crystal-support", "citadel"),
        ("book-swade_crystal_heart-14072", "marc-syn-tracker", "forest"),
        ("book-swade_crystal_heart-14031", "kelly-syn-investigator", "citadel"),
        ("book-swade_crystal_heart-13887", "garridan-crystal-cataloguer", "citadel"),
        ("book-swade_crystal_heart-13986", "jordan-syn-bureaucrat", "city"),
        ("book-swade_crystal_heart-13851", "bach-preserved-crystal-heart", "citadel"),
        ("book-swade_crystal_heart-14121", "nui-investigating-crystal-archive", "citadel"),
    )),
    "context-heart-crystal-wildlife": (3, (
        ("book-swade_crystal_heart-11206", "giant-orangutan-crab", "abyss"),
        ("book-swade_crystal_heart-14850", "taktak-island-gecko", "city"),
        ("book-swade_crystal_heart-15162", "tree-hound-moth", "forest"),
        ("book-swade_crystal_heart-15352", "blonde-zapacha-rodent", "city"),
        ("book-swade_crystal_heart-14548", "three-badgers-in-wolf-disguise", "forest"),
        ("book-swade_crystal_heart-15407", "fungal-black-jaguar", "forest"),
        ("book-swade_crystal_heart-15016", "rhinoceros-rex", "forest"),
        ("book-swade_crystal_heart-16567", "dimensionally-split-elephant", "cosmos"),
        ("book-swade_crystal_heart-16605", "psychedelic-insect-swarm", "forest"),
    )),
    "context-heart-fantasy-extra": (3, (
        ("book-swade_fantasia-20838", "white-horned-unicorn", "forest"),
        ("book-swade_fantasia-20866", "dark-horned-unicorn", "forest"),
        (None, None, None),
        ("book-swade_fantasia-17248", "flaming-feathered-phoenix", "flame"),
        ("book-swade_fantasia-18103", "geometric-gelatinous-cube", "crypt"),
        ("book-swade_horror-10797", "skeleton-horse", "crypt"),
        ("book-swade_fantasia-16148", "young-dragon", "forest"),
        ("book-swade_fantasia-16184", "adult-dragon", "citadel"),
        ("book-swade_fantasia-16221", "great-dragon", "forest"),
    )),
    "context-heart-crystal-oddities": (3, (
        ("book-swade_crystal_heart-14896", "backpack-stealing-pelican", "forest"),
        ("book-swade_crystal_heart-14948", "water-lily-nosed-mole", "abyss"),
        ("book-swade_crystal_heart-15135", "long-legged-flightless-folta", "forest"),
        ("book-swade_crystal_heart-15213", "parcel-carrying-delivery-snake", "city"),
        ("book-swade_crystal_heart-15244", "inflated-river-snake", "abyss"),
        (None, None, None),
        ("book-swade_crystal_heart-10644", "giant-spiny-slugs", "forest"),
        ("book-swade_crystal_heart-16521", "fused-livestock-aberration", "forest"),
    )),
    "context-heart-exact-anatomy": (3, (
        ("book-swade_fantasia-15179", "featherless-bat-winged-cockatrice", "crypt"),
        ("book-swade_fantasia-19468", "human-headed-naga-warrior", "citadel"),
        ("book-swade_fantasia-19492", "human-headed-naga-mage", "citadel"),
        ("book-swade_crystal_heart-14752", "whale-leviathan-with-raft", "abyss"),
        ("book-swade_crystal_heart-14766", "arched-whale-leviathan", "abyss"),
        ("book-swade_crystal_heart-14783", "giant-tail-whale-leviathan", "abyss"),
        ("book-swade_crystal_heart-15076", "rolling-sisyphus-bear", "forest"),
        ("book-swade_fantasia-16098", "small-grounded-dragon-hatchling", "crypt"),
        ("book-swade_fantasia-14360", "rooted-hypnotic-shrub", "forest"),
    )),
}
# Some generated sheets have uneven row heights.
CONTEXT_ROW_EDGES = {
    "context-variants": (0, .295, .594, 1),
    "context-scifi": (0, .311, .648, 1),
    "context-horror-and-adg": (0, .312, .637, 1),
    "context-heart-crystal-agents": (0, .330, .657, 1),
    "context-heart-crystal-wildlife": (0, .302, .622, 1),
    "context-heart-fantasy-extra": (0, .307, .618, 1),
}
CONTEXT_SUBJECTS = {
    monster_id: (subject, scene)
    for _, entries in CONTEXT_SHEETS.values()
    for monster_id, subject, scene in entries
    if monster_id is not None
}


def revised_subject(monster, family):
    if monster["id"] == "fol-br-5":
        return "curupira-revised"
    if monster["id"] == "3":
        return "fofao-revised"
    name = fold(monster["name"])
    if family == "spider" or re.search(r"\b(?:aranh|t[ae]rr?antul|aracn|arachn)\w*", name):
        return "spider-friendly"
    return None


def render_revised(art, subject, seed):
    image = ImageOps.contain(art, (640, 640), Image.Resampling.LANCZOS)
    if subject != "spider-friendly":
        return image

    # Keep the mascot's anatomy unchanged across the different fichas.
    rng = random.Random(seed)
    if rng.choice((False, True)):
        image = ImageOps.mirror(image)
    hue, saturation, luminance = image.convert("HSV").split()
    shift = rng.randint(-25, 23)
    image = Image.merge("HSV", (hue.point([(i + shift) % 256 for i in range(256)]), saturation, luminance)).convert("RGB")
    return ImageEnhance.Brightness(image).enhance(rng.uniform(.97, 1.04))


def load_art(source):
    tiles = {}
    for sheet, families in LAYOUT.items():
        path = next((p for p in (source / f"{sheet}.png", source / f"{sheet}.webp") if p.exists()), None)
        if path is None:
            raise FileNotFoundError(f"Reference sheet missing: {sheet}")
        with Image.open(path) as art:
            art = art.convert("RGB")
            w, h = art.size
            for i, family in enumerate(families.split()):
                col, row = i % 4, i // 4
                box = (round((col + .026) * w / 4), round((row + .026) * h / 4),
                       round((col + .974) * w / 4), round((row + .974) * h / 4))
                tile = art.crop(box)
                tiles[family] = ImageOps.fit(tile, (SIZE, SIZE), Image.Resampling.LANCZOS)
    for subject in REVISED_PORTRAITS:
        with Image.open(source / f"{subject}.webp") as art:
            tiles[subject] = art.convert("RGB")
    for sheet, (size, entries) in CONTEXT_SHEETS.items():
        with Image.open(source / f"{sheet}.webp") as art:
            art = art.convert("RGB")
            w, h = art.size
            rows = CONTEXT_ROW_EDGES.get(sheet, tuple(i / size for i in range(size + 1)))
            for i, (_, subject, _) in enumerate(entries):
                if subject is None:
                    continue
                col, row = i % size, i // size
                tiles[subject] = art.crop((
                    round((col + .018) * w / size), round((rows[row] + .006) * h),
                    round((col + .982) * w / size), round((rows[row + 1] - .006) * h),
                ))
    return tiles


def render(monster, tile, secondary, scene, motifs, seed):
    size = SIZE
    rng = random.Random(seed)
    dark, accent = ATMOSPHERES[scene]
    shift = rng.randint(-16, 16)
    accent = tuple(max(24, min(255, channel + shift + rng.randint(-19, 19))) for channel in accent)
    background = Image.new("RGB", (size, size), dark)
    art = ImageDraw.Draw(background)
    focus_x, focus_y = rng.randint(109, 195), rng.randint(90, 143)
    for radius in range(size // 2, 0, -4):
        light = (size / 2 - radius) / size * .68
        fill = tuple(round(a + (b - a) * light) for a, b in zip(dark, accent))
        art.ellipse((focus_x - radius, focus_y - radius, focus_x + radius, focus_y + radius), fill=fill)
    art = ImageDraw.Draw(background, "RGBA")
    horizon = rng.randint(184, 235)
    for depth in range(3):
        y = horizon + depth * 21
        peaks = [(x, y - rng.randint(6, 36)) for x in range(-20, size + 45, 17)]
        art.polygon([*peaks, (size, size), (0, size)], fill=(*dark, 115 + 20 * depth))
    if scene == "forest":
        for side in [0, size]:
            for _ in range(8):
                base = side + rng.randint(-46, 46)
                x = base + rng.randint(-45, 45)
                art.line((base, size, x, -8), fill=(*dark, 195), width=rng.randint(4, 13))
                fork_y = rng.randint(22, 159)
                art.line((x, fork_y + 40, x + rng.randint(-56, 56), fork_y), fill=(*dark, 165), width=4)
    elif scene in {"citadel", "crypt", "forge", "city"}:
        for side in [0, size - 48]:
            for _ in range(6):
                x = side + rng.randint(-10, 51)
                y = rng.randint(64, 208)
                w = rng.randint(6, 19)
                art.rectangle((x, y, x + w, size), fill=(*dark, 177))
                art.line((x + 1, y + 4, x + 1, size), fill=(*accent, 48))
    elif scene == "abyss":
        for _ in range(34):
            x, y, r = rng.randint(0, size), rng.randint(0, size), rng.randint(1, 7)
            art.ellipse((x-r, y-r, x+r, y+r), outline=(*accent, 60))
    elif scene in {"cosmos", "storm"}:
        for _ in range(85):
            x, y = rng.randint(5, size-5), rng.randint(5, size-5)
            art.point((x, y), fill=(*accent, rng.randint(30, 180)))

    center_x = size // 2 + rng.randint(-9, 9)
    center_y = size // 2 - rng.randint(0, 12)
    halo = rng.randint(102, 122)
    art.ellipse((center_x-halo, center_y-halo, center_x+halo, center_y+halo), outline=(*accent, 104), width=2)
    art.ellipse((center_x-halo-6, center_y-halo-6, center_x+halo+6, center_y+halo+6), outline=(*accent, 46))
    for i in range(32):
        angle = math.tau * i / 32
        inner = halo + 7
        outer = inner + (6 if i % 4 == 0 else 3)
        art.line([(
            round(center_x + math.cos(angle)*rad), round(center_y + math.sin(angle)*rad)
        ) for rad in (inner, outer)], fill=(*accent, 138), width=1)

    # Subtle color grading keeps the species and costume recognizable.
    foreground = ImageEnhance.Color(tile).enhance(rng.uniform(.84, 1.13))
    foreground = ImageEnhance.Contrast(foreground).enhance(rng.uniform(.97, 1.14))
    hue, saturation, luminance = foreground.convert("HSV").split()
    adjustment = rng.randint(-12, 12)
    foreground = Image.merge("HSV", (hue.point([(value + adjustment) % 256 for value in range(256)]), saturation, luminance)).convert("RGB")
    if motifs:
        glaze = Image.new("RGB", foreground.size, accent)
        foreground = Image.blend(foreground, glaze, rng.uniform(.018, .056))
    if rng.random() < .46 and not secondary:
        foreground = ImageOps.mirror(foreground)
    zoom = rng.uniform(.91, .99) if not secondary else .91
    side = round(size * zoom)
    foreground = foreground.resize((side, side), Image.Resampling.LANCZOS)
    mask = Image.new("L", (side, side))
    d = ImageDraw.Draw(mask)
    border = round(side * .07)
    d.rounded_rectangle((border, border, side - border, side - border), radius=round(side*.28), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(round(side * .058)))
    background.paste(foreground, ((size-side)//2 + rng.randint(-5, 5), (size-side)//2-3), mask)

    if secondary is not None:
        # A small inset cites the secondary animal without inventing anatomy
        # when a hybrid has no dedicated base illustration.
        inset = secondary.resize((71, 71), Image.Resampling.LANCZOS)
        circle = Image.new("L", inset.size)
        ImageDraw.Draw(circle).ellipse((0, 0, 70, 70), fill=255)
        art.ellipse((211, 211, 288, 288), fill=(*dark, 242), outline=(*accent, 230), width=2)
        background.paste(inset, (214, 214), circle)

    art = ImageDraw.Draw(background, "RGBA")
    art.rounded_rectangle((5, 5, size-6, size-6), radius=13, outline=(*accent, 206), width=2)
    art.rounded_rectangle((10, 10, size-11, size-11), radius=10, outline=(*accent, 62))
    inset = 17
    for x, y in ((inset, inset), (size-inset, inset), (inset, size-inset), (size-inset, size-inset)):
        art.polygon(((x-4,y),(x,y-4),(x+4,y),(x,y+4)), fill=(*accent, 212))
    for i, motif in enumerate(motifs):
        x = 26 + i*15
        y = size-27
        tip = 3 + list(FACETS).index(motif) % 4
        art.polygon([(x, y-tip), (x+4, y), (x, y+tip), (x-4, y)], fill=(*accent, 215))
        art.line((x, y+tip+3, x+6, y+tip+3), fill=(*accent, 115))
    if monster.get("isWildCard"):
        x, y = size // 2, 18
        art.polygon(((x-13,y-5),(x+13,y-5),(x+7,y+6),(x,y+10),(x-7,y+6)), fill=(*dark, 237), outline=(*accent, 213))
        art.polygon(((x,y-3),(x+4,y+2),(x,y+6),(x-4,y+2)), fill=(*accent, 235))
    return background


def make_portraits(monsters, tiles, output):
    output.mkdir(parents=True, exist_ok=True)
    index = {}
    analysis = []
    for monster in monsters:
        mid = monster["id"]
        if mid in index:
            raise ValueError(f"Duplicate creature ID: {mid}")
        family, scene, motifs, basis = infer(monster)
        identity = fold(monster["name"])
        hybrid_keys = ("hibrido", "escorpiodilo", "rinobisao", "basabasa", "gatoruja")
        hybrid_default = {"escorpiodilo": "crocodile", "rinobisao": "stag", "basabasa": "wolf", "gatoruja": "cat"}
        secondary = None
        if any(key in identity for key in hybrid_keys):
            secondary = next((key for key, rule in IDENTITIES if key != family and key in NATURAL and rule.search(identity)), None)
            secondary = secondary or next((value for key, value in hybrid_default.items() if key in identity), None)
        seed_text = "\0".join(str(monster.get(key, "")) for key in (
            "id", "name", "sourcebook", "race", "archetype", "history", "abilities", "equipment", "weapons",
        ))
        seed = int.from_bytes(hashlib.sha256(seed_text.encode()).digest()[:8])
        subject = revised_subject(monster, family)
        context = CONTEXT_SUBJECTS.get(mid)
        if context:
            subject, scene = context
            image = render_revised(tiles[subject], subject, seed)
            basis = "compêndio"
        elif subject:
            image = render_revised(tiles[subject], subject, seed)
            basis = "revisão artística"
        else:
            secondary_art = tiles["spider-friendly"] if secondary == "spider" else tiles.get(secondary)
            image = render(monster, tiles[family], secondary_art, scene, motifs, seed)
        encoded = io.BytesIO()
        image.save(encoded, format="WEBP", quality=80, method=5)
        data = encoded.getvalue()
        slug = re.sub("[^a-z0-9]+", "-", identity).strip("-")[:42].rstrip("-") or "criatura"
        checksum = hashlib.sha256(data).hexdigest()[:12]
        filename = f"{slug}-{checksum}.webp"
        (output / filename).write_bytes(data)
        index[mid] = filename
        analysis.append({"id": mid, "nome": monster["name"], "grupo": subject or family, "cenário": scene,
                         "traços": motifs, "base": basis, "arquivo": filename})
    return index, analysis


def write_analysis(path, analysis):
    labels = {
        "forest": "mata", "desert": "deserto", "cosmos": "espaço", "crypt": "cripta",
        "forge": "forja", "abyss": "abismo aquático", "frost": "geada", "flame": "chamas",
        "citadel": "cidadela", "storm": "tempestade", "city": "cidade",
    }
    with path.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream, delimiter="\t", lineterminator="\n")
        writer.writerow(["ID", "Criatura", "Ilustração-base", "Ambiente", "Traços", "Base da interpretação", "Arquivo"])
        for entry in analysis:
            writer.writerow([
                entry["id"], entry["nome"], entry["grupo"], labels[entry["cenário"]],
                ", ".join(entry["traços"]), entry["base"], f'public/portraits/{entry["arquivo"]}',
            ])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("catalog", type=Path)
    parser.add_argument("sheets", type=Path)
    parser.add_argument("--analysis", type=Path, help="Optional TSV with the visual analysis of each entry")
    args = parser.parse_args()
    monsters = json.loads(args.catalog.read_text())
    index, analysis = make_portraits(monsters, load_art(args.sheets), ROOT / "public" / "portraits")
    (ROOT / "data" / "monsterPortraits.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n")
    if args.analysis:
        write_analysis(args.analysis, analysis)
    print(f"{len(index)} portraits, {len(set(index.values()))} unique files")
    print(Counter(entry["base"] for entry in analysis))
    print(Counter(entry["grupo"] for entry in analysis))


if __name__ == "__main__":
    main()
