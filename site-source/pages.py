"""The public pages, made from the machines and details kept in content.json."""
import json
import re
import time
from html import escape as e
from pathlib import Path
from urllib.parse import quote

import legal

SITE = Path(__file__).resolve().parent.parent / "site"  # photos, fonts and 3D machines
URL = "https://www.minidiggersforsale.co.uk/"
SECTIONS = {k: f"machines.html#{k}" for k in ("diggers", "loaders", "tractors", "buckets", "other", "used")}
ICONS = {  # small pictures for the dark bar
    "truck": '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
    "shield": '<path d="M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    "pound": '<circle cx="12" cy="12" r="9.5"/><path d="M15.5 8.5a3 3 0 0 0-5.5 1.5c0 2 .8 3.5-1 6.5h7M8 12.5h5.5"/>',
    "flag": '<path d="M2 5h20v14H2zM12 5v14M2 12h20M2 5l20 14M22 5L2 19"/>',
    "check": '<rect x="5" y="4" width="14" height="17" rx="1"/><path d="M9 2.5h6v3H9zM8.5 13l2.5 2.5 4.5-5"/>',
    "badge": '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8M9.5 9l2 2 3-3.5"/>',
    "phone": '<path d="M5 3h4l2 5-2.5 2a12 12 0 0 0 5.5 5.5l2-2.5 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    "whatsapp": '<path d="M3.3 20.7l1.400-4.300A8.700 8.700 0 1 1 8 19.400z"/><path d="M9.300 7.800c-1.300.8-.9 3 1 5s4.200 2.700 5.200 1.500l.3-1.300-1.900-1-1 .9c-.9-.3-1.800-1.200-2.100-2.100l.9-1-.9-1.900z"/>',
    "mail": '<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    "pin": '<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
}
SOLID = {  # filled pictures, for the footer and the collecting section
    "phone": '<path d="M6.3 2 9.6 7.6 7.4 9.9A13.5 13.5 0 0 0 14.1 16.6L16.4 14.4 22 17.7C21.8 20.4 20 22 17.6 22 9.5 21.4 2.6 14.5 2 6.4 2 4 3.6 2.2 6.3 2Z"/>',
    "whatsapp": '<path fill-rule="evenodd" d="M12 1.5A10.4 10.4 0 1 1 7 21.1L1.6 22.5 3.1 17.3A10.4 10.4 0 0 1 12 1.5ZM8.3 6.7C7 7.1 6.3 8.4 6.7 10.1 7.7 13.5 10.7 16.5 14 17.2 15.8 17.5 17.2 16.7 17.5 15.2L17.4 14.5 14.7 13.2 13.4 14.6C11.6 13.9 10.1 12.4 9.3 10.7L10.5 9.5 9.4 6.8Z"/>',
    "mail": '<path d="M3.2 4.5H20.8A1.7 1.7 0 0 1 22.5 6.2V6.9L12 13.6 1.5 6.9V6.2A1.7 1.7 0 0 1 3.2 4.5ZM1.5 9.3 12 16 22.5 9.3V17.8A1.7 1.7 0 0 1 20.8 19.5H3.2A1.7 1.7 0 0 1 1.5 17.8Z"/>',
    "clock": '<path fill-rule="evenodd" d="M12 1.5A10.5 10.5 0 1 1 12 22.5 10.5 10.5 0 0 1 12 1.5ZM10.9 6V12.7L15.7 15.5 16.8 13.6 13.1 11.4V6Z"/>',
    "truck": '<path d="M1 5H14.2V16.2H10.9A3.6 3.6 0 0 0 3.8 16.2H1ZM15.7 8.5H19.4L23 12.4V16.2H21.4A3.6 3.6 0 0 0 15.7 14.3Z"/><circle cx="7.35" cy="17" r="2.3"/><circle cx="17.9" cy="17" r="2.3"/>',
    "pin": '<path fill-rule="evenodd" d="M12 1.5A7.8 7.8 0 0 1 19.8 9.3C19.8 14.8 14.3 20 12 22.5 9.7 20 4.2 14.8 4.2 9.3A7.8 7.8 0 0 1 12 1.5ZM12 6.2A3 3 0 1 0 12 12.2 3 3 0 0 0 12 6.2Z"/>',
    "calendar": '<path fill-rule="evenodd" d="M6 1.5H8.5V3.5H15.5V1.5H18V3.5H20A1.5 1.5 0 0 1 21.5 5V8H2.5V5A1.5 1.5 0 0 1 4 3.5H6ZM2.5 9.5H21.5V20.5A1.5 1.5 0 0 1 20 22H4A1.5 1.5 0 0 1 2.5 20.5ZM5.5 12V14.3H8V12ZM10.8 12V14.3H13.3V12ZM16 12V14.3H18.5V12ZM5.5 16.8V19.1H8V16.8ZM10.8 16.8V19.1H13.3V16.8Z"/>',
}
FROM, ADDRESS = "From ", "address"
AT = ' aria-current="page"'
ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'
GLASS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>'
CHEVRON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>'
MODELS = {  # 3D model, still picture, what it shows
    "diggers": ("digger", "digging-blue-still", "Blue mini excavator scooping soil and swinging round to tip it out"),
    "loaders": ("loader", "loader-still", "Black tracked loader scooping soil and tipping it out"),
    "tractors": ("tractor", "titan504-3d", "Green tractor mowing long grass with a red flail"),
    "buckets": ("bucket", "bucket-still", "Black rock bucket scooping up rock and tipping it out"),
    "other": ("forklift", "forklift-still", "Red forklift lifting an orange generator on a pallet"),
    "dumper": ("dumper", "dumper-still", "Yellow tracked dumper lifting its skip and tipping out soil"),
    "generator": ("generator", "generator-still", "Orange generator opening its control panel, starting up and lighting a site light"),
}
OTHERS = (("other", "forklift", "Forklift"), ("dumper", "dumper", "Tracked Dumper"), ("generator", "generator", "Generator"))  # 3D model, machine and short name. The home page heading adds an s
FACTS = {"diggers": ["Width", "Weight", "Digs to"], "loaders": ["Bucket load", "Operating weight", "Width"], "tractors": ["Power", "Drive", "Warranty"], "other": ["Lift and tip", "Width", "Warranty"], "used": ["Year", "Hours", "Weight"]}
OTHER_LINES = {"forklift": "Titan 2.5 ton diesel lift truck.", "dumper": "Loads itself, then lifts and tips. 700 mm wide.", "generator": "15 kW diesel in a quiet, closed cabinet."}
SHORT = {"Operating weight": "Weight", "Maximum unloading height": "Unloads at", "Lift and tip": "Lifts to", "Four-wheel drive": "4x4"}
SEARCH_WORDS = {"diggers": "mini excavator digger", "loaders": "skid steer loader tracked", "tractors": "tractor", "buckets": "rock bucket"}  # other words people type
LAZY, HEAD = ' loading="lazy"', '<th scope="col">Pin</th>'
LOGO = '<svg class="mark" viewBox="2 4.4 59 41.4" aria-hidden="true" fill="currentColor"><g><path fill-rule="evenodd" d="M7.2 34.4H31.3A4.9 4.9 0 0 1 31.3 44.2H7.2A4.9 4.9 0 0 1 7.2 34.4ZM8 37.5A1.8 1.8 0 0 0 8 41.1H30.5A1.8 1.8 0 0 0 30.5 37.5Z"/><path d="M3.4 31.8V25.6Q3.4 22 7 22H9.2V9.8H7.6Q6.2 9.8 6.2 8.4V7.4Q6.2 6 7.6 6H28.2Q29.6 6 29.6 7.4V8.4Q29.6 9.8 28.2 9.8H27.4V22.6L34 27V31.8ZM12.4 9.8V22H24.2V9.8Z" fill-rule="evenodd"/><path d="M31.5 28 40.4 9.4 52.8 25" fill="none" stroke="currentColor" stroke-width="4.8" stroke-linejoin="round"/><path d="M49.4 24.6 57.8 23.4Q61 32 54.6 36.2 48.6 39.4 43.4 35.4L46.4 33.2Q49.8 30.6 49.4 24.6Z"/></g></svg>'  # the digger beside the name
# The two faces of the See it in action button: start and stop
SEE = '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>See it in action</span><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7z"/></svg>Stop</span>'
SPINS = {  # each machine's own 3D model: file name, and what it shows
    "huawai-he-10b": ("he10b", "Orange Huawai HE-10B with an open frame, small seat, black roof, front blade and rubber tracks."),
    "rippa-r06-eco": ("r06", "Blue Rippa R06 Eco with an open seat, control levers, raised arm and bucket, front blade and rubber tracks."),
    "rippa-r10-eco": ("r10eco", "Blue and grey Rippa R10 Eco with a four-post roof, seat, bucket, gripping thumb and front blade."),
    "huawai-he-18b": ("he18b", "Turquoise and black Huawai HE-18B with a four-post roof, seat with side controls, black bucket and front blade."),
    "rippa-r10-kubota": ("r10", "Blue and grey Rippa R10 Kubota with a four-post roof, work lights, seat with headrest, bucket, thumb and front blade."),
    "rippa-r13-pro": ("r13", "Blue and grey Rippa R13 Pro with a front mesh guard, roof, work lights, steel tracks, bucket and thumb."),
    "dozer-r480": ("r480", "Black Huawai Dozer R480 tracked loader with its bucket lowered in front."),
    "dozer-r420": ("r420", "Yellow Huawai Dozer R420 tracked loader with a black bucket lowered in front."),
    "titan-504": ("titan504", "Green Titan 504 Tractor with a roll bar, white wheels and front weights."),
    "hardox-rock-bucket": ("rockbucket", "Black rock bucket with yellow teeth and side cutters."),
    "forklift": ("titan25", "Red Titan forklift with a roof guard, mast and two forks."),
    "dumper": ("dumper", "Yellow Titan tracked dumper with an open skip, a self-loading shovel in front and a step at the back."),
    "generator": ("generator", "Orange generator on its pallet."),
}
DIG = [("boom", "Lower boom", "Raise boom", 2, ""), ("arm", "Reach out", "Pull in", 2, ""), ("bucket", "Open bucket", "Curl bucket", 1.6, ""), ("slew", "Turn body", "Turn back", 2, "")]
LOAD = [("lift", "Lift arms", "Lower arms", 2.4, ""), ("tip", "Tip bucket", "Level bucket", 1.6, "")]
MOVES = {  # what each 3D model can do: movement, button to start it, button to undo it, seconds, and which way to turn first
    "he10b": [("boom", "Raise boom", "Lower boom", 2, ""), *DIG[1:]], "r06": DIG, "r10eco": DIG, "he18b": DIG, "r10": DIG, "r13": DIG, "r480": LOAD, "r420": LOAD,
    "titan504": [("lift", "Lift linkage", "Lower linkage", 2, "148"), ("steer", "Steer", "Straighten up", 1.6, "-48")],
    "rockbucket": [],
    "titan25": [("lift", "Lift forks", "Lower forks", 3, ""), ("tilt", "Tilt back", "Tilt level", 1.3, "")],
    "dumper": [("lift", "Lift skip", "Lower skip", 2.6, ""), ("tip", "Tip skip", "Level skip", 2, "")],
    "generator": [("door", "Open panel", "Close panel", 1.8, "-52"), ("on", "Turn key on", "Turn key off", 1.2, "-62")],
}
RIPPA = "https://static.rippa.com/wp-content/uploads/"
BROCHURES = {  # the maker's own files, opened from the maker's site: words on the link, kind of file, address
    "rippa-r06-eco": ("Rippa’s R06 Eco brochure", "PDF, 11 pages", RIPPA + "2026/07/R06-Product-Manual-Kubota.pdf"),
    "rippa-r10-eco": ("Rippa’s digger comparison sheet", "PDF, 1 page", RIPPA + "2024/09/RIPPA_Shopping-Guide_Excavator_English_V1.2_20261230.pdf"),
    "rippa-r10-kubota": ("Rippa’s R10 brochure", "PDF, 14 pages", RIPPA + "2026/07/R10-Product-Manual-Kubota.pdf"),
    "rippa-r13-pro": ("Rippa’s R13 Pro brochure", "PDF, 12 pages", RIPPA + "2025/12/RIPPA_Product-Brochure_excavator_R13_English_V1.1_202601224.pdf"),
}
BLANK = {"sold": False, "finance": False, "price": None, "comes": [], "options": []}  # what a machine has unless content.json says otherwise
PRICE, DETAIL, SLUG, NAME, SPECS, SNOTE, KIND, GIST = "price", "detail", "slug", "name", "specs", "specs_note", "kind", "gist"  # Python 3.9 can't have quotes inside these f-strings


