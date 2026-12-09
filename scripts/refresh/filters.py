"""Shared filters for the monthly refresh: chains, food types and closed places.

Ported unchanged from the Dec 2026 research build (Work/research/london-restaurants-2026-12).
Rule from the site owner: no fast-food, coffee or casual-dining chains; acclaimed multi-site
restaurant groups (Dishoom, Hawksmoor, Flat Iron, Barrafina, Ottolenghi, The Ivy, Bone
Daddies...) are fine and stay in.
"""
import json
import re

CHAIN_PHRASES = [
    "mcdonalds", "kfc", "nandos", "burger king", "subway", "greggs", "pret a manger", "pret",
    "itsu", "leon", "wagamama", "pizza express", "pizzaexpress", "pizza hut", "dominos",
    "papa johns", "five guys", "byron", "gbk", "gourmet burger kitchen", "honest burgers",
    "shake shack", "wendys", "taco bell", "popeyes", "wingstop", "chipotle", "tortilla",
    "barburrito", "zizzi", "ask italian", "prezzo", "bella italia", "carluccios",
    "frankie and bennys", "cote brasserie", "cote", "cafe rouge", "bills", "browns brasserie",
    "giraffe", "chiquito", "harvester", "toby carvery", "beefeater", "brewers fayre",
    "miller and carter", "tgi fridays", "hard rock cafe", "planet hollywood", "rainforest cafe",
    "yo sushi", "wasabi", "tossed", "abokado", "chopstix", "ping pong", "busaba",
    "franco manca", "pizza pilgrims", "rosas thai", "banana tree", "giggling squid",
    "starbucks", "costa coffee", "caffe nero", "black sheep coffee", "gails", "le pain quotidien",
    "krispy kreme", "tim hortons", "pizza union", "crosstown", "benugo", "joe and the juice",
    "chicken cottage", "dixy chicken", "morleys", "sams chicken", "perfect fried chicken",
    "german doner kebab", "gdk", "bodeans", "las iguanas", "turtle bay", "cosy club",
    "all bar one", "slug and lettuce", "wetherspoon", "jd wetherspoon", "wahaca",
    "the real greek", "bill s", "tortilla", "pizza hut delivery", "sushi garden", "cafe nero",
    "mowgli", "dirty martini", "the breakfast club", "boxpark", "burger and lobster",
    "dum dum donutterie", "kokoro", "taco bell", "chick fil a", "popeyes louisiana kitchen",
    "rosa s thai", "comptoir libanais", "chaiiwala", "pasta evangelists", "rudys pizza",
    "rudys", "black bear burger", "c te brasserie", "zaap thai", "wingers", "chicken shop",
]
GROUPS = ["dishoom", "hawksmoor", "flat iron", "blacklock", "patty and bun", "bleecker",
          "mildreds", "kricket", "hoppers", "padella", "bao", "gymkhana", "barrafina",
          "bancone", "temper", "kiln", "smoking goat", "dishoom", "the ivy", "caravan",
          "polpo", "bob bob ricard", "sticks n sushi", "nobu", "hakkasan", "roka", "zuma"]

FOOD = re.compile(r"restaurant|cafe|café|bistro|brasserie|pizz|sushi|steak|grill|diner|"
                  r"eatery|food|kitchen|bar & grill|gastropub|pub|tapas|ramen|noodle|"
                  r"bakery|brunch|breakfast|dim sum|bbq|barbecue|seafood|vegan|kebab|"
                  r"burger|curry|tea house|deli|wine bar|oyster", re.I)


def norm(name):
    n = name.lower().replace("&", "and").replace("’", "").replace("'", "")
    n = re.sub(r"[^a-z0-9 ]+", " ", n)
    return re.sub(r"\s+", " ", n).strip()


# Casual chains caught by shared website domain rather than name
CHAIN_DOMAINS = {"cote.co.uk", "gauchorestaurants.com", "sancarlo.co.uk", "tonkotsu.co.uk",
                 "phocafe.co.uk", "megans.co.uk", "grilandia.com", "thesushico.com",
                 "gourmetsushilondon.co.uk", "hareandtortoise.co.uk", "yoriuk.com",
                 "daisygreenfood.com", "gazettebrasserie.co.uk"}

EXACT_ONLY = {"paul", "bird", "kokoro"}  # too generic for prefix matching


def chain_match(name):
    n = norm(name)
    if n in EXACT_ONLY:
        return n
    for p in CHAIN_PHRASES:
        p = norm(p)
        if n == p or n.startswith(p + " "):
            return p
    return None


PLATFORMS = ("instagram.", "facebook.", "linktr.ee", "google.", "wixsite.", "square.site",
             "ubereats.", "deliveroo.", "resy.", "opentable.", "sevenrooms.", "business.site",
             "squarespace.", "toasttab.", "just-eat.", "tiktok.", "bit.ly", "flipdish.")


def domain(url):
    if not url:
        return ""
    host = re.sub(r"^https?://", "", url.lower()).split("/")[0].removeprefix("www.")
    return "" if any(p in host for p in PLATFORMS) else host


def group_match(name):
    n = norm(name)
    for g in GROUPS:
        if n == g or n.startswith(g + " "):
            return g
    return None



def keep_reason(r):
    """Return None if the listing should be kept, else a short reason for dropping it."""
    title = r.get("title", "")
    types = r.get("types") or ([r["type"]] if r.get("type") else [])
    if is_closed(r):
        return "closed"
    if not any(FOOD.search(t) for t in types) and not FOOD.search(title):
        return "not food"
    web = domain(r.get("website"))
    if chain_match(title) or web in CHAIN_DOMAINS:
        return "chain"
    return None


def is_closed(r):
    text = json.dumps({k: r.get(k) for k in ("open_state", "hours", "extensions", "type")}).lower()
    return "permanently closed" in text or "closed permanently" in text
