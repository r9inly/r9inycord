"""Refresh the plugin list on docs/phoenix.html from the upstream status document.

Usage: python3 scripts/update_phoenix_status.py <status.md>
Rewrites the PH array and the "Updated" date. Exits 0 either way; git decides if anything changed.
"""
import datetime
import json
import pathlib
import re
import sys

SRC = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
PAGE = pathlib.Path(__file__).resolve().parent.parent / "docs" / "phoenix.html"

RENAME = {
    "equissant": "croissant",
    "equicordHelper": "r9inycordHelper",
    "equiTweaks": "r9Tweaks",
    "equicordToolbox": "r9inycordToolbox",
}


def section(start: str, end: str) -> str:
    if start not in SRC:
        return ""
    body = SRC.split(start, 1)[1]
    return body.split(end, 1)[0] if end in body else body


def table(text: str) -> list[list[str]]:
    rows = []
    for line in text.split("\n"):
        m = re.match(r"\|\s*([A-Za-z0-9_.-]+)\s*\|\s*(.*?)\s*\|\s*$", line)
        if m and m.group(1) not in ("Plugin", "---"):
            rows.append([m.group(1), m.group(2)])
    return rows


def clean(note: str) -> str:
    note = note.replace("Vencord and Equicord ", "").replace("Equicord and Vencord ", "")
    note = re.sub(r"\bVencord Buttons\b", "R9inycord 2 Buttons", note)
    note = re.sub(r"\bper equicord\.d\.ts\b\s*", "", note)
    note = re.sub(r"\bEquicord\b", "R9inycord 2", note)
    note = re.sub(r"\bVencord\b", "the original", note)
    note = re.sub(r"\bupstream\b", "the regular desktop version", note)
    note = re.sub(r"README (Not Parity|Needs Tested):\s*", "", note)
    note = note.replace("`", "").strip()
    return note[:1].upper() + note[1:]


def name(n: str) -> str:
    return RENAME.get(n, n)


ph = []
for n in [x.strip() for x in section("### At parity", "### Partial").strip().strip(".").split(",") if x.strip()]:
    ph.append([name(n), "works", ""])
for n, note in table(section("### Partial", "### Stubs")):
    ph.append([name(n), "partial", clean(note)])
for n, note in table(section("### Stubs", "### No upstream")):
    ph.append([name(n), "soon", clean(note)])
ph.sort(key=lambda p: p[0].lower())

if len(ph) < 50:
    sys.exit("status document looks wrong, refusing to empty the page")

page = PAGE.read_text(encoding="utf-8")
data = json.dumps(ph, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
new = re.sub(r"const PH = \[.*?\];\n", lambda _: f"const PH = {data};\n", page, count=1, flags=re.S)
if new != page:
    today = datetime.date.today()
    new = re.sub(r'<span id="upd">[^<]*</span>', f'<span id="upd">{today.day} {today:%B %Y}</span>', new)
    PAGE.write_text(new, encoding="utf-8")
    print(f"updated: {len(ph)} plugins")
else:
    print("no change")