# The parts every form shares
FORM_TOP = '<p>This opens as an email to us, ready to send. Fill in every box unless it says optional.</p>'
WHO = '<div class="two"><div><label for="name-f">Your name</label><input id="name-f" name="name" autocomplete="name" maxlength="100" required></div><div><label for="tel-f">Phone number</label><input id="tel-f" name="tel" type="tel" autocomplete="tel" maxlength="40" required></div></div>'
MAIL = '<label for="mail-f">Email (optional)</label><input id="mail-f" name="email" type="email" autocomplete="email" maxlength="200">'
FORM_END = '<button class="btn yellow" type="submit">Write my email</button><p class="hint private">We only use your details to help you. Read our <a href="privacy.html">privacy page</a>.</p><p id="sent" role="status"></p></form>'
GROUPS = [  # long specifications are split into these, in this order
    ("Size and weight", {"Width", "Track width", "Weight", "Machine weight", "Operating weight", "Rear weight", "Height", "Length", "Transport height", "Transport length", "Track length", "Ground clearance", "Tracks"}),
    ("Digging and lifting", {"Digs to", "Reach", "Reaches up to", "Tips at", "Dumping height", "Blade digs to", "Boom", "Digging force", "Standard bucket", "Bucket load", "Maximum unloading height", "Hydraulic flow", "Hydraulics"}),
    ("Engine and driving", {"Engine", "Engine type", "Fuel", "Cooling", "Front roll bar", "Maximum power", "Start", "Speeds", "Top speed", "Slopes", "Climbs"}),
    ("Everything else", set())]
UNIT, NBSP = re.compile(r"(?<=\d) (?=(?:kW|kg|mm|m|ton)\b)"), "&nbsp;"  # keeps a number and its unit on one line


def icon(k):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[k]}</svg>'


def solid(k):
    return f'<svg class="solid" viewBox="0 0 24 24" aria-hidden="true">{SOLID[k]}</svg>'


def pounds(n):
    return f"£{n:,.0f}" if float(n).is_integer() else f"£{n:,.2f}"


def prices(m):
    return [p for p in ([o["price"] for o in m["options"]] or [m["price"]]) if p]


def together(items):
    return items[0] if len(items) == 1 else ", ".join(items[:-1]) + " and " + items[-1]


def millimetres(text):
    """The first width in "900 to 1,200 mm" or "1.1 m", in millimetres, for sorting. Empty if there isn't one."""
    found = re.search(r"([\d,.]+)(?: to [\d,.]+)? ?(mm|m)\b", text)
    return round(float(found[1].replace(",", "")) * (1 if found[2] == "mm" else 1000)) if found else ""


def all_photos(m):
    """Our own photos, then any from the maker, which say so."""
    return m["photos"] + [{**p, "text": f'{p["text"]} ({m["name"].split()[0]}’s picture)'} for p in m.get("maker_photos") or []]


