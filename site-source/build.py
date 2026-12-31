"""Builds the website into site/ from content.json. Change the words, prices or machines there, then run: python3 site-source/build.py"""
import json
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
OUT, MODELS = HERE.parent / "site", HERE.parent / "mockup" / "ideas"
from pages import Site  # noqa: E402

data = json.loads((HERE / "content.json").read_text())
details = data["details"]
site = Site(data["machines"], details, data["content"])

shutil.copy(HERE / "web/showroom.css", OUT / "css/showroom.css")
shutil.copy(HERE / "web/showroom.js", OUT / "js/showroom.js")
shutil.copy(HERE / "web/spin.js", OUT / "js/spin.js")
for name in ("gallery", "lightbox", "albums", "finder"):
    shutil.copy(HERE / f"web/{name}.js", OUT / f"js/{name}.js")
for name in ("machine-kit", "digging-digger", "loader", "tractor", "forklift", "bucket", "bucket-motion", "bucket-rocks", "r06", "turn", "turn-stock", "excavator", "r420", "dumper"):
    (OUT / "js" / f"{name}.js").write_text((MODELS / f"{name}.js").read_text().replace("'./img/hedge.webp'", "'../img/hedge.webp'"))
(OUT / "js/ask.js").write_text((HERE / "web/ask.js").read_text().replace("sales@sebmm.co.uk", details["email"]).replace("07901 863 646", details["phone"]))

names = ["index.html", "machines.html", "enquire.html", "contact.html", "viewing.html", "delivery.html", "about.html", *(["compare.html"] if site.compared() else []), *(["questions.html"] if site.questions() else []), *(m["slug"] + ".html" for m in (*site.all, *site.pages))]
pages = {n: site.page(n) for n in names}
pages["404.html"] = site.missing()
for old in OUT.glob("*.html"):
    old.unlink()
for name, page in pages.items():
    page = page.replace("cms-web/showroom.css", "css/showroom.css").replace("cms-web/", "js/")
    if name in ("enquire.html", "contact.html", "viewing.html"):  # the form opens a ready-written email
        for a, b in ((' method="post" action="/api/enquiry"', ""), ('type="submit">Send<', 'type="submit">Write my email<'), ("<p>Fill in every box", "<p>This opens as an email to us, ready to send. Fill in every box")):
            assert a in page, a
            page = page.replace(a, b)
    (OUT / name).write_text(page)
(OUT / "sitemap.xml").write_text(site.sitemap())
print(len(pages), "pages written to site/")
