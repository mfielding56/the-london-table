"""Monthly refresh: collect from SerpAPI, merge into the state file, rebuild maps.json.

Usage: python scripts/refresh/run.py [--month YYYY-MM] [--force]
Env:   SERPAPI_KEY (required), SUMMARY_FILE (optional, markdown summary for the GitHub issue)

Exits 0 without changing anything when it ran in the last 7 days or no searches are left.
Exits 1 (and saves nothing) if the merge would remove an implausible number of places,
which would point to a SerpAPI or Google problem rather than real closures.
"""
import datetime as dt
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(REPO / "scripts"))

from collect import collect  # noqa: E402
from merge import load_state, merge, save_state  # noqa: E402

STATE = REPO / "src" / "data" / "places.json"
MAX_REMOVALS = 120
MIN_DAYS_BETWEEN = 7   # guards against double runs; SerpAPI's free allowance renews on the 17th


def write_summary(text):
    if os.environ.get("SUMMARY_FILE"):
        Path(os.environ["SUMMARY_FILE"]).write_text(text, encoding="utf-8")
    sys.stdout.reconfigure(errors="replace")
    print(text)


def main():
    args = sys.argv[1:]
    month = args[args.index("--month") + 1] if "--month" in args else dt.datetime.now(dt.UTC).strftime("%Y-%m")
    state = load_state(STATE)
    today = dt.datetime.now(dt.UTC).date()
    last = state.get("last_run")
    if last and (today - dt.date.fromisoformat(last)).days < MIN_DAYS_BETWEEN and "--force" not in args:
        write_summary(f"Last refresh ran on {last}; skipping (runs at most every {MIN_DAYS_BETWEEN} days).")
        return
    raw_dir = REPO / ".cache" / "raw" / month
    res = collect(raw_dir, month)
    if not res["ran"]:
        write_summary(f"## {month} refresh skipped\n\nNo SerpAPI searches were available "
                      f"(credits used: {res['credits']}). The site was not changed.\n")
        return
    before = len(state["places"])
    stats = merge(state, raw_dir, month, res["ran"])
    if len(stats["removed"]) > MAX_REMOVALS:
        write_summary(f"## {month} refresh stopped\n\nThe merge would remove {len(stats['removed'])} "
                      f"places, which looks like a data problem. Nothing was saved.\n")
        sys.exit(1)
    state["last_run"] = today.isoformat()
    save_state(state, STATE)

    import import_maps
    counts = import_maps.main(STATE)

    new = sorted(n for n in stats["new"] if n)
    lines = [f"## {month} refresh", "",
             f"- Searches: {len(res['ran'])} ({res['credits']} SerpAPI credits)",
             f"- Places tracked: {before} → {len(state['places'])}",
             f"- Restaurants on the site: {counts['restaurants']} in {counts['areas']} areas, "
             f"{counts['cuisines']} cuisines",
             f"- New: {len(new)} · Updated: {stats['updated']} · Removed: {len(stats['removed'])}", ""]
    if new:
        lines += ["### New", ""] + [f"- {n}" for n in new[:100]] + (["- …"] if len(new) > 100 else []) + [""]
    if stats["removed"]:
        lines += ["### Removed", ""] + [f"- {n} ({why})" for n, why in stats["removed"]] + [""]
    if res["errors"]:
        lines += ["### Search errors", ""] + [f"- {e}" for e in res["errors"][:30]] + [""]
    write_summary("\n".join(lines))


if __name__ == "__main__":
    main()
