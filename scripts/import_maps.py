"""Turn the Google Maps research data into src/data/maps.json for the site build.

Input:  src/data/places.json, the state file kept up to date by scripts/refresh/run.py.
Output: src/data/maps.json = {"neighbourhoods": {...}, "cuisines": {...}, "restaurants": [...]}

- Area: the nearest named neighbourhood within its radius; otherwise the London borough
  from postcodes.io (falling back to the nearest borough centre).
- Cuisine: from the Google type, then the other Google types, then the cuisine search the
  place was found by; otherwise "Modern & international".
- Descriptions are factual sentences built from the data. No Google review text is used.
- Restaurants already written by hand in src/directory.mjs are skipped.

Usage: python scripts/import_maps.py   (run.py calls it after each monthly merge)
"""
import json, math, re, subprocess, sys, unicodedata, urllib.request
from collections import Counter, defaultdict
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
OUT = REPO / "src" / "data" / "maps.json"

# key: (name, lat, lng, radius_km). Keys that already exist in the template are kept.
HOODS = {
    "soho": ("Soho", 51.5136, -0.1365, 0.55), "mayfair": ("Mayfair", 51.5099, -0.1477, 0.6),
    "covent-garden": ("Covent Garden", 51.5117, -0.1240, 0.5), "marylebone": ("Marylebone", 51.5195, -0.1520, 0.6),
    "fitzrovia": ("Fitzrovia", 51.5190, -0.1370, 0.45), "shoreditch": ("Shoreditch", 51.5265, -0.0780, 0.55),
    "spitalfields": ("Spitalfields", 51.5196, -0.0750, 0.35), "borough": ("Borough", 51.5045, -0.0910, 0.6),
    "brick-lane": ("Brick Lane", 51.5215, -0.0717, 0.3), "farringdon": ("Farringdon", 51.5215, -0.1050, 0.6),
    "euston": ("Euston", 51.5282, -0.1337, 0.45), "kings-cross": ("King's Cross", 51.5345, -0.1240, 0.7),
    "angel": ("Angel & Upper Street", 51.5390, -0.1030, 0.8), "dalston": ("Dalston", 51.5465, -0.0750, 0.7),
    "brixton": ("Brixton", 51.4620, -0.1150, 0.9), "peckham": ("Peckham", 51.4700, -0.0690, 0.9),
    "clapham": ("Clapham", 51.4620, -0.1380, 0.9), "chelsea": ("Chelsea", 51.4875, -0.1687, 0.8),
    "south-kensington": ("South Kensington", 51.4940, -0.1740, 0.6), "notting-hill": ("Notting Hill", 51.5140, -0.2050, 0.8),
    "camden-town": ("Camden Town", 51.5390, -0.1430, 0.7), "bermondsey": ("Bermondsey", 51.4980, -0.0800, 0.7),
    "battersea": ("Battersea", 51.4810, -0.1440, 0.9), "bloomsbury": ("Bloomsbury", 51.5220, -0.1260, 0.45),
    "holborn": ("Holborn", 51.5175, -0.1180, 0.45), "bethnal-green": ("Bethnal Green", 51.5270, -0.0550, 0.8),
    "stoke-newington": ("Stoke Newington", 51.5620, -0.0750, 0.8), "kentish-town": ("Kentish Town", 51.5500, -0.1410, 0.7),
    "hampstead": ("Hampstead", 51.5560, -0.1780, 0.9), "primrose-hill": ("Primrose Hill", 51.5420, -0.1600, 0.5),
    "fulham": ("Fulham", 51.4800, -0.1980, 1.0), "chiswick": ("Chiswick", 51.4920, -0.2580, 1.0),
    "deptford": ("Deptford", 51.4780, -0.0260, 0.8), "canary-wharf": ("Canary Wharf", 51.5054, -0.0235, 0.9),
    "south-bank": ("South Bank", 51.5060, -0.1100, 0.6), "victoria-pimlico": ("Victoria & Pimlico", 51.4920, -0.1400, 0.8),
    "knightsbridge": ("Knightsbridge", 51.5010, -0.1610, 0.5), "kensington": ("Kensington High Street", 51.5010, -0.1920, 0.6),
    "bayswater": ("Bayswater", 51.5120, -0.1880, 0.7), "tooting": ("Tooting", 51.4280, -0.1680, 0.9),
    "balham": ("Balham", 51.4430, -0.1520, 0.8), "dulwich": ("Dulwich & Herne Hill", 51.4530, -0.0950, 1.0),
    "crouch-end": ("Crouch End", 51.5790, -0.1230, 0.8),
}
BOROUGHS = {
    "City of London": (51.5155, -0.0922), "Westminster": (51.5115, -0.1350), "Camden": (51.5390, -0.1426),
    "Islington": (51.5362, -0.1033), "Hackney": (51.5450, -0.0553), "Tower Hamlets": (51.5150, -0.0330),
    "Southwark": (51.4950, -0.0850), "Lambeth": (51.4700, -0.1200), "Wandsworth": (51.4567, -0.1910),
    "Hammersmith and Fulham": (51.4927, -0.2240), "Kensington and Chelsea": (51.5000, -0.1930),
    "Lewisham": (51.4610, -0.0100), "Greenwich": (51.4826, 0.0077), "Newham": (51.5413, -0.0030),
    "Haringey": (51.5880, -0.1100), "Brent": (51.5524, -0.2967), "Ealing": (51.5130, -0.3050),
    "Hounslow": (51.4680, -0.3610), "Richmond upon Thames": (51.4613, -0.3037),
    "Kingston upon Thames": (51.4123, -0.3007), "Merton": (51.4214, -0.2064), "Sutton": (51.3618, -0.1945),
    "Croydon": (51.3762, -0.0982), "Bromley": (51.4060, 0.0140), "Bexley": (51.4570, 0.1430),
    "Havering": (51.5750, 0.1830), "Barking and Dagenham": (51.5396, 0.0810), "Redbridge": (51.5590, 0.0740),
    "Waltham Forest": (51.5830, -0.0200), "Enfield": (51.6520, -0.0810), "Barnet": (51.6010, -0.1930),
    "Harrow": (51.5800, -0.3420), "Hillingdon": (51.5460, -0.4790),
}
BOROUGH_NAMES = {"Hammersmith and Fulham": "Hammersmith & Fulham", "Kensington and Chelsea": "Kensington & Chelsea",
                 "Barking and Dagenham": "Barking & Dagenham", "Richmond upon Thames": "Richmond",
                 "Kingston upon Thames": "Kingston"}

