import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(r"e:\agentic_video\series\chinese-indonesian-100")
SFX_DIR = Path(r"e:\agentic_video\assets\sfx")
SCRIPTS_PATH = ROOT / "scripts.json"
TEMPLATE_PATH = ROOT / "template.html"
EPISODES_DIR = ROOT / "episodes"
FFMPEG = r"e:\agentic_video\.venv\Scripts\ffmpeg.exe"
FFPROBE = r"e:\agentic_video\.venv\Scripts\ffprobe.exe"

LEAD_IN = 0.25
TAIL_OUT = 0.60

# Tailor-made 3-shot configurations for Episodes 01-22
EPISODE_PLANS = {
    1: {
        "badge": "INDONESIA · <span>BAKMI</span>",
        "shots": [
            {"kind": "noodle_lift", "stampKicker": "NOODLE ROOTS", "stampTitle": "WHEAT NOODLES",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "chef-band"}},
            {"kind": "map_diorama", "pinA": "FUJIAN, CHINA", "pinB": "INDONESIA",
             "stampKicker": "HOKKIEN WORD", "stampTitle": "BAKMI = MEAT NOODLES"},
            {"kind": "gerobak_cart", "cartSign": "MIE AYAM", "cartSub": "AYAM KECAP",
             "stampKicker": "INDONESIAN FAVORITE", "stampTitle": "SWEET SOY CHICKEN",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    2: {
        "badge": "YOGYAKARTA · <span>BAKMI JAWA</span>",
        "shots": [
            {"kind": "mortar_candlenut", "stampKicker": "KEY SPICE", "stampTitle": "KEMIRI · CANDLENUT",
             "char": {"shirt": "#C4623C", "shirtShade": "#8E4325", "apron": True, "hat": "kopiah"}},
            {"kind": "wok_simmer", "stampKicker": "JAVANESE WOK", "stampTitle": "SAVORY SPICE PASTE",
             "char": {"shirt": "#C4623C", "shirtShade": "#8E4325", "apron": True, "hat": "chef-band"}},
            {"kind": "pour_ladle", "stampKicker": "BAKMI GODHOG", "stampTitle": "CHICKEN BROTH",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    3: {
        "badge": "SEMARANG · <span>LUMPIA</span>",
        "shots": [
            {"kind": "lumpia_snap", "stampKicker": "CRISP ROLL", "stampTitle": "SEMARANG LUMPIA",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "chef-band"}},
            {"kind": "wok_simmer", "stampKicker": "LOCAL SIGNATURE", "stampTitle": "REBUNG · BAMBOO SHOOTS",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "straw"}},
            {"kind": "pour_ladle", "stampKicker": "SWEET & SAVORY", "stampTitle": "DIPPING SAUCE",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "chef-band"}},
        ],
    },
    4: {
        "badge": "YOGYAKARTA · <span>BAKPIA</span>",
        "shots": [
            {"kind": "pastry_split", "stampKicker": "CHINESE ROOTS", "stampTitle": "BAKPIA PASTRY",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "chef-band"}},
            {"kind": "map_diorama", "pinA": "TAMANSARI", "pinB": "PATHUK, 1940s",
             "stampKicker": "YOGYAKARTA, 1940s", "stampTitle": "BAKPIA PATHUK"},
            {"kind": "pastry_split", "stampKicker": "LOCAL CLASSIC", "stampTitle": "MUNG BEAN PASTE",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    5: {
        "badge": "YOGYAKARTA · <span>WEDANG RONDE</span>",
        "shots": [
            {"kind": "ronde_ginger", "stampKicker": "WINTER SOLSTICE", "stampTitle": "CHEWY RICE BALLS",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "straw"}},
            {"kind": "pour_ladle", "stampKicker": "WARM SYRUP", "stampTitle": "PEANUT & GINGER",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
            {"kind": "gerobak_cart", "cartSign": "WEDANG RONDE", "cartSub": "KUAH JAHE",
             "stampKicker": "NIGHT STREET CART", "stampTitle": "ANY NIGHT IN JOGJA",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    6: {
        "badge": "INDONESIA · <span>TAHU</span>",
        "shots": [
            {"kind": "showcase", "stampKicker": "CHINESE LOANWORD", "stampTitle": "TAHU = TOFU",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "straw"}},
            {"kind": "tofu_fry", "stampKicker": "ROADSIDE STALL", "stampTitle": "FRIED GOLDEN TOFU",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "chef-band"}},
            {"kind": "wok_simmer", "stampKicker": "EVERYDAY TABLE", "stampTitle": "SIMMERED IN JAVA",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "kopiah"}},
        ],
    },
    7: {
        "badge": "WEST JAVA · <span>TAUCO</span>",
        "shots": [
            {"kind": "mortar_candlenut", "stampKicker": "FERMENTED PASTE", "stampTitle": "SOYBEAN BITS",
             "char": {"shirt": "#9B5DE5", "shirtShade": "#6C3AB0", "apron": True, "hat": "chef-band"}},
            {"kind": "wok_simmer", "stampKicker": "SAVORY DEPTH", "stampTitle": "STIR INTO THE WOK",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "chef-band"}},
            {"kind": "pour_ladle", "stampKicker": "LOCAL STAPLE", "stampTitle": "SALTY UMAMI",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "kopiah"}},
        ],
    },
    8: {
        "badge": "INDONESIA · <span>KECAP MANIS</span>",
        "shots": [
            {"kind": "kecap_pour", "stampKicker": "SOY SAUCE EXCHANGE", "stampTitle": "KECAP MANIS",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "chef-band"}},
            {"kind": "map_diorama", "pinA": "CHINESE SOY", "pinB": "PALM SUGAR JAVA",
             "stampKicker": "SWEET IDENTITY", "stampTitle": "DARK THICK RIBBON"},
            {"kind": "yamin_bowl", "stampKicker": "GLOSSY NOODLES", "stampTitle": "MIE AYAM & YAMIN",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    9: {
        "badge": "INDONESIA · <span>BAKSO</span>",
        "shots": [
            {"kind": "bakso_pot", "stampKicker": "HOKKIEN ROOT", "stampTitle": "BAK = GROUND MEAT",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "chef-band"}},
            {"kind": "map_diorama", "pinA": "HOKKIEN", "pinB": "INDONESIA",
             "stampKicker": "ADAPTED MEATBALL", "stampTitle": "BEEF · CHICKEN · FISH"},
            {"kind": "gerobak_cart", "cartSign": "BAKSO SAPI", "cartSub": "KUAH PANAS",
             "stampKicker": "STREET BOWL", "stampTitle": "HOT BROTH LADLE",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "kopiah"}},
        ],
    },
    10: {
        "badge": "INDONESIA · <span>BAKPAO</span>",
        "shots": [
            {"kind": "showcase", "stampKicker": "STEAMED BUN", "stampTitle": "LIFT THE STEAMER",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "chef-band"}},
            {"kind": "bakpao_split", "stampKicker": "MEAT BUN ROOTS", "stampTitle": "SAVORY OR SWEET",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "chef-band"}},
            {"kind": "gerobak_cart", "cartSign": "BAKPAO", "cartSub": "COKELAT · DAGING",
             "stampKicker": "INDONESIAN TWIST", "stampTitle": "CHOCOLATE CENTER",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "kopiah"}},
        ],
    },
    11: {
        "badge": "INDONESIA · <span>CAP CAI</span>",
        "shots": [
            {"kind": "veggie_wok", "stampKicker": "HOKKIEN NAME", "stampTitle": "MIXED VEGETABLES",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "chef-band"}},
            {"kind": "pour_ladle", "stampKicker": "WOK FINISH", "stampTitle": "SAVORY SAUCE",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "straw"}},
            {"kind": "gerobak_cart", "cartSign": "CAP CAI KUAH", "cartSub": "WARM VEGGIES",
             "stampKicker": "KITCHEN TO KITCHEN", "stampTitle": "CHINESE-INDONESIAN STAPLE",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "chef-band"}},
        ],
    },
    12: {
        "badge": "INDONESIA · <span>KWETIAU</span>",
        "shots": [
            {"kind": "kwetiau_plate", "stampKicker": "WIDE RIBBONS", "stampTitle": "FLAT RICE NOODLES",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "chef-band"}},
            {"kind": "map_diorama", "pinA": "SOUTH CHINA", "pinB": "SOUTHEAST ASIA",
             "stampKicker": "BROTH OR FRIED", "stampTitle": "KWETIAU TRADITION"},
            {"kind": "wok_simmer", "stampKicker": "STREET WOK", "stampTitle": "KWETIAU GORENG",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "chef-band"}},
        ],
    },
    13: {
        "badge": "INDONESIA · <span>BIHUN</span>",
        "shots": [
            {"kind": "bihun_bowl", "stampKicker": "THIN STRANDS", "stampTitle": "CHINESE RICE NOODLES",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "straw"}},
            {"kind": "wok_simmer", "stampKicker": "STIR-FRY OR SOUP", "stampTitle": "VERSATILE NOODLE",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "chef-band"}},
            {"kind": "pour_ladle", "stampKicker": "MEDAN CLASSIC", "stampTitle": "BIHUN BEBEK BROTH",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "chef-band"}},
        ],
    },
    14: {
        "badge": "INDONESIA · <span>MIE YAMIN</span>",
        "shots": [
            {"kind": "kecap_pour", "stampKicker": "DARK & GLOSSY", "stampTitle": "TOSSED IN KECAP",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "chef-band"}},
            {"kind": "yamin_bowl", "stampKicker": "SWEET ADAPTATION", "stampTitle": "MIE YAMIN",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
            {"kind": "gerobak_cart", "cartSign": "MIE YAMIN", "cartSub": "KUAH TERPISAH",
             "stampKicker": "SEPARATE BROTH", "stampTitle": "NOODLES + SOUP",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    15: {
        "badge": "BANDUNG · <span>SIOMAY</span>",
        "shots": [
            {"kind": "showcase", "stampKicker": "SHAOMAI ROOTS", "stampTitle": "DUMPLING TRADITION",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "straw"}},
            {"kind": "tofu_fry", "stampKicker": "BANDUNG PLATE", "stampTitle": "FISH · TOFU · POTATO",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "chef-band"}},
            {"kind": "siomay_peanut", "stampKicker": "SIGNATURE FINISH", "stampTitle": "PEANUT SAUCE",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    16: {
        "badge": "IMLEK · <span>KUE KERANJANG</span>",
        "shots": [
            {"kind": "kue_ku_split", "stampKicker": "NIAN GAO ROOTS", "stampTitle": "KUE KERANJANG",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "straw"}},
            {"kind": "tofu_fry", "stampKicker": "CRISP EDGE", "stampTitle": "PAN-FRIED SLICES",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "chef-band"}},
            {"kind": "showcase", "stampKicker": "NEW YEAR GIFT", "stampTitle": "IMLEK TABLE",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "none"}},
        ],
    },
    17: {
        "badge": "INDONESIA · <span>CAKWE</span>",
        "shots": [
            {"kind": "cakwe_fry", "stampKicker": "YOUTIAO ROOTS", "stampTitle": "HOT OIL PUFF",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "chef-band"}},
            {"kind": "lumpia_snap", "stampKicker": "LIGHT & HOLLOW", "stampTitle": "TEAR & CRUNCH",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
            {"kind": "gerobak_cart", "cartSign": "BUBUR AYAM", "cartSub": "+ CAKWE CRISPS",
             "stampKicker": "MORNING PAIR", "stampTitle": "CRISP ON PORRIDGE",
             "char": {"shirt": "#2B7BB9", "shirtShade": "#1D598A", "apron": True, "hat": "kopiah"}},
        ],
    },
    18: {
        "badge": "INDONESIA · <span>KUE KU</span>",
        "shots": [
            {"kind": "mortar_candlenut", "stampKicker": "WOODEN MOLD", "stampTitle": "TORTOISE SHELL",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "straw"}},
            {"kind": "kue_ku_split", "stampKicker": "GLUTINOUS SKIN", "stampTitle": "RED PASTRY",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "chef-band"}},
            {"kind": "pastry_split", "stampKicker": "MARKET CLASSIC", "stampTitle": "SWEET MUNG BEAN",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    19: {
        "badge": "JAVA · <span>CAP GO MEH</span>",
        "shots": [
            {"kind": "map_diorama", "pinA": "DAY 15 LUNAR", "pinB": "PERANAKAN JAVA",
             "stampKicker": "CAP GO MEH", "stampTitle": "15TH DAY FEAST"},
            {"kind": "wok_simmer", "stampKicker": "COCONUT CURRY", "stampTitle": "OPOR AYAM & SIDES",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "kopiah"}},
            {"kind": "pour_ladle", "stampKicker": "JAVA MENU", "stampTitle": "LONTONG CAP GO MEH",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "chef-band"}},
        ],
    },
    20: {
        "badge": "INDONESIA · <span>ONDE-ONDE</span>",
        "shots": [
            {"kind": "wok_simmer", "stampKicker": "SESAME SEEDS", "stampTitle": "GOLDEN FRY",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "chef-band"}},
            {"kind": "onde_split", "stampKicker": "CHINESE SWEET", "stampTitle": "MUNG BEAN FILLING",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
            {"kind": "gerobak_cart", "cartSign": "ONDE-ONDE", "cartSub": "SESAME BALLS",
             "stampKicker": "THREE TEXTURES", "stampTitle": "CRISP · CHEWY · SOFT",
             "char": {"shirt": "#D97B29", "shirtShade": "#A35818", "apron": True, "hat": "kopiah"}},
        ],
    },
    21: {
        "badge": "JAKARTA · <span>GLODOK</span>",
        "shots": [
            {"kind": "map_diorama", "pinA": "JAKARTA ROAD", "pinB": "PETAK SEMBILAN",
             "stampKicker": "OLD CHINATOWN", "stampTitle": "GLODOK LANES"},
            {"kind": "chinatown_gate", "cartSign": "PETAK SEMBILAN", "cartSub": "GLODOK MARKET",
             "stampKicker": "SHOPS & STALLS", "stampTitle": "MORNING MARKET",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "straw"}},
            {"kind": "gerobak_cart", "cartSign": "PASAR GLODOK", "cartSub": "TEMPLE LANE",
             "stampKicker": "LIVING HISTORY", "stampTitle": "FAITH & TRADE",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
        ],
    },
    22: {
        "badge": "JAKARTA · <span>JIN DE YUAN</span>",
        "shots": [
            {"kind": "gerobak_cart", "cartSign": "PETAK SEMBILAN", "cartSub": "MARKET ALLEY",
             "stampKicker": "BEHIND THE STALLS", "stampTitle": "OLD JAKARTA",
             "char": {"shirt": "#2E8B78", "shirtShade": "#1F6355", "apron": True, "hat": "kopiah"}},
            {"kind": "map_diorama", "pinA": "17TH CENTURY", "pinB": "DHARMA BHAKTI",
             "stampKicker": "HISTORIC TEMPLE", "stampTitle": "JIN DE YUAN"},
            {"kind": "chinatown_gate", "cartSign": "JIN DE YUAN", "cartSub": "DHARMA BHAKTI",
             "stampKicker": "STILL ACTIVE", "stampTitle": "PLACE OF WORSHIP",
             "char": {"shirt": "#C94436", "shirtShade": "#982E23", "apron": True, "hat": "none"}},
        ],
    },
}