class Site:
    def __init__(self, machines, details, content):
        self.c = content
        self.all, self.d = [{**BLANK, **m} for m in machines], details
        self.by = {s: [m for m in self.all if m["section"] == s] for s in SECTIONS}
        self.open = [s for s in SECTIONS if self.by[s]]
        digits = re.sub(r"\D", "", details["phone"])
        self.tel = "tel:+" + (digits if details["phone"].startswith("+") else "44" + digits[1:] if digits.startswith("0") else digits)
        self.wa = "https://wa.me/" + self.tel[5:]
        self.site = content["name"]
        self.name = {s: e(content["types"][s]["name"]) for s in SECTIONS}
        self.phone, self.email = e(details["phone"]), e(details["email"])

    # ---- Small parts
    def lowest(self, section):
        found = [p for m in self.by[section] if not m["sold"] for p in prices(m)]
        return pounds(min(found)) + " + VAT" if found else ""

    def words(self, text):
        """Saved wording with its [square bracket] words filled in. None if it needs machines that aren't for sale."""
        ready = [m for m in self.all if not m["sold"]]
        swaps = {"[phone]": f'<a href="{self.tel}">{self.phone}</a>', "[Ask us]": '<a href="enquire.html">Ask us</a>', "[ask us]": '<a href="enquire.html">ask us</a>'}
        for key, found in (("[finance]", [m for m in ready if m["finance"]]), ("[warranty]", [m for m in ready if dict(m["specs"]).get("Warranty") == "12 months"])):
            swaps[key] = together([e(m["name"]) for m in found]) if found else None
        parts = re.split(r"(\[[^\[\]]+\](?:\([^()\s]+\))?)", text)  # [words] to fill in, or [words](address) for a link
        if any(x in swaps and swaps[x] is None for x in parts):
            return None
        link = lambda x: re.sub(r"^\[(.+)\]\((.+)\)$", lambda found: f'<a href="{e(found[2])}">{e(found[1])}</a>', x)
        return "".join(swaps[x] if x in swaps else link(x) if x.endswith(")") and x.startswith("[") else e(x) for x in parts)

    def prose(self, text):
        """Paragraphs, with a blank line between each."""
        return "".join(f'<p class="lines">{self.words(x)}</p>' for x in text.split("\n\n") if x)

    def href(self, to):
        """Where a link named in content.json goes."""
        return {"quote": "enquire.html"}.get(to, to + ".html")

    def price(self, m):
        return "Sold" if m["sold"] else f'{"From " if len(prices(m)) > 1 else ""}{pounds(min(prices(m)))} + VAT' if prices(m) else "Ask for the price"

    def face(self, slug):
        """A machine's 3D picture for the menus."""
        if slug not in SPINS:
            return ""
        small = f"img/{SPINS[slug][0]}-3d-s.webp"
        return f'<span class="face"><img src="{small if (SITE / small).exists() else small.replace("-s.webp", ".webp")}" alt="" width="480" height="360"{LAZY}></span>'

    def links(self, section):
        """Every machine of one type, as small picture links."""
        return "<ul>" + "".join(f'<li><a href="{m["slug"]}.html">{self.face(m["slug"])}<b>{e(m["name"])}</b><span>{self.price(m)}</span></a></li>' for m in self.by[section]) + "</ul>"

    def header(self, path, section):
        """The top of every page: who we are and how to reach us, then a menu of every machine, a menu for buying, and the other pages. Phones get the same as a folding list."""
        brand = e(self.site)
        listed = lambda links: "".join(f'<li><a href="{self.href(n["to"])}"{AT if self.href(n["to"]) == path else ""}>{e(n["label"])}</a></li>' for n in links)
        pages, buy = listed(self.c["nav"]), self.c["buying"]
        hours = e(self.d["hours"].rstrip("."))
        buying = "".join(f'<li><a href="{self.href(n["to"])}"{AT if self.href(n["to"]) == path else ""}><b>{e(n["label"])}</b><span>{e(n["line"])}</span></a></li>' for n in buy["links"])
        bought = ' aria-current="true"' if path in [self.href(n["to"]) for n in buy["links"] if n["to"] != "compare"] else ""
        here = AT if path == "machines.html" else ' aria-current="true"' if section or path == "compare.html" else ""
        groups = "".join(f'<section class="g-{s}"><h3><a href="{SECTIONS[s]}">{self.name[s]}</a></h3>{self.links(s)}</section>' for s in self.open)
        folds = "".join(f'<details name="types"{" open" if s == section else ""}><summary>{self.name[s]} <span>{len(self.by[s])}</span>{CHEVRON}</summary>{self.links(s)}</details>' for s in self.open)
        return f'''<div class="strip"><div class="wrap"><ul><li>{e(self.c["badge"])}</li><li>{e(self.c["uk"])}</li><li>{hours}</li><li><a href="mailto:{self.email}">{self.email}</a></li><li><a href="{self.tel}">{self.phone}</a></li></ul></div></div>
<header class="bar"><div class="wrap">
  <a class="brand" href="index.html">{LOGO}<span>{brand}</span></a>
  <nav class="top" aria-label="Main"><ul><li class="has-panel"><button type="button" class="panel-button" aria-expanded="false" aria-controls="panel"{here}>Machines{CHEVRON}</button>
<div class="panel" id="panel" hidden><div class="wrap groups">{groups}<p><a class="more-link" href="machines.html">See all machines{ARROW}</a><a class="more-link" href="compare.html"{AT if path == "compare.html" else ""}>Compare machines{ARROW}</a></p></div></div></li>
<li class="has-panel"><button type="button" class="panel-button" aria-expanded="false" aria-controls="buying"{bought}>{e(buy["title"])}{CHEVRON}</button>
<div class="panel" id="buying" hidden><div class="wrap buying"><ul>{buying}</ul><div class="talk"><h3>Talk to us</h3><a href="{self.tel}">{icon("phone")}{self.phone}</a><a href="{self.wa}">{icon("whatsapp")}WhatsApp us</a><p>{hours}</p></div></div></div></li>{pages}</ul></nav>
  <div class="dial"><button type="button" class="btn line ring-us" aria-expanded="false" aria-controls="pair" aria-label="Call or WhatsApp us">{icon("phone")}</button><div class="pair" id="pair"><a href="{self.tel}" aria-label="Call us on {self.phone}">{icon("phone")}<i>Call<b> {self.phone}</b></i></a><a href="{self.wa}" aria-label="WhatsApp us">{icon("whatsapp")}<i>WhatsApp</i></a></div></div>
  <button type="button" class="btn line find-open" aria-haspopup="dialog" aria-label="Search">{GLASS}</button>
  {self.go(self.c["button"], "btn quote")}
  <button class="btn" id="menu-button" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div>
  <nav class="drop" id="menu" aria-label="Menu" hidden>{folds}<ul class="plain"><li><a href="machines.html"{AT if path == "machines.html" else ""}>See all machines</a></li><li><a href="compare.html"{AT if path == "compare.html" else ""}>Compare machines</a></li>{listed(n for n in buy["links"] if n["to"] in ("viewing", "delivery", "questions"))}{pages}</ul><div class="acts">{self.go(self.c["button"], "btn yellow")}<a class="btn line" href="callback.html">Ask us to call you</a></div><div class="two-up"><a class="btn line" href="{self.tel}">{icon("phone")}Call us</a><a class="btn line" href="{self.wa}">{icon("whatsapp")}WhatsApp</a></div></nav>
</header>'''

    def go(self, link, cls="btn"):
        return f'<a class="{cls}" href="{self.href(link["to"])}">{e(link["label"])}</a>'

    def tip(self, m):
        return f'<a class="ring" href="{self.about(m)}">Ask for the price</a>'

    def about(self, m):
        """The quote form, with this machine already chosen."""
        return "enquire.html?about=" + quote(m["name"])

    def cost(self, m):
        if m["sold"]:
            return '<p class="cost"><span class="sold">Sold</span></p>'
        stock = '<span class="stock">In stock</span>' if m.get("in_stock") else ""
        if not prices(m):
            return f'<p class="cost">{stock}{self.tip(m)}</p>'
        p = min(prices(m))
        return f'<p class="cost">{stock}<strong>{"From " if len(prices(m)) > 1 else ""}{pounds(p)} + VAT</strong> <span>{pounds(round(p * 1.2, 2))} inc. VAT</span></p>'

    def model(self, section, first=False):
        kind, still, words = MODELS[section]
        return f'<div class="dig" data-machine="{kind}"><img src="img/{still}.webp" alt="" width="1200" height="900"{"" if first else LAZY}><canvas role="img" aria-label="3D model. {words}"></canvas><button type="button" class="pause" aria-label="Pause animation" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="bars" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/><path class="arrow" d="M8 5l11 7-11 7z"/></svg></button></div>'

    def scene(self, section, first=False):
        """The home page version of a 3D machine, with a soft-edged background behind it."""
        box, kind, lazy = self.model(section, first), MODELS[section][0], "" if first else LAZY
        if section == "tractors":  # the field moves, so it is part of the 3D scene
            return box.replace('class="dig"', 'class="dig scene field"').replace("img/titan504-3d.webp", "img/tractor-field-still.webp").replace("<canvas", '<canvas data-scene="field"')
        box = box.replace("<canvas", '<canvas data-scene="yard"') if kind in ("forklift", "dumper", "generator") else box
        return box.replace('class="dig"', f'class="dig scene {kind}"').replace("<img ", f'<img class="env" src="img/env-{kind}.webp" alt="" width="1680" height="1260"{lazy}><img ', 1)

    def key_facts(self, m):
        """The three or so facts on a machine's card."""
        spec, facts = dict(m["specs"]), []
        if m["section"] == "buckets" and m["options"]:
            facts = [("Sizes", str(len(m["options"])))]
        facts += [(SHORT.get(k, k), SHORT.get(spec[k], spec[k])) for k in FACTS.get(m["section"], ()) if spec.get(k, "Ask us") != "Ask us"]
        return facts or [(k, v.replace("Up to ", "")) for k, v in m["specs"] if len(v) < 14][:3]

    def card(self, m, album=False):
        facts = "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in self.key_facts(m))
        shot = m["photos"][0] if m["photos"] else None
        photo = f'<img src="{e(shot.get("thumb") or shot["src"])}" alt="{e(shot["text"])}"{LAZY}>' if shot else ""
        if m["slug"] in SPINS and not album:
            photo = f'<img class="model-pic" src="img/{SPINS[m["slug"]][0]}-3d.webp" alt="" width="1200" height="900"{LAZY}>'
        if album and m["slug"] in SPINS and shot:  # the 3D picture, which opens this machine's photos
            every = all_photos(m)
            many, key = len(every), SPINS[m["slug"]][0]
            seen = e(json.dumps([{"src": p["src"], "alt": p["text"]} for p in every]))
            icon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 5.5h3l1.5-2h6l1.5 2h3v10h-15zM10 13.2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>'
            see = f'<button type="button" class="see-it" data-see="{key}" data-name="{e(m["name"])}">' + SEE.replace("in action", f'in action<span class="vh">: {e(m["name"])}</span>') + "</button>"
            photo = f'<button type="button" class="album" data-name="{e(m["name"])}" data-to="{m["slug"]}.html" data-photos="{seen}"><img src="img/{key}-3d.webp" alt="" width="1200" height="900"{LAZY}><span>{icon}<span class="many">{many} photo{"" if many == 1 else "s"}</span><span class="vh"> of the {e(m["name"])}</span></span></button>{see}<span class="vh" role="status"></span>'
        return f'<li class="card"><div class="photo">{photo}</div><h3><a href="{m["slug"]}.html">{e(m["name"])}</a></h3>{self.cost(m)}{f"<dl>{facts}</dl>" if facts else ""}</li>'

    def cards(self, machines, album=False):
        return f'<ul class="cards">{"".join(self.card(m, album) for m in machines)}</ul>'

    # ---- The parts every page shares
    def crumbs(self, *steps):
        """Home / Machinery / this page. Each step is (label, address); the last has no address."""
        out = "".join(f'<li><a href="{to}">{label}</a></li>' if to else f'<li aria-current="page">{label}</li>' for label, to in (("Home", "index.html"), *steps))
        return f'<nav class="wrap crumbs" aria-label="Breadcrumb"><ol>{out}</ol></nav>'

    def shell(self, path, title, desc, body, section="", script="", image="", trail=()):
        body = (self.crumbs(*trail) if trail else "") + body
        numbers = [f"{n} {e(self.d[k])}" for n, k in (("Company no.", "company_no"), ("VAT no.", "vat_no"), ("Registered office:", "registered_office")) if self.d[k]]
        url, share = URL + ("" if path == "index.html" else path), e(URL + (image or "img/share-hero.jpg"))
        found = '<meta name="robots" content="noindex">' if path == "404.html" else f'<link rel="canonical" href="{url}">'
        return f'''<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
{found}
<meta property="og:type" content="website"><meta property="og:site_name" content="{e(self.site)}"><meta property="og:url" content="{url}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{share}">
<link rel="icon" href="img/icon.png"><link rel="apple-touch-icon" href="img/icon.png"><link rel="stylesheet" href="css/showroom.css">
<script type="importmap">{{"imports":{{"three":"./js/vendor/three.module.min.js"}}}}</script>
</head><body>
<a class="skip" href="#main">Skip to main content</a>
{self.header(path, section)}
<main id="main" tabindex="-1">
{body}
</main>
<footer class="foot" id="contact">{self.footer(numbers, path)}<img class="scene" src="img/footer-scene.webp" alt="" width="2400" height="600" loading="lazy"></footer>
{self.search_box()}<script src="js/site.js"></script><script src="js/showroom.js"></script><script src="js/find.js"></script>{chr(60) + "script src=" + chr(34) + "js/postcode.js" + chr(34) + "></script>" if "class=" + chr(34) + "post" + chr(34) in body else ""}{script}<script type="module" src="js/chat.js"></script>
</body></html>
'''

    def search_box(self):
        """The search that opens from the menu. find.js fills in the results."""
        c = self.c["search_box"]
        tags = "".join(f'<li><button type="button" aria-pressed="false">{e(x)}</button></li>' for x in c["tags"])
        return f'''<dialog class="find" aria-label="Search our site"><form class="find-top" role="search"><label>{GLASS}<span class="vh">Search machines and pages</span><input type="search" name="find" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="Try R10 or Kubota"></label><button type="button" class="find-shut" aria-label="Close search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></form>
<div class="find-body"><h2>{e(c["title"])}</h2><ul class="find-tags">{tags}</ul><div class="find-out" hidden></div><p class="vh" role="status"></p></div></dialog>
'''

    def search_data(self, picture):
        """What the search looks through: every machine for sale, then the site's other pages."""
        found = []
        for m in self.all:
            if m["sold"]:
                continue
            kind, facts, small, low = self.c["types"][m["section"]]["name"], self.key_facts(m)[:3], picture(m), prices(m)
            lines = [x.strip() for x in re.split(r"(?<=[.])\s+(?=[A-Z])|\n+", m["description"]) if x.strip()]
            found.append({
                "name": m["name"], "kind": kind, "also": SEARCH_WORDS.get(m["section"], ""), "to": m["slug"] + ".html", "img": small.replace("-3d-s.", "-3d."), "small": small,
                "cost": f'{FROM if len(low) > 1 else ""}{pounds(min(low))} + VAT' if low else "Ask for the price", "price": min(low, default=None), "specs": facts,
                "line": kind + (f" · {facts[0][0]} {facts[0][1]}" if facts else ""), "bits": lines + [f"{k}: {v}" for k, v in m["specs"]] + [f"Comes with: {x}" for x in m["comes"]]})
        return found + [{"name": x["name"], "kind": "", "also": x["words"], "to": x["to"], "line": x["text"], "bits": [x["text"]]} for x in self.c["search_box"]["pages"]]

    def footer(self, numbers, path):
        f, columns = self.c["footer"], ""
        for x in f["columns"]:
            if x["shows"] == "types":
                links = [(SECTIONS[s], self.name[s]) for s in self.open]
            elif x["shows"] in SECTIONS:
                links = [(m["slug"] + ".html", e(m["name"])) for m in self.by[x["shows"]]]
            else:
                links = [(self.href(n["to"]), e(n["label"])) for n in x["links"]]
            items = "".join(f'<li><a href="{a}">{b}</a></li>' for a, b in links)
            if links:
                columns += f'<div><h3>{e(x["title"])}</h3><button type="button" class="fold" aria-expanded="false">{e(x["title"])}{CHEVRON}</button><ul>{items}</ul></div>'
        rows = (("phone", f'<a href="{self.tel}">{self.phone}</a>'), ("whatsapp", f'<a href="{self.wa}">WhatsApp us</a>'), ("mail", f'<a href="mailto:{self.email}">{self.email}</a>'), ("clock", e(self.d["hours"].rstrip("."))), ("pin", e(self.d["address"])), ("truck", '<a href="delivery.html">UK-wide delivery or collection</a>'))
        reach = "".join(f"<li>{solid(k)}{x}</li>" for k, x in rows if x)
        proof = "".join(f'<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11"/></svg>{e(x)}</li>' for x in f["proof"])
        return f'''<div class="wrap">
  <div class="lead">{LOGO}<div><p class="name">{e(self.site)}</p>{self.prose(f["line"])}</div>{self.go(f["button"], "btn yellow")}</div>
  <div class="cols"><div class="reach"><h3>Talk to us</h3><ul>{reach}</ul></div>
  <nav aria-label="Footer">{columns}</nav></div>
  <ul class="proof">{proof}</ul>
  <div class="small"><p>{e(f["company"])}{"".join(f"<span>{x}</span>" for x in numbers)}</p><p class="rules"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></p><p>© {time.strftime("%Y")} {e(f["company"])}</p></div></div>'''

    def head(self, title, text="", scene="yard"):
        """The heading band at the top of every page except the home page and the machine pages."""
        return f'<div class="page-head {scene}-head"><div class="wrap"><h1>{e(title)}</h1>{self.prose(text)}</div></div>'

    # ---- Pages
    def rows(self, block):
        """The rows of a list or of questions, leaving out any about machines that aren't for sale."""
        return [(e(x["title"]), done) for x in block["rows"] for done in (self.words(x["text"]),) if done]

    def questions(self):
        """The questions in their groups, leaving out any about machines that aren't for sale."""
        groups = [(e(g["title"]), self.rows(g)) for g in self.c["questions_page"]["groups"]]
        return [(title, rows) for title, rows in groups if rows]

    def answers(self, rows, head):
        return f'<div class="answers">{"".join(f"<div><{head}>{x}</{head}><p class={chr(34)}lines{chr(34)}>{y}</p></div>" for x, y in rows)}</div>'

    def all_questions(self):
        """Every question, in groups, with links to jump to each."""
        c, groups = self.c["questions_page"], self.questions()
        jump = "".join(f'<li><a href="#q{i}">{title}</a></li>' for i, (title, _) in enumerate(groups, 1))
        sets = "".join(f'<section id="q{i}"><h2>{title}</h2>{"".join(f"<div><h3>{x}</h3><p>{y}</p></div>" for x, y in rows)}</section>' for i, (title, rows) in enumerate(groups, 1))
        ask = f'''<div class="ask-card"><h2>Still not sure?</h2><p>Tell us about the job and we’ll suggest a machine.</p><ul><li>{icon("mail")}<a href="mailto:{self.email}">{self.email}</a></li><li>{icon("clock")}{e(self.d["hours"].rstrip("."))}</li></ul><a class="btn line" href="contact.html">Contact us</a></div>'''
        return self.shell("questions.html", f'{c["search"]["title"]} | {self.site}', c["search"]["text"], f'{self.head(c["title"], c["text"])}<div class="wrap block asked"><nav aria-labelledby="jump"><h2 id="jump">Jump to</h2><ul>{jump}</ul></nav><div>{sets}{ask}</div></div>', trail=((e(c["title"]), ""),))

    def block(self, b):
        kind, title = b["kind"], f'<h2>{e(b.get("title", ""))}</h2>'
        if kind == "hero":
            names, here = {**self.name, **{k: n for k, _, n in OTHERS}}, {m["slug"] for m in self.by["other"]}
            shown = [x for s in self.open if s in MODELS for x in ([k for k, slug, _ in OTHERS if slug in here] if s == "other" else [s])]
            tabs = "".join(f'<button type="button" aria-pressed="{"false" if i else "true"}" data-show="{s}" data-title="{names[s] if names[s].endswith("s") else names[s] + "s"}">{names[s]}</button>' for i, s in enumerate(shown))
            stage = "".join(f'<div class="slot" data-slot="{s}"{" hidden" if i else ""}>{self.scene(s, not i)}</div>' for i, s in enumerate(shown))
            title, first = e(b["title"]), names[shown[0]]
            if title.startswith(first + " "):  # the opening words follow the 3D machine on show. Screen readers always get the full heading
                title = f'<span class="vh">{first} </span><span class="turning" aria-hidden="true"><span>{first}</span></span>{title[len(first) + 1:]}'
            return f'''<section class="hero"><div class="wrap"><div class="words"><h1>{title}</h1>
  {self.prose(b["text"])}
  <div class="acts">{self.go(b["button"], "btn yellow")}{self.go(b["second"], "btn line")}</div></div>
  <div class="stage">{stage}<div class="tabs" role="group" aria-label="Choose a 3D machine">{tabs}</div></div></div></section>'''
        if kind == "bar":
            items = [(x["icon"], self.words(x["text"])) for x in b["items"]]
            items = "".join(f'<li>{icon(i)}<span>{t}</span></li>' for i, t in items if t)
            return f'<section class="bar-facts" aria-label="Why buy from us"><ul class="wrap">{items}</ul></section>' if items else ""
        if kind == "types":
            tiles = ""
            for s in SECTIONS:
                if not self.by[s] and s != "used":
                    continue
                if s == "other":  # each of these is its own kind of machine, so each gets its own box
                    for k, slug, n in OTHERS:
                        m = next((m for m in self.by[s] if m["slug"] == slug), None)
                        if m:
                            tiles += f'<li><a href="{slug}.html"><div class="name"><h3>{n}</h3>{ARROW}</div><img src="img/{MODELS[k][1]}.webp" alt=""{LAZY}><p class="from">{pounds(min(prices(m)))} + VAT</p><p>{OTHER_LINES[slug]}</p></a></li>'
                    continue
                low, to = self.lowest(s), SECTIONS[s] if self.by[s] else "enquire.html?about=Used%20excavator"
                picture = f'<img src="img/{MODELS[s][1]}.webp" alt=""{LAZY}>' if s in MODELS else f'<img class="fill" src="img/used.webp" alt=""{LAZY}>'
                line = e(self.c["types"][s]["line"])
                tiles += f'<li><a href="{to}"><div class="name"><h3>{self.name[s]}</h3>{ARROW}</div>{picture}<p class="from">{f"From {low}" if low else "Ask what’s in stock" if s == "used" else "Ask for the price"}</p><p>{line}</p></a></li>'
            return f'<section class="wrap block types"><div class="faq-top"><div>{title}{self.prose(b["text"])}</div><a class="more-link" href="machines.html">See all machines{ARROW}</a></div><ul class="tiles">{tiles}</ul></section>'
        if kind == "machines":
            ready = [m for m in self.all if not m["sold"]]
            few = [m for slug in b["picks"] for m in ready if m["slug"] == slug] or ready[:3]
            return f'<section class="tint block range"><div class="wrap"><div class="faq-top"><div>{title}{self.prose(b["text"])}</div><a class="more-link" href="machines.html">See all machines{ARROW}</a></div>{self.cards(few)}</div></section>' if few else ""
        if kind == "questions":
            every = [x for _, rows in self.questions() for x in rows]
            rows = [x for pick in b["picks"] for x in every if x[0] == e(pick)]
            more = f'<a class="more-link" href="questions.html">Read all questions{ARROW}</a>' if len(every) > len(rows) else ""
            return f'<section class="wrap block faq"><div class="faq-top"><div>{title}{self.prose(b["text"])}</div>{more}</div>{self.answers(rows, "h3")}</section>' if rows else ""
        if kind == "jobs":
            # a picture, the machine that suits the job and its price, leaving out machines that aren't for sale
            ready, cards = {m["name"]: m for m in self.all if not m["sold"]}, ""
            for x in b["rows"]:
                m = ready.get(x["machine"])
                if not m:
                    continue
                pic = f'img/{SPINS[m["slug"]][0]}-3d.webp' if m["slug"] in SPINS else e(m["photos"][0]["src"]) if m["photos"] else ""
                cost = f'{FROM if len(prices(m)) > 1 else ""}{pounds(min(prices(m)))} + VAT' if prices(m) else "Ask for the price"
                cards += f'<li><a href="{m["slug"]}.html"><img src="{pic}" alt="" width="1200" height="900"{LAZY}><h3>{e(x["title"])}</h3><p>{e(x["text"])}</p><p class="from">{e(m["name"])}<span>{cost}</span></p></a></li>'
            return f'<section class="block jobs"><div class="wrap">{title}<p class="under">{e(b["text"])}</p><ul>{cards}</ul></div></section>' if cards else ""
        if kind == "getting":
            ways = "".join(f'<li>{solid(k)}<div><h3>{e(x["title"])}</h3><p>{e(x["text"])}</p><a class="btn line" href="{x["to"]}">{e(x["button"])}</a></div></li>' for k, x in zip(("pin", "truck"), b["rows"]))
            return f'<section class="wrap block getting">{title}<p class="under">{e(b["text"])}</p><ul>{ways}</ul></section>'
        shot = f'<img src="{e(b["photo"]["src"])}" alt="{e(b["photo"]["text"])}"{LAZY}>'
        return f'<section class="yard"><div class="wrap">{shot}<div>{title}{self.prose(b["text"])}{self.go(b["button"], "btn yellow")}</div></div></section>'

    def home(self):
        return self.shell("index.html", self.c["search"]["title"], self.c["search"]["text"], "\n".join(self.block(b) for b in self.c["home"]))

    def extra(self, section):
        return e(self.c["types"][section].get("note", ""))

    def ask(self, value, m):
        return f'<a href="{self.about(m)}">Ask us<span class="vh"> about the {e(m["name"])}</span></a>' if value == "Ask us" else e(value)

    def compare(self, section):
        """A table of the specs that every machine of this type has in common."""
        ms = [m for m in self.by[section] if not m["sold"]]
        labels = [k for k, _ in ms[0]["specs"] if all(k in dict(m["specs"]) for m in ms)] if len(ms) > 1 else []
        if len(labels) < 3:
            return ""
        price = lambda m: f'{pounds(min(prices(m)))}<b class="plus"> + VAT</b><br><span>{pounds(round(min(prices(m)) * 1.2, 2))} inc. VAT</span>' if prices(m) else f'<a href="{self.about(m)}">Ask us<span class="vh"> for the price of the {e(m["name"])}</span></a>'
        head = "".join(f'<th scope="col">{e(SHORT.get(k, k))}</th>' for k in labels)
        rows = "".join(f'<tr role="row"><th scope="row" role="rowheader"><a href="{m["slug"]}.html">{e(m["name"])}</a></th><td role="cell" class="price">{price(m)}</td>{"".join(f"<td role={chr(34)}cell{chr(34)} data-label={chr(34)}{e(SHORT.get(k, k))}{chr(34)}>{UNIT.sub(NBSP, self.ask(dict(m[SPECS])[k], m))}</td>" for k in labels)}</tr>' for m in ms)  # on phones each row becomes a card, and the roles keep it a table for screen readers
        return f'<div class="compare" role="region" aria-labelledby="{section}-c"><table role="table"><caption class="vh" id="{section}-c">Compare {self.name[section]}</caption><thead><tr><th scope="col">Machine</th><th scope="col">Price + VAT</th>{head}</tr></thead><tbody role="rowgroup">{rows}</tbody></table></div>'

    def machines(self):
        body = self.head(self.c["machines_page"]["title"], self.c["machines_page"]["text"])
        total = sum(len(self.by[t]) for t in self.open)
        pills = f'<button type="button" data-type="all" aria-pressed="true">All <span>{total}</span></button>' + "".join(f'<button type="button" id="{t}" data-type="{t}" aria-pressed="false">{self.name[t]} <span>{len(self.by[t])}</span></button>' for t in self.open)
        cards, about = "", ""
        for t in self.open:
            kit = t == "loaders"
            note = f'<p class="note">{self.extra(t)}</p>' if self.extra(t) and not kit else ""
            about += f'<div data-about="{t}"{f" data-compare={chr(34)}{self.name[t]}{chr(34)}" if self.compare(t) else ""} hidden><p>{e(self.c["types"][t]["line"])}</p>{note}</div>'
            for m in self.by[t]:
                low = min(prices(m)) if prices(m) else ""
                cards += self.card(m, True).replace('<li class="card">', f'<li class="card" data-type="{t}" data-price="{low}" data-width="{millimetres(dict(m["specs"]).get("Width", ""))}">', 1)
            if kit:
                cards += '<li class="card kit" data-type="loaders" data-extra><h3>Attachments for the R480</h3><div><ul class="ticks"><li>Forks</li><li>Auger</li><li>Sweeper</li><li>Mower</li></ul><p><strong>£2,000 + VAT</strong> for all four with the machine.</p><p><strong>£850 each</strong> when bought separately.</p><p><a class="more-link" href="enquire.html?about=Huawai%20Dozer%20R480">Ask about attachments' + ARROW + '</a></p></div></li>'
        body += f'''
<section class="wrap block finder" aria-labelledby="found-h"><h2 class="vh" id="found-h">Machines and prices</h2>
<div class="tools" hidden><div class="pills" role="group" aria-label="Type of machine">{pills}</div><label for="sort">Sort by <select id="sort"><option value="">Our order</option><option value="price">Lowest price</option><option value="width">Narrowest</option></select></label></div>
{about}<p class="found" role="status"></p><ul class="cards">{cards}</ul>
<p class="see"><a class="more-link" id="to-compare" href="compare.html"><span>Compare machines</span>{ARROW}</a></p></section>'''
        return self.shell("machines.html", f'{self.c["machines_page"]["title"]} | {self.site}', "Every mini excavator, loader, tractor, rock bucket and forklift we sell, with prices.", body + self.viewer("Photos", '<a id="to" href="machines.html">See full details</a>'), script='<script src="js/lightbox.js"></script><script src="js/see.js"></script><script src="js/albums.js"></script><script src="js/finder.js"></script>', trail=(("Machines", ""),))

    def compared(self):
        return [s for s in self.open if self.compare(s)]

    def comparison(self):
        """The Compare page: one table for each type with more than one machine."""
        types = self.compared()
        body = self.head("Compare machines", "Prices, sizes and weights, side by side.")
        body += "".join(f'<section class="wrap block" id="{s}" aria-labelledby="{s}-h"><h2 id="{s}-h">{self.name[s]}</h2>{self.compare(s)}</section>' for s in types)
        return self.shell("compare.html", f"Compare machines | {self.site}", "Compare prices, sizes, weights and engines for our mini excavators and skid steer loaders.", body, trail=(("Machines", "machines.html"), ("Compare", "")))

    def spin(self, m):
        """A 3D model of this exact machine that can be turned right round, if one has been made."""
        if m["slug"] not in SPINS:
            return ""
        key, words = SPINS[m["slug"]]
        line = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
        works = "".join(f'<button type="button" data-move="{i}" data-secs="{s}"{f" data-turn={chr(34)}{t}{chr(34)}" if t else ""}><span>{a}</span><span>{b}</span></button>' for i, a, b, s, t in MOVES[key])
        works = f'<div class="turn-moves" role="group" aria-label="See it working" hidden><button type="button" data-see="{key}" data-name="{e(m["name"])}">{SEE}</button><div class="moves">{works}<button type="button" data-do="lights" hidden>Lights on</button></div></div>'
        return f'''<div class="spin" data-spin="{key}"><div class="turn"><img src="img/{key}-3d.webp" alt="" width="1200" height="900"><canvas role="img" aria-label="3D model. {e(words)}"></canvas></div>
  {works}
  <div class="turn-bar" role="group" aria-label="3D model controls" hidden><button type="button" data-do="left" aria-label="Turn left">{line("M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2")}</button><button type="button" data-do="right" aria-label="Turn right">{line("M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h2")}</button><button type="button" data-do="play">Stop turning</button><button type="button" data-do="out" aria-label="Zoom out">{line("M5 12h14")}</button><button type="button" data-do="in" aria-label="Zoom in">{line("M5 12h14M12 5v14")}</button></div></div>'''

    def postcode(self, about=""):
        """Checks a postcode is complete, then carries it into the quote form."""
        return f'''<form class="post" data-about="{e(about)}" novalidate><label for="post-f">UK-wide delivery: check your postcode</label><div class="post-row"><input id="post-f" name="postcode" autocomplete="postal-code" autocapitalize="characters" spellcheck="false" maxlength="10" placeholder="e.g. LS1 4AP"><button class="btn" type="submit">Check</button></div><div class="post-say" role="status"></div></form>'''

    def viewer(self, label, link="", strip=""):
        """The full-screen photo viewer."""
        return f'''
  <dialog id="box" aria-label="{label}"><div class="top-row"><p id="count" role="status"></p>{link}<button type="button" id="shut">Close</button></div><img id="full" src="data:," alt=""><p id="cap" aria-hidden="true"></p>
    <button type="button" id="prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><button type="button" id="next" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button><ul id="strip" hidden>{strip}</ul></dialog>'''

    def item(self, m):
        s, photos, name, sold = m["section"], m["photos"], e(m["name"]), m["sold"]
        thumbs = "".join(f'<li><button type="button" aria-pressed="{"false" if i else "true"}"><img src="{e(p["src"])}" alt="{e(p["text"])}"></button></li>' for i, p in enumerate(photos[:5]))
        every, maker = all_photos(m), m.get("maker_photos") or []
        strip = "".join(f'<li><a href="{e(p["src"])}">{e(p["text"])}</a></li>' for p in every)
        theirs = "".join(f'<li><button type="button" aria-pressed="false" data-n="{len(photos) + i}"><img src="{e(p["src"])}" alt="{e(p["text"])}"{LAZY}></button></li>' for i, p in enumerate(maker))
        theirs = f'<p class="maker" id="maker">{e(name.split()[0])}’s own pictures</p><ul class="six theirs" aria-labelledby="maker">{theirs}</ul>' if maker else ""
        shots = f'''<div class="shots"><div class="big"><img id="shot" src="{e(photos[0]["src"])}" alt="{e(photos[0]["text"])}"><button class="btn line" id="open" type="button">{f"See all {len(every)} photos" if len(every) > 1 else "See the photo larger"}</button></div><ul aria-label="Photos"{"" if len(photos) > 1 else " hidden"}>{thumbs}</ul>{theirs}</div>{self.viewer(name + " photos", "", strip)}''' if photos else "<p>Photos to follow.</p>"
        cost = self.cost(m)
        if m["options"] and not sold:
            pin = any(o["detail"] for o in m["options"])
            rows = "".join(f'<tr><th scope="row">{e(o["label"])}</th>{f"<td>{e(o[DETAIL])}</td>" if pin else ""}<td>{f"<strong>{pounds(o[PRICE])} + VAT</strong><br>{pounds(round(o[PRICE] * 1.2, 2))} inc. VAT" if o[PRICE] else self.tip(m)}</td></tr>' for o in m["options"])
            cost = f'<table class="opts"><caption>{e(m["options_title"])}</caption><thead><tr><th scope="col">{"Fits" if pin else "Type"}</th>{HEAD if pin else ""}<th scope="col">Price</th></tr></thead><tbody>{rows}</tbody></table>'
        text = " ".join(x for x in (e(m["description"]), "Finance is available." if m["finance"] and not sold else "") if x)
        extra = f'<p class="note">{self.extra(s)}</p>' if self.extra(s) and not sold else ""
        comes = f'<section><h2>{e(self.c["item_page"]["comes"])}</h2><ul class="ticks">{"".join(f"<li>{e(c)}</li>" for c in m["comes"])}</ul></section>' if m["comes"] else ""
        jobs = f'<div class="good"><h2>Good for</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in m["good_for"])}</ul></div>' if m.get("good_for") and not sold else ""
        if m.get("runs") and comes and not sold:
            comes = comes.replace("</section>", f'<div class="runs"><h3>It can also run</h3><p>{e(m["runs"])}</p><p class="hint">Sold separately. <a href="{self.about(m)}">Ask us</a> for prices.</p></div></section>')
        table = lambda specs, label: f'<table class="spec" aria-labelledby="{label}"><tbody>{"".join(f"<tr><th scope={chr(34)}row{chr(34)}>{e(a)}</th><td>{self.ask(b, m)}</td></tr>" for a, b in specs)}</tbody></table>'
        grouped, left, parts = len(m["specs"]) > 11, list(m["specs"]), ""
        for title, keys in GROUPS if grouped else ():
            mine = [x for x in left if not keys or x[0] in keys]
            left = [x for x in left if x not in mine]
            if mine:
                label = title.split()[0].lower() + "-h"
                parts += f'<div><h3 id="{label}">{title}</h3>{table(mine, label)}</div>'
        parts = f'<div class="spec-groups">{parts}</div>' if grouped else table(m["specs"], "spec-h")
        specs = f'<section><h2 id="spec-h">{e(self.c["item_page"]["specs"])}</h2>{parts}{f"<p class={chr(34)}hint{chr(34)}>{e(m[SNOTE])}</p>" if m.get(SNOTE) else ""}</section>' if m["specs"] else ""
        if grouped:
            comes = comes.replace("<section>", '<section class="comes">', 1)
        both = f'<div class="tint block"><div class="wrap{" both" if comes and specs and not grouped else ""}">{comes}{specs}</div></div>' if comes or specs else ""
        quick = [(SHORT.get(a, a), SHORT.get(b, b)) for a, b in m["specs"] if b != "Ask us" and len(b) < 24]
        quick = (quick[:3] + [x for x in quick[3:] if x[0] == "Engine"] + quick[3:])[:4]  # the engine is the fourth when there is one
        quick = f'<dl class="quick{" four" if len(quick) == 4 else ""}">{"".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in quick)}</dl>' if quick and not sold else ""
        ask_to = "enquire.html" + ("" if sold else "?about=" + quote(m["name"]))
        wa = self.wa + "?text=" + quote(f'Hello, I’d like to ask about {"what’s in stock" if sold else "the " + m["name"]}.')
        dock = f'<div class="dock"><a class="btn yellow" href="{ask_to}">{"Ask what’s in stock" if sold else e(self.c["item_page"]["button"])}</a><a class="btn line" href="{self.tel}" aria-label="Call us on {self.phone}">{icon("phone")}Call</a><a class="btn line wa" href="{wa}">{icon("whatsapp")}WhatsApp</a></div>'
        pic = f'img/{SPINS[m["slug"]][0]}-3d.webp' if m["slug"] in SPINS else photos[0]["src"] if photos else ""
        paid = prices(m)
        follow = "" if sold else f'<div class="follow" inert><div class="wrap">{f"<img src={chr(34)}{e(pic)}{chr(34)} alt={chr(34)}{chr(34)} width={chr(34)}1200{chr(34)} height={chr(34)}900{chr(34)}>" if pic else ""}<strong>{name}</strong>{f"<span>{FROM if len(paid) > 1 else str()}{pounds(min(paid))} + VAT</span>" if paid else ""}<a class="btn yellow" href="{ask_to}">{e(self.c["item_page"]["button"]) if paid else "Ask for the price"}</a></div></div>'
        paper = BROCHURES.get(m["slug"]) if not sold else None
        paper = f'''<p class="paper"><a href="{paper[2]}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6"/></svg><span>{paper[0]}<span class="vh"> (opens in a new tab)</span></span></a><span>{paper[1]}</span></p>''' if paper else ""
        spin = self.spin(m)
        if spin:  # its own 3D model is the main picture
            shots = shots.replace("</button></div><ul", f'</button></div><p class="note-3d">{e(self.c["item_page"]["note_3d"])}</p><ul', 1)
            shots = shots.replace('<img id="shot"', spin + '<img id="shot" hidden', 1).replace('aria-pressed="true"', 'aria-pressed="false"', 1)
            shots = shots.replace('<ul aria-label="Photos" hidden>', '<ul aria-label="Photos">', 1).replace('<ul aria-label="Photos">', f'<ul class="six" aria-label="3D model and photos"><li><button type="button" data-3d aria-pressed="true"><img src="img/{SPINS[m["slug"]][0]}-3d.webp" alt="3D model you can turn round"><span aria-hidden="true">3D</span></button></li>', 1)
        k, group = self.by[s].index(m), [x for x in self.by[s] if x is not m]
        others = (group[k:] + group[:k])[:3]
        kin = bool(others)
        others = others or [self.by[t][0] for t in self.open if t not in (s, "used")][:3]
        more = f'<section class="block more-machines"><div class="wrap"><h2>{"More machines" if not kin or s == "other" else "More " + self.name[s]}</h2>{self.cards(others)}</div></section>' if others else ""
        return self.shell(m["slug"] + ".html", f'{m["name"]} | {self.site}', f'{m["name"]}. {m["description"].split(chr(10))[0]}'.strip(), f'''
<section class="wrap item" aria-labelledby="item-h">{shots}
  <div class="buy"><h1 id="item-h">{name}{f" <small>{e(m[KIND])}</small>" if m.get("kind") else ""}</h1>{f"<p class={chr(34)}gist{chr(34)}>{e(m[GIST])}</p>" if m.get("gist") else ""}{self.cost(m).replace('class="cost"', 'class="cost early"') if m["options"] and not sold else ""}{cost}{quick}
    <div class="acts"><a class="btn yellow" href="enquire.html{"" if sold else "?about=" + quote(m["name"])}">{"Ask what’s in stock" if sold else e(self.c["item_page"]["button"])}</a><div class="duo"><a class="btn line" href="{self.tel}" aria-label="Call us on {self.phone}">{icon("phone")}Call us</a><a class="btn line wa" href="{wa}">{icon("whatsapp")}WhatsApp</a></div></div>{"" if sold else f'<p class="ring-back">{self.phone}, or <a href="callback.html?about={quote(m[NAME])}">ask us to call you</a></p>{self.postcode(m[NAME])}'}{paper}
    {jobs}<p class="how"><a href="delivery.html">Delivery and how to order</a></p></div>
  <div class="more-about"><h2 class="vh">About the {name}</h2><p class="lines">{text}</p>{extra}</div></section>
{both}{more}{dock}{follow}''', s, ('<script src="js/lightbox.js"></script><script src="js/gallery.js"></script>' if photos else "") + ('<script src="js/see.js"></script><script src="js/spin.js"></script>' if spin else ""), photos[0]["src"] if photos else "", (("Machines", "machines.html"), *([(self.name[s], f"machines.html#{s}")] if len(self.by[s]) > 1 else []), (name, "")))

    def enquire(self):
        live = [m for m in self.all if not m["sold"]]
        cost = lambda m: f"{pounds(min(prices(m)))} + VAT" if prices(m) else "Call for price"
        choices = "".join(f'<option data-price="{cost(m)}" data-photo="{e((m["photos"][0].get("thumb") or m["photos"][0]["src"]) if m["photos"] else "")}">{e(m["name"])}</option>' for m in live) + ("" if self.by["used"] else "<option>Used excavator</option>")
        q = self.c["quote_page"]
        return self.shell("enquire.html", f'{q["title"]} | {self.site}', "Ask SEBMM for a price on a mini excavator, loader, tractor or other machine.", f'''
{self.head(q["title"], q["text"].split(chr(10))[0])}
<section class="contact"><div class="wrap">
<form id="ask" class="sheet"><h2>Tell us what you need</h2>{FORM_TOP}
<label for="about-f">Machine</label><select id="about-f" name="about"><option value="">Not sure yet</option>{choices}</select>
<div class="chosen" id="chosen" hidden><img alt="" width="800" height="600"><p><strong></strong><br><span></span></p></div>
{WHO}
<div class="two"><div>{MAIL}</div><div><label for="post-f">Delivery postcode (optional)</label><input id="post-f" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="10"></div></div>
<label for="msg-f">Anything we should know? (optional)</label><p class="hint" id="msg-h">For example, the job, your access width or where it’s going.</p><textarea id="msg-f" name="message" rows="4" maxlength="3000" aria-describedby="msg-h"></textarea>
{FORM_END}<div><h2>Get in touch</h2>{self.ways()}</div></div></section>''', script='<script src="js/ask.js"></script>', trail=((e(self.c["quote_page"]["title"]), ""),))

    def our_story(self):
        """The About page."""
        c, photo = self.c["about_page"], next(b["photo"] for b in self.c["home"] if b["kind"] == "photo")
        shot = f'<img class="wide" src="{e(photo["src"])}" alt="{e(photo["text"])}">'
        find = f'<section><h2>{e(c["find"])}</h2>{f"<p class={chr(34)}lines{chr(34)}>{e(self.d[ADDRESS])}</p>" if self.d["address"] else ""}<p class="lines">{e(self.d["hours"])}</p><p><a href="mailto:{self.email}">{self.email}</a></p><div class="acts"><a class="btn yellow" href="contact.html">Contact us</a></div></section>'
        return self.shell("about.html", f'{c["title"]} | {self.site}', c["text"], f'''
{self.head(c["title"], c["text"], "about")}
<section class="contact"><div class="wrap">{shot}<div class="prose"><h2>{e(c["heading"])}</h2>{self.prose(c["story"])}</div></div></section>
<section class="tint block"><div class="wrap thirds"><section><h2>{e(c["visit"])}</h2>{self.prose(c["visit_text"])}<div class="acts"><a class="btn yellow" href="viewing.html">Arrange a viewing</a></div></section>{find}<section><h2>Need it delivered?</h2><p>Send us your postcode and we’ll give you a price.</p><div class="acts"><a class="btn line" href="delivery.html">See how delivery works</a></div></section></div></section>''', trail=((e(c["title"]), ""),))

    def ways(self, callback=True):
        ways = [("phone", "Phone", f'<a href="{self.tel}">{self.phone}</a>' + ('<br><a href="callback.html">Ask us to call you</a>' if callback else "")), ("mail", "Email", f'<a href="mailto:{self.email}">{self.email}</a>'), ("pin", "Yard", e(self.d["address"])), ("clock", "Opening hours", e(self.d["hours"]))]
        return '<ul class="ways">' + "".join(f'<li>{icon(k)}<div><h3>{name}</h3><p class="lines">{text}</p></div></li>' for k, name, text in ways if text) + "</ul>"

    def contact(self, viewing=False):
        scene = "yard" if viewing else "contact"
        c = self.c["contact_page"]
        if viewing:
            c = {**c, "title": "Arrange a viewing", "search": "Choose a machine and tell us when suits you, and we’ll reply to agree a time.", "text": "Tell us which machine and when suits you.", "form": "Book your visit"}
        topics = "".join(f"<option>{e(x)}</option>" for x in c["topics"])
        machines = "".join(f'<option>{e(m["name"])}</option>' for m in self.all if not m["sold"])
        which = f'<label for="about-f">Machine (optional)</label><select id="about-f" name="about"><option value="">{"Not sure yet" if viewing else "Not sure, or not about a machine"}</option>{machines}<option>Used excavator</option></select>'
        about = "" if viewing else f'<div class="two"><div><label for="topic-f">What’s it about?</label><select id="topic-f" name="topic">{topics}</select></div><div>{which}</div></div>'
        diary = f'''<input type="hidden" name="topic" value="Arranging a viewing"><input type="hidden" name="day">{which}
<div id="pick" role="group" aria-labelledby="pick-h" hidden><p class="ask-for" id="pick-h">Which day? (optional)</p><div class="cal-top"><button type="button" aria-label="Earlier month"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7 4 3 8l4 4"/></svg></button><h3 aria-live="polite"></h3><button type="button" aria-label="Later month">{ARROW}</button></div>
<div class="week" aria-hidden="true">{"".join(f"<span>{d}</span>" for d in ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"))}</div><div class="days"></div>
<fieldset class="times"><legend>What time?</legend><label><input type="radio" name="time" value="Morning" checked>Morning</label><label><input type="radio" name="time" value="Afternoon">Afternoon</label></fieldset>
<p class="picked"><span id="picked" role="status"></span><button type="button" id="clear-day" hidden>Clear the day</button></p><p class="hint">{e(self.d["hours"])} We’ll reply to confirm your time.</p></div>''' if viewing else ""
        return self.shell("viewing.html" if viewing else "contact.html", f'{c["title"]} | {self.site}', c["search"], f'''
{self.head(c["title"], c["text"], scene)}
<section class="contact"><div class="wrap">
<form id="ask" class="sheet"><h2>{e(c["form"])}</h2>{FORM_TOP}
{diary}{WHO}
{MAIL}
{about}
<label for="msg-f">{"Anything else? (optional)" if viewing else "Your message"}</label><textarea id="msg-f" name="message" rows="{3 if viewing else 5}" maxlength="3000"{"" if viewing else " required"}></textarea>
{FORM_END}<div><h2>{e(c["ways"])}</h2>{self.ways()}</div></div></section>''', script='<script src="js/ask.js"></script>' + ('<script type="module" src="js/calendar.js"></script>' if viewing else ""), trail=((e(c["title"]), ""),))

    def callback(self):
        """A short form for people who'd rather be rung."""
        machines = "".join(f'<option>{e(m["name"])}</option>' for m in self.all if not m["sold"])
        times = "".join(f'<label><input type="radio" name="time" value="{e(n)}{"" if n == "Any time" else ", " + h}"{" checked" if n == "Any time" else ""}><span><b>{n}</b><span>{h}</span></span></label>' for n, h in (("Any time", "9am to 5pm"), ("Morning", "9am to 12 noon"), ("Afternoon", "12 noon to 5pm")))
        return self.shell("callback.html", f"Ask us to call you | {self.site}", "Leave your name and number, and we’ll call you back.", f'''
{self.head("Ask us to call you", "Leave your number and a good time to ring.", "contact")}
<section class="contact"><div class="wrap">
<form id="ask" class="sheet"><h2>Your details</h2>{FORM_TOP}
<input type="hidden" name="topic" value="Callback request">{WHO}
<fieldset class="times when"><legend>When should we call?</legend>{times}</fieldset><p class="hint">We call Monday to Friday.</p>
<label for="about-f">Machine (optional)</label><select id="about-f" name="about"><option value="">Not sure, or not about a machine</option>{machines}<option>Used excavator</option></select>
{FORM_END}<div><h2>Get in touch</h2>{self.ways(callback=False)}</div></div></section>''', script='<script src="js/ask.js"></script>', trail=(("Ask us to call you", ""),))

    def delivery(self):
        """How delivery, collection and ordering work."""
        c, ask = self.c["delivery_page"], "contact.html?topic=" + quote("Delivery or collection")
        steps = "".join(f"<li><h3>{e(a)}</h3><p>{e(b)}</p></li>" for a, b in c["steps"])
        rows = [(m, next((v for k, v in m["specs"] if k in ("Weight", "Operating weight") and v != "Ask us"), "")) for m in self.all if not m["sold"]]
        rows = [(m, w) for m, w in rows if w]
        weights = "".join(f'<tr><th scope="row"><a href="{m["slug"]}.html">{e(m["name"])}</a></th><td>{e(w)}</td></tr>' for m, w in rows)
        pick = "".join(f'<option value="{e(w)}">{e(m["name"])}</option>' for m, w in rows)
        photo = next(b["photo"] for b in self.c["home"] if b["kind"] == "photo")
        need, areas = ("".join(f"<li>{e(x)}</li>" for x in words) for words in (c["need"][1], c["areas"]))
        return self.shell("delivery.html", f'{c["title"]} | {self.site}', c["search"], f'''
{self.head(c["title"], c["text"], "delivery")}
<section class="wrap block pick-up"><img src="{e(photo["src"])}" alt="{e(photo["text"])}"><div><h2>{e(c["collect"][0])}</h2><p>{e(c["collect"][1])}</p>
<ul><li>{solid("calendar")}<div><h3>By appointment</h3><p>{e(self.d["hours"].rstrip("."))}</p></div></li><li>{solid("truck")}<div><h3>Bring a trailer that can carry it</h3><div class="tow"><label class="vh" for="tow">Your machine</label><select id="tow">{pick}</select><output for="tow">weighs <b>{e(rows[0][1])}</b>, plus fuel and attachments</output></div></div></li></ul>
<div class="acts"><a class="btn yellow" href="{ask}">{e(c["collect"][2])}</a><a class="btn line" href="viewing.html">Arrange a viewing</a></div></div></section>
<section class="uk block" id="delivery"><div class="wrap"><div class="say"><h2>{e(c["deliver"][0])}</h2><p>{e(c["deliver"][1])}</p></div><img src="img/uk-map.svg" alt="Map of the UK, with England, Scotland, Wales and Northern Ireland marked" width="567" height="960"{LAZY}><div>{self.postcode()}<ul class="areas">{areas}</ul><h3>{e(c["need"][0])}</h3><ul class="ticks">{need}</ul></div></div></section>
<section class="block"><div class="wrap split"><div><h2>{e(c["order"])}</h2><p class="under">{e(c["order_text"])}</p></div><ol class="steps">{steps}</ol></div></section>
<section class="tint block"><div class="wrap split"><div><h2 id="weigh-h">{e(c["weights"])}</h2><p class="under">{e(c["weights_text"])}</p></div><table class="spec weigh" aria-labelledby="weigh-h"><tbody>{weights}</tbody></table></div></section>''', trail=((e(c["title"]), ""),))

    def rules(self, path, title, text, search, parts):
        """The privacy and terms pages. Their words are in legal.py."""
        office, covered = e(self.d["registered_office"]), [e(m["name"]) for m in self.all if not m["sold"] and dict(m["specs"]).get("Warranty") == "12 months"]
        swaps = {"{mail}": f'<a href="mailto:{self.email}">{self.email}</a>', "{tel}": f'<a href="{self.tel}">{self.phone}</a>', "{company}": e(self.d["company_no"]), "{office}": f" at {office}" if office else "", "{write}": f" You can also write to {office}." if office else "", "{warranty}": together(covered)}
        ids = [re.sub(r"[^a-z]+", "-", h.lower()).strip("-") for h, _ in parts]
        jump = "".join(f'<li><a href="#{i}">{h}</a></li>' for i, (h, _) in zip(ids, parts))
        body = "".join(f'<section aria-labelledby="{i}"><h2 id="{i}">{h}</h2>{re.sub(r"{[a-z]+}", lambda x: swaps[x.group()], words)}</section>' for i, (h, words) in zip(ids, parts))
        return self.shell(path, f"{title} | {self.site}", search, f'{self.head(title, text, "contact")}<div class="wrap block legal"><nav aria-labelledby="jump-h"><h2 id="jump-h">On this page</h2><ul>{jump}</ul></nav><div><p class="hint">Last updated {legal.UPDATED}</p>{body}</div></div>', trail=((title, ""),))

    def missing(self):
        page = self.shell("404.html", "Page not found | " + self.site, "", f'{self.head("We can’t find that page", "It may have moved. Choose a machine from the menu, or [ask us].")}<section class="wrap block"><div class="acts"><a class="btn" href="machines.html">See all machines</a></div></section>')
        return re.sub(r'(href|src)="(?![#/]|\w+:)', r'\1="/', page).replace('"./js/', '"/js/')  # works however deep the wrong address was

    def pages(self):
        """Every page on the site, by address."""
        out = {"index.html": self.home(), "machines.html": self.machines(), "enquire.html": self.enquire(), "contact.html": self.contact(), "viewing.html": self.contact(True), "callback.html": self.callback(), "delivery.html": self.delivery(), "about.html": self.our_story(),
               "privacy.html": self.rules("privacy.html", "Privacy", "What we do with your details.", "How SEBMM Limited uses and looks after your details.", legal.PRIVACY),
               "terms.html": self.rules("terms.html", "Terms", "How buying from us works, and your rights.", "Terms for using this website and buying machines from SEBMM Limited.", legal.TERMS), "404.html": self.missing()}
        if self.compared():
            out["compare.html"] = self.comparison()
        if self.questions():
            out["questions.html"] = self.all_questions()
        return {**out, **{m["slug"] + ".html": self.item(m) for m in self.all}}

    def sitemap(self):
        names = ["", "machines.html", *(["compare.html"] if self.compared() else []), *(m["slug"] + ".html" for m in self.all), *(["questions.html"] if self.questions() else []), "enquire.html", "contact.html", "viewing.html", "callback.html", "delivery.html", "about.html", "privacy.html", "terms.html"]
        return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{URL}{n}</loc></url>\n" for n in names) + "</urlset>\n"