# (regex on a Google type, cuisine key). First match wins.
CUISINE_RULES = [
    (r"vegan|vegetarian|plant", "vegetarian"), (r"basque", "basque"),
    (r"sushi|ramen|japanese|izakaya|yakitori|udon|teppanyaki", "japanese"), (r"taiwanese", "taiwanese"),
    (r"dim sum|cantonese|sichuan|szechuan|chinese|hong kong|hot pot|dumpling", "chinese"),
    (r"korean", "korean"), (r"thai", "thai"), (r"vietnamese", "vietnamese"), (r"malaysian", "malaysian"),
    (r"pan-asian|asian fusion|asian|singaporean|indonesian|filipino|burmese", "pan-asian"),
    (r"pakistani", "pakistani"), (r"sri lankan", "sri-lankan"), (r"nepal", "nepalese"),
    (r"indian|punjabi|biryani|bangladeshi|curry", "indian"),
    (r"turkish|kebab|anatolian", "turkish"), (r"lebanese", "lebanese"), (r"persian|iranian", "persian"),
    (r"middle eastern|israeli|syrian|palestinian|iraqi|falafel", "middle-eastern"),
    (r"greek|cypriot", "greek"), (r"mediterranean", "mediterranean"),
    (r"tapas|spanish|catalan", "spanish"), (r"portuguese", "portuguese"), (r"pizza", "pizza"),
    (r"italian|pasta|trattoria|osteria|sicilian|neapolitan", "italian"), (r"french", "french"),
    (r"georgian|romanian|polish|ukrainian|russian|hungarian|eastern european|balkan", "eastern-european"),
    (r"modern european|european|scandinavian|german|austrian|bistro|brasserie", "european"),
    (r"west african|nigerian|ghanaian|senegalese", "west-african"),
    (r"ethiopian|eritrean|african|moroccan", "african"), (r"caribbean|jamaican|trinidad", "caribbean"),
    (r"mexican|taco|burrito", "mexican"),
    (r"peruvian|brazilian|argentin|colombian|latin|venezuelan|chilean|cuban", "latin-american"),
    (r"steak", "steak"), (r"seafood|fish|oyster|lobster", "seafood"),
    (r"fine dining", "fine-dining"),
    (r"british|english|gastropub|pie|sunday roast|carvery", "british"),
    (r"burger|american|diner|chicken|barbecue|bbq|hot dog|fast food|takeaway|wings", "burgers-bbq"),
    (r"australian|brunch|breakfast|cafe|café|coffee|bakery|deli|tea|patisserie|dessert", "cafes"),
    (r"pub|bar|wine|cocktail|beer", "pubs-bars"),
]
CUISINES = {  # key: (name, singular noun phrase used in descriptions)
    "vegetarian": ("Vegetarian", "vegetarian or vegan restaurant"), "basque": ("Basque", "Basque restaurant"),
    "japanese": ("Japanese", "Japanese restaurant"), "taiwanese": ("Taiwanese", "Taiwanese restaurant"),
    "chinese": ("Chinese", "Chinese restaurant"), "korean": ("Korean", "Korean restaurant"),
    "thai": ("Thai", "Thai restaurant"), "vietnamese": ("Vietnamese", "Vietnamese restaurant"),
    "malaysian": ("Malaysian", "Malaysian restaurant"), "pan-asian": ("Pan-Asian", "pan-Asian restaurant"),
    "pakistani": ("Pakistani", "Pakistani restaurant"), "sri-lankan": ("Sri Lankan", "Sri Lankan restaurant"),
    "nepalese": ("Nepalese", "Nepalese restaurant"), "indian": ("Indian", "Indian restaurant"),
    "turkish": ("Turkish", "Turkish restaurant"), "lebanese": ("Lebanese", "Lebanese restaurant"),
    "persian": ("Persian", "Persian restaurant"), "middle-eastern": ("Middle Eastern", "Middle Eastern restaurant"),
    "greek": ("Greek", "Greek restaurant"), "mediterranean": ("Mediterranean", "Mediterranean restaurant"),
    "spanish": ("Spanish & tapas", "Spanish restaurant"), "portuguese": ("Portuguese", "Portuguese restaurant"),
    "pizza": ("Pizza", "pizza restaurant"), "italian": ("Italian", "Italian restaurant"),
    "french": ("French", "French restaurant"), "eastern-european": ("Eastern European", "Eastern European restaurant"),
    "european": ("Modern European", "modern European restaurant"),
    "west-african": ("West African", "West African restaurant"), "african": ("African", "African restaurant"),
    "caribbean": ("Caribbean", "Caribbean restaurant"), "mexican": ("Mexican", "Mexican restaurant"),
    "latin-american": ("Latin American", "Latin American restaurant"), "steak": ("Steak", "steakhouse"),
    "seafood": ("Seafood", "seafood restaurant"), "fine-dining": ("Fine dining", "fine-dining restaurant"),
    "british": ("British", "British restaurant"), "burgers-bbq": ("Burgers & BBQ", "burger and grill spot"),
    "cafes": ("Cafés & brunch", "café"), "pubs-bars": ("Pubs & bars", "pub or bar that serves food"),
    "contemporary": ("Modern & international", "restaurant"),
}
SEARCH_CUISINE = {"italian": "italian", "indian": "indian", "japanese-food": "japanese", "sushi": "japanese",
                  "chinese": "chinese", "dim-sum": "chinese", "thai": "thai", "korean": "korean",
                  "turkish": "turkish", "lebanese": "lebanese", "mexican": "mexican", "french": "french",
                  "spanish-tapas": "spanish", "greek": "greek", "vietnamese": "vietnamese", "steak": "steak",
                  "seafood": "seafood", "vegan": "vegetarian", "pizza": "pizza", "burger": "burgers-bbq",
                  "brunch": "cafes", "sunday-roast": "british", "fine-dining": "fine-dining",
                  "michelin-star": "fine-dining"}
DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]


def slugify(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def km(a, b):
    (la1, lo1), (la2, lo2) = a, b
    x = math.radians(lo2 - lo1) * math.cos(math.radians((la1 + la2) / 2))
    return 6371 * math.hypot(x, math.radians(la2 - la1))


def postcode(address):
    m = re.search(r"\b([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b", address or "")
    return m.group(1).replace(" ", "") if m else None


def boroughs_for(postcodes):
    out = {}
    pcs = sorted(set(p for p in postcodes if p))
    for i in range(0, len(pcs), 100):
        body = json.dumps({"postcodes": pcs[i:i + 100]}).encode()
        req = urllib.request.Request("https://api.postcodes.io/postcodes", body,
                                     {"Content-Type": "application/json", "User-Agent": "site-build"})
        with urllib.request.urlopen(req, timeout=60) as r:
            for item in json.load(r)["result"]:
                res = item.get("result")
                if res and res.get("admin_district"):
                    out[item["query"]] = res["admin_district"]
    return out


def to24(t):
    t = t.replace("\u202f", " ").strip().lower()
    m = re.match(r"(\d{1,2})(?::(\d\d))?\s*(am|pm)?", t)
    if not m:
        return None
    h, mi, ap = int(m.group(1)), int(m.group(2) or 0), m.group(3)
    if ap == "pm" and h != 12: h += 12
    if ap == "am" and h == 12: h = 0
    return f"{h:02d}:{mi:02d}"


def day_hours(value):
    """'11:30 am–11 pm' -> '11:30–23:00'; 'Closed'; 'Open 24 hours'; multiple ranges joined."""
    v = value.replace("\u202f", " ").strip()
    if v.lower() in ("closed", "open 24 hours"):
        return v.capitalize()
    parts = []
    for rng in v.split(","):
        a, _, b = rng.partition("–")
        if not b:
            return v
        if not re.search(r"am|pm", a, re.I):  # '12–3 pm' shares the suffix of the end time
            a += " " + re.search(r"(am|pm)", b, re.I).group(1)
        s, e = to24(a), to24(b)
        if not s or not e:
            return v
        parts.append(f"{s}–{e}")
    return ", ".join(parts)


def group_hours(oh):
    if not oh or not all(d in oh for d in DAYS):
        return None
    vals = [day_hours(oh[d]) for d in DAYS]
    out, i = [], 0
    while i < 7:
        j = i
        while j + 1 < 7 and vals[j + 1] == vals[i]:
            j += 1
        label = DAYS[i].capitalize() if i == j else f"{DAYS[i].capitalize()}–{DAYS[j].capitalize()}"
        out.append([label, vals[i]])
        i = j + 1
    return out


def cuisine_for(row, raw):
    types = [raw.get("type") or ""] + list(raw.get("types") or [])
    for t in types:
        if t and t.lower() not in ("restaurant", "small plates restaurant", "bar & grill"):
            for rx, key in CUISINE_RULES:
                if re.search(rx, t, re.I):
                    return key
    for q in (row.get("found_by") or "").split("; "):
        if q.startswith("cuisine-") and q[8:] in SEARCH_CUISINE:
            return SEARCH_CUISINE[q[8:]]
    return "contemporary"


def street_of(address):
    first = (address or "").split(",")[0].strip()
    if re.search(r"\b(unit|floor|arch|kiosk|stall)\b", first, re.I) and "," in address:
        first = address.split(",")[1].strip()
    street = re.sub(r"^[\d\-–/a-zA-Z]*\d[\d\-–/a-zA-Z]*\s+", "", first)
    words = street.split()
    if words:
        last = {"St": "Street", "Rd": "Road", "Pl": "Place", "Ln": "Lane", "Sq": "Square", "Ave": "Avenue",
                "Gdns": "Gardens", "Terr": "Terrace", "Cres": "Crescent", "Ct": "Court", "Pde": "Parade"}
        words[-1] = last.get(words[-1].rstrip("."), words[-1])
        if len(words) > 1:
            words[0] = {"W": "West", "E": "East", "N": "North", "S": "South"}.get(words[0], words[0])
        street = " ".join(words)
    return street if re.search(r"(st|street|road|rd|lane|ln|row|place|pl|square|sq|hill|walk|way|yard|"
                               r"market|mews|terrace|parade|gardens|court|gate|green|broadway|avenue|ave|"
                               r"passage|arcade|close|circus|crescent|wharf|quay|grove|end)\b\.?$",
                               street, re.I) else None


def describe(name, phrase, area_name, address, hours, access):
    street = street_of(address)
    if area_name == "City of London":
        area_name = "the City of London"
    art = "an" if phrase[0].lower() in "aeiou" else "a"
    first = f"{name} is {art} {phrase} on {street} in {area_name}." if street else f"{name} is {art} {phrase} in {area_name}."
    extra = []
    if hours:
        closed = [d for d, v in hours if v == "Closed"]
        if not closed:
            extra.append("It opens seven days a week.")
        elif len(closed) == 1:
            extra.append(f"It is closed on {closed[0].split('–')[0]}s." if "–" not in closed[0]
                         else f"It is closed {closed[0]}.")
        opens = [v[:5] for _, v in hours if re.match(r"\d\d:\d\d", v)]
        late = [v for _, v in hours if re.search(r"–(23:|00:|01:|02:)", v)]
        if opens and min(opens) <= "09:00":
            extra.append("Doors open early enough for breakfast on at least one day.")
        elif late:
            extra.append("It serves until 11pm or later on some nights.")
    if "Wheelchair-accessible entrance" in access:
        extra.append("Google Maps lists a wheelchair-accessible entrance.")
    return " ".join([first] + extra[:2])


def main(state_path=None):
    """Build src/data/maps.json from the refresh state file; new places get new slugs,
    existing places keep theirs (URLs never change). Writes slugs/areas back to the state."""
    sys.path.insert(0, str(REPO / "scripts" / "refresh"))
    from merge import load_state, save_state
    state_path = Path(state_path or REPO / "src" / "data" / "places.json")
    state = load_state(state_path)

    hand = json.loads(subprocess.check_output(
        ["node", "-e", "import('./src/directory.mjs').then(m=>console.log(JSON.stringify(m.handWritten)))"],
        cwd=REPO, text=True, encoding="utf-8", env={**__import__("os").environ, "SKIP_MAPS": "1"}))
    hand_names = {slugify(r["name"]) for r in hand}
    hand_domains = {re.sub(r"^https?://(www\.)?", "", r.get("website") or "").split("/")[0] for r in hand}

    places = state["places"]
    need = [p for p in places.values() if not p.get("borough")]
    pc_borough = boroughs_for(postcode(p["data"].get("address")) for p in need) if need else {}
    areas, cuisines_used, out = {}, Counter(), []
    slugs = {r["slug"] for r in hand} | set(state["removed"]) | {p["slug"] for p in places.values() if p.get("slug")}
    skipped = Counter()
    # existing slugs first, then new places by review count, so collisions resolve stably
    order = sorted(places.items(), key=lambda kv: (not kv[1].get("slug"), -(kv[1]["data"].get("reviews") or 0), kv[0]))
    for pid, p in order:
        r = p["data"]
        gps = r.get("gps_coordinates") or {}
        row = {"name": r.get("title", ""), "rating": r.get("rating"), "reviews": r.get("reviews"),
               "address": r.get("address") or "", "website": r.get("website"), "phone": r.get("phone"),
               "lat": gps.get("latitude"), "lng": gps.get("longitude"), "place_id": pid,
               "found_by": "; ".join(p.get("found_by", []))}
        name = row["name"].strip()
        domain = re.sub(r"^https?://(www\.)?", "", row.get("website") or "").split("/")[0]
        n = slugify(name)
        # same name, or "<name> <branch>" on the same website as a hand-written entry
        if any(n == h or (n.startswith(h + "-") and domain in hand_domains) for h in hand_names):
            skipped["already hand-written"] += 1
            continue
        if row.get("lat") is None or not row.get("reviews"):
            skipped["no coordinates or rating"] += 1
            continue
        pt = (row["lat"], row["lng"])
        best = min(((km(pt, (la, lo)) / rad, key) for key, (_, la, lo, rad) in HOODS.items()), default=(9, None))
        if best[0] <= 1:
            area = best[1]
            areas.setdefault(area, (HOODS[area][0], HOODS[area][1], HOODS[area][2], "neighbourhood"))
        else:
            b = p.get("borough") or pc_borough.get(postcode(row["address"]))
            if b not in BOROUGHS:
                if b:  # outside Greater London
                    skipped["outside London"] += 1
                    continue
                b = min(BOROUGHS, key=lambda k: km(pt, BOROUGHS[k]))
            p["borough"] = b
            area = slugify(b)
            areas.setdefault(area, (BOROUGH_NAMES.get(b, b), *BOROUGHS[b], "borough"))
        cuisine = cuisine_for(row, r)
        cuisines_used[cuisine] += 1
        hours = group_hours(r.get("operating_hours"))
        access = [a for e in r.get("extensions") or [] for a in e.get("accessibility", [])]
        slug = p.get("slug")
        if not slug:
            slug = n or "restaurant"
            if slug in slugs:
                slug = f"{n}-{slugify(areas[area][0])}"
            k = 2
            while slug in slugs:
                slug, k = f"{n}-{k}", k + 1
            slugs.add(slug)
            p["slug"] = slug
        p["area"] = area
        rating, reviews = row.get("rating") or 0, row.get("reviews") or 0
        out.append({
            "slug": slug, "name": name, "area": area, "cuisine": cuisine,
            "style": CUISINES[cuisine][0] if cuisine != "contemporary" else (r.get("type") or "Restaurant"),
            "description": describe(name, CUISINES[cuisine][1], areas[area][0], row["address"], hours, access),
            "address": row["address"], "website": row.get("website") or None, "phone": row.get("phone") or None,
            "hours": hours, "hoursLabel": "Opening hours (from Google Maps)" if hours else None,
            "access": access, "lat": row["lat"], "lng": row["lng"], "placeId": pid,
            # Bayesian rating: pulls low-review places towards the mean so 5.0 from 12 reviews
            # does not outrank 4.8 from 5,000.
            "score": round((reviews * rating + 300 * 4.5) / (reviews + 300), 4),
        })
    out.sort(key=lambda x: (-x["score"], x["name"], x["placeId"]))
    save_state(state, state_path)

    # 'Modern & international' style label: tidy Google's generic types
    for r in out:
        if r["cuisine"] == "contemporary" and r["style"] in ("Restaurant", "Small plates restaurant"):
            r["style"] = "Modern & international" if r["style"] == "Restaurant" else "Small plates"

    area_data = {}
    for key, (name, la, lo, kind) in sorted(areas.items()):   # fixed order: no monthly churn
        same = [k for k, v in areas.items() if k != key and v[3] == kind] or [k for k in areas if k != key]
        nearby = sorted(same, key=lambda k: km((la, lo), areas[k][1:3]))[:3]
        area_data[key] = {"name": name, "kind": kind, "lat": la, "lng": lo, "nearby": nearby}
    cuisine_data = {k: {"name": CUISINES[k][0]} for k in sorted(cuisines_used)}

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"neighbourhoods": area_data, "cuisines": cuisine_data, "restaurants": out},
                              ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(out)} restaurants, {len(area_data)} areas "
          f"({sum(1 for a in area_data.values() if a['kind'] == 'neighbourhood')} neighbourhoods), "
          f"{len(cuisine_data)} cuisines. Skipped: {dict(skipped)}")
    print("cuisines:", cuisines_used.most_common())
    print("areas:", Counter(r["area"] for r in out).most_common())
    return {"restaurants": len(out), "areas": len(area_data), "cuisines": len(cuisine_data)}


if __name__ == "__main__":
    main()