HIGHLIGHT_WORDS = {
    "bakmi", "hokkien", "meat", "noodles", "china", "indonesia", "chicken", "soy", "mie", "ayam",
    "candlenut", "yogyakarta", "java", "javanese", "broth", "seasoning",
    "semarang", "lumpia", "bamboo", "shoots", "spring", "roll",
    "bakpia", "pastry", "nineteen-forties", "tamansari", "pathuk", "mung", "bean",
    "winter", "festival", "ronde", "wedang", "ginger", "peanut",
    "tahu", "tofu", "chinese", "fried", "simmered",
    "tauco", "soybeans", "fermented", "savory", "paste",
    "kecap", "manis", "sweet", "ribbon", "yamin",
    "bakso", "beef", "meatball", "meatballs", "ladle",
    "bakpao", "chocolate", "steamed", "bun", "steamer",
    "cap", "cai", "vegetables", "cabbage", "carrots", "sauce",
    "kwetiau", "wide", "ribbons", "goreng",
    "bihun", "rice", "duck", "medan",
    "glossy", "separate", "soup",
    "siomay", "shaomai", "bandung", "dumpling", "fish", "potatoes",
    "keranjang", "nian", "gao", "imlek", "glutinous",
    "cakwe", "fritter", "youtiao", "bubur", "crisp",
    "tortoise", "shell", "mold", "red", "cake",
    "lontong", "go", "meh", "peranakan", "fifteenth", "coconut",
    "onde-onde", "sesame", "chewy",
    "glodok", "jakarta", "petak", "sembilan", "chinatown", "worship",
    "jin", "de", "yuan", "dharma", "bhakti", "temple", "seventeenth", "prayer",
}


