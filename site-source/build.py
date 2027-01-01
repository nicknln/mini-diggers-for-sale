"""Builds the website into site/ from content.json. Change the words, prices or machines there, then run: python3 site-source/build.py"""
import json
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "site"
from pages import SPINS, Site  # noqa: E402

data = json.loads((HERE / "content.json").read_text())
details = data["details"]
site = Site(data["machines"], details, data["content"])

shutil.copy(HERE / "web/showroom.css", OUT / "css/showroom.css")
for script in (*HERE.glob("web/*.js"), *HERE.glob("models/*.js")):
    shutil.copy(script, OUT / "js" / script.name)
(OUT / "js/ask.js").write_text((HERE / "web/ask.js").read_text().replace("sales@sebmm.co.uk", details["email"]).replace("07901 863 646", details["phone"]))

# The chat only answers from these, and leaves out anything sold
KEEP = ("slug", "name", "section", "price", "in_stock", "specs", "comes", "runs", "finance", "options")
words = data["content"]
def picture(m):
    """The small 3D picture if there is one, then the full one, then the first photo."""
    key = SPINS.get(m["slug"], ("",))[0]
    found = [p for p in (f"img/{key}-3d-s.webp", f"img/{key}-3d.webp") if (OUT / p).exists()] + [x["src"] for x in m.get("photos") or []]
    return found[0] if found else ""


facts = {
    "machines": [{**{k: m[k] for k in KEEP if m.get(k) is not None}, "pic": picture(m)} for m in data["machines"] if not m.get("sold")],
    "types": {k: {"name": t["name"], "note": t.get("note", "")} for k, t in words["types"].items()},
    "phone": details["phone"], "email": details["email"], "hours": details["hours"], "used": words["types"]["used"]["line"],
}
(OUT / "js/chat.js").write_text("const FACTS = " + json.dumps(facts, ensure_ascii=False, separators=(",", ":")) + ";\n" + (HERE / "web/chat.js").read_text())
(OUT / "js/find.js").write_text("const DATA = " + json.dumps(site.search_data(picture), ensure_ascii=False, separators=(",", ":")) + ";\n" + (HERE / "web/find.js").read_text())

pages = site.pages()
for old in OUT.glob("*.html"):
    old.unlink()
for name, page in pages.items():
    (OUT / name).write_text(page)
(OUT / "sitemap.xml").write_text(site.sitemap())
print(len(pages), "pages written to site/")
