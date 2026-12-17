"""Add news posts to docs/news.json for anything new since the last run.

Writes a post for (news.html shows version r9inycord2, phoenix-news.html shows phoenix):
  * every new R9inycord 2 release, listing the changes since the release before it
  * Phoenix plugins that started working (or partly working) since the last run

Hand-written posts live in the same file; this script only adds to it.
Usage: GITHUB_TOKEN=... python3 scripts/update_news.py
Exits 0 either way; git decides if anything changed.
"""
import datetime
import json
import os
import pathlib
import re
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
NEWS = ROOT / "docs" / "news.json"
PHOENIX = ROOT / "docs" / "phoenix.html"
REPO = "r9inly/r9inycord-2"
API = "https://api.github.com/repos/" + REPO

# commit subjects that aren't worth telling users about
BORING = re.compile(r"^(readme|docs?|ci|release|merge|bump|format|lint|typo|chore|website|update links)\b", re.I)
# names that stay out of public posts
HIDDEN = re.compile(r"equicord|vencord|upstream sync|\bsync upstream\b", re.I)


def api(path: str):
    req = urllib.request.Request(API + path, headers={"Accept": "application/vnd.github+json", "User-Agent": "r9inycord-news"})
    if os.environ.get("GITHUB_TOKEN"):
        req.add_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.load(res)


def points_from(subjects: list[str]) -> list[str]:
    out = []
    for s in subjects:
        s = re.sub(r"^upstream:\s*", "", s.strip(), flags=re.I)
        if not s or BORING.match(s) or HIDDEN.search(s):
            continue
        for part in re.split(r",\s+|;\s+", s):
            part = part.strip().rstrip(".")
            if part and part.lower() not in (p.lower() for p in out):
                out.append(part[:1].upper() + part[1:])
    return out


def release_posts(news: dict) -> list[dict]:
    seen = set(news["state"]["releases"])
    try:
        rels = [r for r in api("/releases?per_page=30") if not r.get("draft") and r.get("published_at")]
    except Exception as err:  # offline or rate limited: try again next run
        print("releases: skipped,", err)
        return []
    rels.sort(key=lambda r: r["published_at"])
    posts = []
    for i, r in enumerate(rels):
        tag = r["tag_name"]
        if tag in seen:
            continue
        points = []
        prev = next((p["tag_name"] for p in reversed(rels[:i]) if p["tag_name"] in seen), None)
        if prev:
            try:
                cmp = api(f"/compare/{prev}...{tag}")
                points = points_from([c["commit"]["message"].split("\n", 1)[0] for c in cmp.get("commits", [])])
            except Exception as err:
                print(f"compare {prev}...{tag}: skipped,", err)
        posts.append({
            "date": r["published_at"][:10],
            "version": "r9inycord2",
            "kind": "release",
            "title": f"R9inycord 2 {tag} is out",
            "text": "R9inycord 2 updates itself, or download it again from the website." if points
            else "Fixes and improvements. R9inycord 2 updates itself, or download it again from the website.",
            "points": points,
            "link": r["html_url"],
        })
        seen.add(tag)
    news["state"]["releases"] = sorted(seen)
    return posts


def phoenix_now() -> dict:
    page = PHOENIX.read_text(encoding="utf-8")
    rows = json.loads(re.search(r"const PH = (\[.*?\]);\n", page, re.S).group(1))
    return {name: status for name, status, _ in rows}


def phoenix_posts(news: dict) -> list[dict]:
    before = news["state"].get("phoenix") or {}
    now = phoenix_now()
    news["state"]["phoenix"] = now
    if not before:
        return []
    works = sorted((n for n, s in now.items() if s == "works" and before.get(n) != "works"), key=str.lower)
    partly = sorted((n for n, s in now.items() if s == "partial" and before.get(n) == "soon"), key=str.lower)
    if not works and not partly:
        return []
    bits = []
    if works:
        bits.append(f"{len(works)} more plugin{'s' if len(works) != 1 else ''} work{'s' if len(works) == 1 else ''}")
    if partly:
        bits.append(f"{len(partly)} partly work{'s' if len(partly) == 1 else ''}")
    total = sum(1 for s in now.values() if s == "works")
    points = [f"{n} now works" for n in works] + [f"{n} now partly works" for n in partly]
    return [{
        "date": datetime.date.today().isoformat(),
        "version": "phoenix",
        "kind": "plugins",
        "title": "Phoenix: " + " and ".join(bits),
        "text": f"R9inycord 2 for Phoenix keeps growing: {total} plugins work fully now.",
        "points": points[:12] + ([f"…and {len(points) - 12} more"] if len(points) > 12 else []),
        "link": "phoenix.html",
    }]


news = json.loads(NEWS.read_text(encoding="utf-8"))
news.setdefault("state", {}).setdefault("releases", [])
new = release_posts(news) + phoenix_posts(news)
news["posts"] = sorted(new + news["posts"], key=lambda p: p["date"], reverse=True)
NEWS.write_text(json.dumps(news, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"{len(new)} new post(s)" if new else "no news")