def build_words(alignment):
    chars = alignment["characters"]
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    words = []
    cur = []
    w_start = None
    w_end = None
    for ch, st, en in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                words.append(("".join(cur), w_start + LEAD_IN, w_end + LEAD_IN))
                cur = []
                w_start = None
                w_end = None
        else:
            if w_start is None:
                w_start = st
            w_end = en
            cur.append(ch)
    if cur:
        words.append(("".join(cur), w_start + LEAD_IN, w_end + LEAD_IN))
    return words


def find_shot_splits(words, total_dur):
    # Collect sentence boundary indices (index of word ending in . or ?)
    sent_ends = [i for i, (w, _, _) in enumerate(words) if w.endswith((".", "?"))]
    # Aim for ~20-35% and ~62-75% of the script by sentence boundary
    n = len(words)
    t_approx1 = total_dur * 0.25
    t_approx2 = total_dur * 0.65

    best1 = None
    best2 = None
    for idx in sent_ends:
        if idx >= n - 2:
            continue
        t_split = words[idx][2] + 0.12
        if best1 is None or abs(t_split - t_approx1) < abs(best1 - t_approx1):
            best1 = t_split
    for idx in sent_ends:
        if idx >= n - 1:
            continue
        t_split = words[idx][2] + 0.12
        if best1 is not None and t_split <= best1 + 3.0:
            continue
        if best2 is None or abs(t_split - t_approx2) < abs(best2 - t_approx2):
            best2 = t_split

    if best1 is None or best1 < 3.0:
        best1 = round(total_dur * 0.28, 2)
    if best2 is None or best2 <= best1 + 4.0 or best2 > total_dur - 3.5:
        best2 = round(total_dur * 0.68, 2)

    return round(best1, 2), round(best2, 2)


