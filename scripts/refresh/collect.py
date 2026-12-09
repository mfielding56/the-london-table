"""Monthly Google Maps collection through SerpAPI.

Core searches (the Dec 2026 "lean best-of sweep") run every month; spare free-plan
searches go to a rotating pool of extra neighbourhoods and cuisines, so new areas and
openings get picked up over time. Raw responses go to a scratch folder (not committed).

collect(raw_dir, month) -> {"ran": [query slugs], "credits": n, "errors": [...]}
"""
import json, os, re, time, urllib.parse, urllib.request
from pathlib import Path

CENTRE = (51.5074, -0.1278)
MAX_CREDITS = 240      # free plan is 250/month; failed searches are charged too
RESERVE = 5

BOROUGHS = {
    "City of London": (51.5155, -0.0922), "Westminster": (51.5115, -0.1350),
    "Camden": (51.5390, -0.1426), "Islington": (51.5362, -0.1033),
    "Hackney": (51.5450, -0.0553), "Tower Hamlets": (51.5150, -0.0330),
    "Southwark": (51.4950, -0.0850), "Lambeth": (51.4700, -0.1200),
    "Wandsworth": (51.4567, -0.1910), "Hammersmith and Fulham": (51.4927, -0.2240),
    "Kensington and Chelsea": (51.5000, -0.1930), "Lewisham": (51.4610, -0.0100),
    "Greenwich": (51.4826, 0.0077), "Newham": (51.5413, -0.0030),
    "Haringey": (51.5880, -0.1100), "Brent": (51.5524, -0.2967),
    "Ealing": (51.5130, -0.3050), "Hounslow": (51.4680, -0.3610),
    "Richmond upon Thames": (51.4613, -0.3037), "Kingston upon Thames": (51.4123, -0.3007),
    "Merton": (51.4214, -0.2064), "Sutton": (51.3618, -0.1945),
    "Croydon": (51.3762, -0.0982), "Bromley": (51.4060, 0.0140),
    "Bexley": (51.4570, 0.1430), "Havering": (51.5750, 0.1830),
    "Barking and Dagenham": (51.5396, 0.0810), "Redbridge": (51.5590, 0.0740),
    "Waltham Forest": (51.5830, -0.0200), "Enfield": (51.6520, -0.0810),
    "Barnet": (51.6010, -0.1930), "Harrow": (51.5800, -0.3420),
    "Hillingdon": (51.5460, -0.4790),
}
NEIGHBOURHOODS = {
    "Soho": (51.5136, -0.1365, 16), "Mayfair": (51.5099, -0.1477, 16),
    "Covent Garden": (51.5117, -0.1240, 16), "Marylebone": (51.5195, -0.1520, 16),
    "Fitzrovia": (51.5190, -0.1370, 16), "Shoreditch": (51.5265, -0.0780, 16),
    "Spitalfields": (51.5196, -0.0750, 16), "Borough": (51.5045, -0.0910, 16),
    "Brick Lane": (51.5215, -0.0717, 16), "Clerkenwell": (51.5235, -0.1050, 16),
    "King's Cross": (51.5345, -0.1240, 15), "Islington Upper Street": (51.5390, -0.1030, 15),
    "Dalston": (51.5465, -0.0750, 15), "Brixton": (51.4620, -0.1150, 15),
    "Peckham": (51.4700, -0.0690, 15), "Clapham": (51.4620, -0.1380, 15),
    "Chelsea": (51.4875, -0.1687, 15), "South Kensington": (51.4940, -0.1740, 15),
    "Notting Hill": (51.5140, -0.2050, 15), "Camden Town": (51.5390, -0.1430, 15),
    "Bermondsey": (51.4980, -0.0800, 15), "Battersea": (51.4810, -0.1440, 15),
    "Bloomsbury": (51.5220, -0.1260, 15), "Holborn": (51.5175, -0.1180, 15),
    "Bethnal Green Road": (51.5270, -0.0550, 15), "Stoke Newington": (51.5620, -0.0750, 15),
    "Kentish Town": (51.5500, -0.1410, 15), "Hampstead": (51.5560, -0.1780, 15),
    "Primrose Hill": (51.5420, -0.1600, 15), "Fulham": (51.4800, -0.1980, 15),
    "Chiswick": (51.4920, -0.2580, 15), "Deptford": (51.4780, -0.0260, 15),
    "Canary Wharf": (51.5054, -0.0235, 15), "South Bank": (51.5060, -0.1100, 15),
    "Victoria and Pimlico": (51.4920, -0.1400, 15), "Knightsbridge": (51.5010, -0.1610, 15),
    "Kensington High Street": (51.5010, -0.1920, 15), "Bayswater": (51.5120, -0.1880, 15),
    "Tooting": (51.4280, -0.1680, 15), "Balham": (51.4430, -0.1520, 15),
    "Dulwich and Herne Hill": (51.4530, -0.0950, 15), "Crouch End": (51.5790, -0.1230, 15),
}
CUISINES = ["italian", "indian", "japanese food", "sushi", "chinese", "dim sum", "thai",
            "korean", "turkish", "lebanese", "mexican", "french", "spanish tapas",
            "greek", "vietnamese", "steak", "seafood", "vegan", "pizza", "burger",
            "brunch", "sunday roast", "fine dining", "michelin star", "rooftop"]
