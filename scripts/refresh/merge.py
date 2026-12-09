"""Merge a month of raw SerpAPI results into the persistent state file.

State (src/data/places.json, committed):
  {"updated": "YYYY-MM",
   "places":  {place_id: {"data": {...}, "found_by": [...], "first_seen", "last_seen",
                          "missing": n, "slug"?, "area"?, "borough"?}},
   "removed": {slug: {"name", "area", "month", "reason"}}}

Rules
- New places are added only if they have a rating (the owner's "skip 0 reviews" rule) and pass
  the chain / food / closed filters.
- Known places get their details refreshed; a missing rating keeps the previous one.
- A place counts as missing only when a search that found it before ran this month and did
  not return it. Three misses in a row, permanent closure or a chain match removes it.
- Removed slugs are kept so their pages can redirect and the slug is never reused.
"""
import json
from pathlib import Path

from filters import keep_reason

KEEP_FIELDS = ("title", "place_id", "rating", "reviews", "type", "types", "address",
               "gps_coordinates", "phone", "website", "operating_hours", "extensions")
MAX_MISSES = 3


def slim(r):
    d = {k: r.get(k) for k in KEEP_FIELDS if r.get(k) not in (None, "", [])}
    if d.get("extensions"):  # only accessibility is used on the site
        d["extensions"] = [e for e in d["extensions"] if "accessibility" in e]
    return d


def load_state(path):
    p = Path(path)
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))
    return {"updated": None, "places": {}, "removed": {}}


def save_state(state, path):
    Path(path).write_text(json.dumps(state, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")


def read_raw(raw_dir):
    """{place_id: (record, {query slugs})} preferring copies that carry a rating."""
    seen = {}
    for f in sorted(Path(raw_dir).glob("*.json")):
        doc = json.loads(f.read_text(encoding="utf-8"))
        query = doc.get("query") or f.stem.rsplit("-p", 1)[0]
        for r in doc["response"].get("local_results") or []:
            pid = r.get("place_id")
            if not pid:
                continue
            rec, qs = seen.get(pid, (None, set()))
            if rec is None or (r.get("reviews") and not rec.get("reviews")):
                rec = r
            qs.add(query)
            seen[pid] = (rec, qs)
    return seen


def remove(state, pid, month, reason):
    p = state["places"].pop(pid)
    if p.get("slug"):
        state["removed"][p["slug"]] = {"name": p["data"].get("title"), "area": p.get("area"),
                                      "month": month, "reason": reason}
    return p["data"].get("title")


def merge(state, raw_dir, month, ran):
    places, ran = state["places"], set(ran)
    stats = {"new": [], "updated": 0, "removed": []}
    seen = read_raw(raw_dir)
    for pid, (r, queries) in seen.items():
        reason = keep_reason(r)
        if reason:
            if pid in places:
                stats["removed"].append((remove(state, pid, month, reason), reason))
            continue
        if pid not in places:
            if not r.get("reviews"):
                continue   # no rating data: skip new places
            places[pid] = {"data": slim(r), "found_by": sorted(queries), "first_seen": month,
                           "last_seen": month, "missing": 0}
            stats["new"].append(r.get("title"))
            continue
        p = places[pid]
        fresh = slim(r)
        if not r.get("reviews"):   # SerpAPI sometimes omits ratings: keep the old ones
            fresh.pop("rating", None); fresh.pop("reviews", None)
        p["data"].update(fresh)
        p["found_by"] = sorted(set(p["found_by"]) | queries)
        p["last_seen"], p["missing"] = month, 0
        stats["updated"] += 1
    for pid in [pid for pid in places if pid not in seen]:
        p = places[pid]
        if set(p["found_by"]) & ran:
            p["missing"] = p.get("missing", 0) + 1
            if p["missing"] >= MAX_MISSES:
                stats["removed"].append((remove(state, pid, month, f"not found for {MAX_MISSES} months"),
                                         "not found"))
    state["updated"] = month
    return stats


def bootstrap(research_dir, maps_json, month):
    """Seed the state from the Dec 2026 research data, keeping the slugs already live."""
    research_dir = Path(research_dir)
    rows = json.loads((research_dir / "restaurants.json").read_text(encoding="utf-8"))
    seen = read_raw(research_dir / "raw")
    live = {r["placeId"]: r for r in json.loads(Path(maps_json).read_text(encoding="utf-8"))["restaurants"]}
    state = {"updated": month, "places": {}, "removed": {}}
    for row in rows:
        pid = row["place_id"]
        rec, queries = seen.get(pid, ({}, set()))
        p = {"data": slim(rec), "found_by": sorted(set(row["found_by"].split("; ")) | queries),
             "first_seen": month, "last_seen": month, "missing": 0}
        if pid in live:
            p["slug"], p["area"] = live[pid]["slug"], live[pid]["area"]
        state["places"][pid] = p
    return state