def make_captions(words):
    captions = []
    i = 0
    while i < len(words):
        chunk = []
        char_len = 0
        while i < len(words) and len(chunk) < 3 and char_len < 16:
            w, st, en = words[i]
            chunk.append((w, st, en))
            char_len += len(w) + 1
            i += 1
            if w.endswith((".", "?", ",")):
                break
        st0 = round(chunk[0][1], 3)
        en0 = round(chunk[-1][2] + 0.08, 3)
        if captions and st0 < captions[-1][1]:
            captions[-1][1] = round(st0 - 0.01, 3)
        styled = []
        for w, _, _ in chunk:
            clean = re.sub(r"[^a-z0-9-]", "", w.lower())
            if clean in HIGHLIGHT_WORDS:
                styled.append(f"<em>{w}</em>")
            else:
                styled.append(w)
        captions.append([st0, en0, " ".join(styled)])
    return captions


def sfx_cues_for_shots(shots):
    cues = []
    # Intro shimmer
    cues.append(("pop_chime.mp3", 0.12, 0.9, 1.0))

    kind_map = {
        "noodle_lift": ("noodle_bowl.mp3", 0.45, 2.2),
        "bihun_bowl": ("noodle_bowl.mp3", 0.45, 2.2),
        "yamin_bowl": ("noodle_bowl.mp3", 0.45, 2.2),
        "mortar_candlenut": ("kitchen_prep.mp3", 0.4, 2.6),
        "lumpia_snap": ("lumpia_snap.mp3", 0.65, 1.6),
        "pastry_split": ("pastry_split.mp3", 0.55, 1.8),
        "onde_split": ("pastry_split.mp3", 0.55, 1.8),
        "kue_ku_split": ("bakery_tray.mp3", 0.5, 2.0),
        "bakpao_split": ("bakery_tray.mp3", 0.5, 2.0),
        "wok_simmer": ("wok_sizzle.mp3", 0.4, 2.8),
        "tofu_fry": ("wok_sizzle.mp3", 0.4, 2.8),
        "veggie_wok": ("kitchen_prep.mp3", 0.4, 2.6),
        "cakwe_fry": ("wok_sizzle.mp3", 0.4, 2.8),
        "bakso_pot": ("ladle_scoop.mp3", 0.45, 2.4),
        "pour_ladle": ("ladle_scoop.mp3", 0.45, 2.4),
        "kecap_pour": ("kecap_wok.mp3", 0.45, 2.5),
        "siomay_peanut": ("ladle_scoop.mp3", 0.45, 2.4),
        "ronde_ginger": ("ladle_scoop.mp3", 0.45, 2.4),
        "map_diorama": ("ocean_ship.mp3", 0.35, 3.0),
        "gerobak_cart": ("gerobak_street.mp3", 0.35, 2.8),
        "chinatown_gate": ("gerobak_street.mp3", 0.35, 2.8),
        "kwetiau_plate": ("sparkle_happy.mp3", 0.4, 2.0),
        "showcase": ("bakery_tray.mp3", 0.4, 2.2),
    }

    for idx, sh in enumerate(shots):
        t0 = sh["start"]
        t1 = sh["end"]
        dur_s = t1 - t0
        if idx > 0:
            cues.append(("whoosh_pop.mp3", max(0.05, t0 - 0.12), 0.8, 0.95))
            cues.append(("pop_chime.mp3", t0 + 0.18, 0.9, 0.9))
        sfx_file, offset, max_d = kind_map.get(sh["kind"], ("sparkle_happy.mp3", 0.4, 2.0))
        clip_d = min(max_d, max(1.0, dur_s - offset - 0.15))
        cues.append((sfx_file, t0 + offset, clip_d, 1.0))

    total_dur = shots[-1]["end"]
    cues.append(("finale_ding.mp3", max(0.5, total_dur - 1.25), 1.25, 1.0))
    return cues


