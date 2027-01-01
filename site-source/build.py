"""Builds the website into site/ from content.json. Change the words, prices or machines there, then run: python3 site-source/build.py"""
import json
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "site"
from pages import Site  # noqa: E402

data = json.loads((HERE / "content.json").read_text())
details = data["details"]
site = Site(data["machines"], details, data["content"])

shutil.copy(HERE / "web/showroom.css", OUT / "css/showroom.css")
for script in (*HERE.glob("web/*.js"), *HERE.glob("models/*.js")):
    shutil.copy(script, OUT / "js" / script.name)
(OUT / "js/ask.js").write_text((HERE / "web/ask.js").read_text().replace("sales@sebmm.co.uk", details["email"]).replace("07901 863 646", details["phone"]))

pages = site.pages()
for old in OUT.glob("*.html"):
    old.unlink()
for name, page in pages.items():
    (OUT / name).write_text(page)
(OUT / "sitemap.xml").write_text(site.sitemap())
print(len(pages), "pages written to site/")