# Extra searches that take turns with the spare free-plan credits
ROTATION_AREAS = {
    "Greenwich Town Centre": (51.4810, -0.0090), "Stratford": (51.5413, -0.0030),
    "Walthamstow Village": (51.5830, -0.0130), "Wimbledon Village": (51.4250, -0.2180),
    "Richmond": (51.4613, -0.3037), "Hackney Wick": (51.5435, -0.0250),
    "Wapping": (51.5040, -0.0560), "Highbury": (51.5520, -0.0980),
    "Muswell Hill": (51.5900, -0.1430), "Ealing Broadway": (51.5150, -0.3020),
    "Kingston": (51.4123, -0.3007), "Putney": (51.4610, -0.2160),
    "Hammersmith": (51.4927, -0.2240), "Shepherd's Bush": (51.5040, -0.2190),
    "Kilburn": (51.5470, -0.1960), "West Hampstead": (51.5470, -0.1910),
    "Elephant and Castle": (51.4950, -0.1000), "Vauxhall and Nine Elms": (51.4830, -0.1270),
    "Brockley": (51.4640, -0.0370), "Forest Hill": (51.4390, -0.0530),
    "Leytonstone": (51.5680, 0.0080), "Hackney Central": (51.5465, -0.0550),
    "Earl's Court": (51.4920, -0.1930), "Maida Vale": (51.5280, -0.1880),
}
ROTATION_CUISINES = ["ethiopian", "georgian", "peruvian", "caribbean", "persian", "malaysian",
                     "sri lankan", "west african", "filipino", "ramen", "dumplings", "korean bbq",
                     "tacos", "falafel", "afternoon tea", "bbq", "oysters", "fresh pasta",
                     "portuguese", "brazilian", "nepalese", "pakistani", "israeli", "taiwanese"]


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def core_plan():
    """(slug, query, lat, lng, zoom, pages)"""
    for name, (lat, lng) in BOROUGHS.items():
        yield f"borough-{slugify(name)}", f"best restaurants in {name}", lat, lng, 14, 1
    for name, (lat, lng, z) in NEIGHBOURHOODS.items():
        yield f"hood-{slugify(name)}", f"best restaurants {name}", lat, lng, z, 2
    for c in CUISINES:
        yield f"cuisine-{slugify(c)}", f"best {c} restaurant london", *CENTRE, 12, 2


def rotation_plan(month):
    pool = [(f"rot-hood-{slugify(n)}", f"best restaurants {n}", la, lo, 15, 2)
            for n, (la, lo) in ROTATION_AREAS.items()]
    pool += [(f"rot-cuisine-{slugify(c)}", f"best {c} restaurant london", *CENTRE, 12, 2)
             for c in ROTATION_CUISINES]
    y, m = map(int, month.split("-"))
    start = ((y * 12 + m) * 17) % len(pool)   # a different slice each month
    return pool[start:] + pool[:start]


def credits_left(key):
    try:
        with urllib.request.urlopen("https://serpapi.com/account.json?" +
                                    urllib.parse.urlencode({"api_key": key}), timeout=30) as r:
            return int(json.load(r).get("total_searches_left") or 0)
    except Exception as e:
        print("Could not read SerpAPI balance:", e)
        return 0


def collect(raw_dir, month, key=None):
    key = key or os.environ.get("SERPAPI_KEY") or os.environ.get("SERPAPI_API_KEY")
    if not key:
        raise SystemExit("SERPAPI_KEY is not set")
    raw_dir = Path(raw_dir)
    raw_dir.mkdir(parents=True, exist_ok=True)
    left = credits_left(key)
    budget = min(MAX_CREDITS, left - RESERVE)
    print(f"SerpAPI searches left: {left}; budget this run: {budget}")
    spent, ran, errors = 0, [], []

    def run(job, core):
        nonlocal spent
        slug, q, lat, lng, z, pages = job
        got_any = False
        for page in range(pages):
            fn = raw_dir / f"{slug}-p{page + 1}.json"
            if fn.exists():   # resume after a crash in the same month
                data = json.loads(fn.read_text(encoding="utf-8"))["response"]
            else:
                if spent >= budget:
                    return got_any
                params = {"engine": "google_maps", "type": "search", "q": q,
                          "ll": f"@{lat},{lng},{z}z", "hl": "en", "gl": "uk",
                          "start": page * 20, "api_key": key}
                try:
                    with urllib.request.urlopen("https://serpapi.com/search.json?" +
                                                urllib.parse.urlencode(params), timeout=90) as r:
                        data = json.load(r)
                except Exception as e:
                    spent += 1
                    errors.append(f"{slug} p{page + 1}: {e}")
                    break
                spent += 1
                if data.get("error"):
                    if page == 0:
                        errors.append(f"{slug}: {data['error']}")
                    break   # page 2+ errors just mean Google has no more results
                safe = {k: v for k, v in params.items() if k != "api_key"}
                fn.write_text(json.dumps({"params": safe, "query": slug, "response": data},
                                         ensure_ascii=False), encoding="utf-8")
                time.sleep(0.3)
            got_any = True
            if len(data.get("local_results") or []) < 20:
                break
        return got_any

    for job in core_plan():
        if spent >= budget:
            break
        if run(job, True):
            ran.append(job[0])
    for job in rotation_plan(month):
        if budget - spent < job[5]:
            break
        if run(job, False):
            ran.append(job[0])
    print(f"Ran {len(ran)} searches using {spent} credits; {len(errors)} errors")
    return {"ran": ran, "credits": spent, "errors": errors}