def mix_audio(ep_dir, cues, total_dur):
    vo_raw = ep_dir / "vo_raw.mp3"
    sfx_bus = ep_dir / "sfx-bus.mp3"
    final_mix = ep_dir / "final-mix.mp3"

    # Build sfx-bus.mp3 with each clip normalized cleanly to -11 LUFS / -4 TP (-5..-10 dB target zone)
    cmd = [FFMPEG, "-y"]
    unique_files = []
    for f, _, _, _ in cues:
        if f not in unique_files:
            unique_files.append(f)
    # Use a silent base + one input per cue for independent trim/adelay
    cmd += ["-f", "lavfi", "-t", f"{total_dur:.2f}", "-i", "anullsrc=r=44100:cl=stereo"]
    for f, _, _, _ in cues:
        cmd += ["-i", str(SFX_DIR / f)]

    filters = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo[base]"]
    mix_labels = ["[base]"]
    for i, (f, at_t, clip_d, gain) in enumerate(cues, start=1):
        delay_ms = int(round(at_t * 1000))
        fade_out_t = max(0.1, clip_d - 0.25)
        filters.append(
            f"[{i}:a]atrim=0:{clip_d:.2f},asetpts=PTS-STARTPTS,"
            f"aformat=sample_rates=44100:channel_layouts=stereo,"
            f"loudnorm=I=-11:TP=-4.0:LRA=7,"
            f"afade=t=in:st=0:d=0.05,afade=t=out:st={fade_out_t:.2f}:d=0.22,"
            f"volume={gain:.2f},adelay={delay_ms}|{delay_ms}[s{i}]"
        )
        mix_labels.append(f"[s{i}]")

    filters.append(
        "".join(mix_labels)
        + f"amix=inputs={len(mix_labels)}:duration=first:normalize=0,"
        + "alimiter=limit=0.56:level=disabled[sfxout]"
    )

    subprocess.run(
        cmd + ["-filter_complex", ";".join(filters), "-map", "[sfxout]", "-b:a", "192k", str(sfx_bus)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    # Mix padded VO (+0.25s lead-in on total_dur bed) + SFX bus with light sidechain ducking
    lead_ms = int(round(LEAD_IN * 1000))
    fc_mix = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo[bed];"
        f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={lead_ms}|{lead_ms}[voshift];"
        f"[bed][voshift]amix=inputs=2:duration=first:normalize=0,asplit=2[vo_main][vo_sc];"
        f"[2:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        f"[sfx][vo_sc]sidechaincompress=threshold=0.05:ratio=1.6:attack=20:release=180:makeup=1[sfx_ducked];"
        f"[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:level=disabled[out]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-f", "lavfi", "-t", f"{total_dur:.2f}", "-i", "anullsrc=r=44100:cl=stereo",
            "-i", str(vo_raw),
            "-i", str(sfx_bus),
            "-filter_complex", fc_mix,
            "-map", "[out]", "-b:a", "192k", str(final_mix),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )


def main():
    scripts = {s["id"]: s for s in json.loads(SCRIPTS_PATH.read_text(encoding="utf-8"))}
    template = TEMPLATE_PATH.read_text(encoding="utf-8")

    built = []
    for ep_id in range(1, 23):
        ep_dir = EPISODES_DIR / f"ep{ep_id:02d}"
        align_path = ep_dir / "alignment.json"
        meta_path = ep_dir / "vo_meta.json"
        if not align_path.exists() or not meta_path.exists():
            continue

        alignment = json.loads(align_path.read_text(encoding="utf-8"))
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        sc = scripts[ep_id]
        plan = EPISODE_PLANS[ep_id]

        raw_dur = float(meta["raw_dur"])
        total_dur = round(LEAD_IN + raw_dur + TAIL_OUT, 2)
        words = build_words(alignment)
        t1, t2 = find_shot_splits(words, LEAD_IN + raw_dur)
        captions = make_captions(words)

        shots = []
        bounds = [(0.0, t1), (t1, t2), (t2, total_dur)]
        for i, sh_cfg in enumerate(plan["shots"]):
            entry = dict(sh_cfg)
            entry["start"] = bounds[i][0]
            entry["end"] = bounds[i][1]
            entry["badge"] = plan["badge"]
            entry["stampAt"] = round(bounds[i][0] + 0.25, 2)
            shots.append(entry)

        ep_data = {
            "id": ep_id,
            "slug": sc["slug"],
            "title": sc["title"],
            "duration": total_dur,
            "shots": shots,
            "captions": captions,
        }

        html = template.replace("<title>Episode</title>", f"<title>EP{ep_id:02d}: {sc['title']}</title>")
        html = html.replace("/* __EPISODE_DATA__ */", f"const EPISODE_DATA = {json.dumps(ep_data, ensure_ascii=False)};")
        (ep_dir / "index.html").write_text(html, encoding="utf-8")

        cues = sfx_cues_for_shots(shots)
        mix_audio(ep_dir, cues, total_dur)
        built.append({"id": ep_id, "slug": sc["slug"], "duration": total_dur, "splits": [t1, t2]})
        print(f"Built ep{ep_id:02d}_{sc['slug']} | dur={total_dur:.2f}s | splits=({t1:.2f}, {t2:.2f})")

    (ROOT / "episodes_manifest.json").write_text(json.dumps(built, indent=2), encoding="utf-8")
    print(f"DONE: {len(built)} episodes built.")


if __name__ == "__main__":
    main()
