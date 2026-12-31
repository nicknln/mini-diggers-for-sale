"""Writes the product pages of the combined design, reusing the header and footer from combined.html."""
import re
from pathlib import Path

OUT = Path(__file__).parent / "mockup" / "ideas"
home = (OUT / "combined.html").read_text()
PAGES = {"#diggers": "mini-diggers.html", "#loaders": "skip-loaders.html", "#tractors": "tractors.html", "#other": "other-machines.html", "#buckets": "rock-buckets.html"}  # menu sections that have a page

LOGOS = {"#loaders": "loader", "#tractors": "tractor", "#buckets": "bucket", "#other": "forklift"}


def shell(filename, title, desc, menu_hash, body, script=""):
    """Wrap a page body in the shared header and footer. Section links point back to the home page."""
    head = home[: home.index('<main id="main"')]
    head = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", head)
    head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + desc, head)
    head = head.replace('<link rel="stylesheet" href="combined.css">', '<link rel="stylesheet" href="combined.css"><link rel="stylesheet" href="product.css">')
    head = head.replace('class="brand" href="#main"', 'class="brand" href="combined.html"').replace("<span>Combined version</span>", f"<span>{title.split(' | ')[0]}</span>")
    head = re.sub(r'href="#(?!main|contact)([a-z]+)"', r'href="combined.html#\1"', head)
    for section, target in PAGES.items():
        current = ' aria-current="page"' if section == menu_hash else ""
        if current:
            head = head.replace(f'href="{target}"', f'href="{target}"{current}')
    # In the photo menu, go straight to the right machine
    for img, spot in (("barrow", "dumper"), ("forklift", "forklift"), ("generator", "generator")):
        head = re.sub(rf'href="other-machines.html"(?: aria-current="page")?><img src="../img/{img}.webp"', f'href="other-machines.html#{spot}"><img src="../img/{img}.webp"', head)
    # Every "Email about" link opens the enquiry form with that machine chosen
    body = re.sub(r'mailto:sales@sebmm\.co\.uk\?subject=([^"]+)', r'enquire.html?about=\1', body).replace(">Email about ", ">Ask about ")
    foot = home[home.index('  <footer class="contact"'): home.index("<script src=")].replace("</div>\n<script", "<script")
    foot = foot[: foot.index("</footer>") + 9]
    page = f'{head}<main id="main" tabindex="-1" data-logo="{LOGOS.get(menu_hash, "logo")}">\n{body}\n</main>\n{foot}\n<script src="digger.js"></script><script src="site.js"></script>{script}\n</body></html>\n'
    (OUT / filename).write_text(page)


CALL = "tel:+447901863646"
SMALL_TIP = '<span class="tip small">Call for price</span>'
TIP = f'<a class="tip" href="{CALL}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.3 1z"/></svg><span><b>Call for price</b> 07901 863 646</span></a>'
SPECS = [
    ("Price", "£3,500 + VAT", "£3,250 + VAT"),
    ("Bucket load", "450 kg", "250 kg"),
    ("Maximum unloading height", "1.8 m", "1.58 m"),
    ("Operating weight", "900 kg", "650 kg"),
    ("Width", "1.1 m", "1.15 m"),
    ("Engine", "Rato R480 V-twin, 740cc petrol", "Runtong R420 single cylinder, 408cc petrol"),
    ("Maximum power", "17 kW", "8.5 kW"),
]
rows = "".join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>' for a, b, c in SPECS)
KIT = [
    ("r480-forks", "Forks", "Pallet forks on a black frame"),
    ("r480-auger", "Auger", "Black auger with its mounting plate"),
    ("r480-sweeper", "Sweeper", "Sweeper with orange and blue bristles"),
    ("r480-mower", "Mower", "Black mower deck on four castor wheels"),
]
kit = "".join(f'<li><img src="../img/{f}.webp" alt="{alt}" loading="lazy"><h3>{n}</h3></li>' for f, n, alt in KIT)

shell(
    "skip-loaders.html",
    "Skip loaders from £3,250 + VAT | Mini Diggers For Sale",
    "Two new tracked skid steer loaders in the UK: the Huawai Dozer R480 at £3,500 + VAT and the R420 at £3,250 + VAT.",
    "#loaders",
    f"""
<section class="lead"><div class="wrap">
  <div class="lead-text"><h1>Skip loaders</h1>
    <p>Compact tracked loaders, also called skid steers. Two models, from £3,250 + VAT.</p>
    <a class="btn dark" href="{CALL}">Call 07901 863 646</a></div>
  <div class="dig" data-machine="loader"><img src="img/loader-still.webp" alt="" width="1200" height="900"><canvas role="img" aria-label="3D model of the black Dozer R480 scooping soil, turning and tipping it out"></canvas><button type="button" hidden>Pause animation</button></div>
</div></section>

<section class="wrap pair" aria-label="Our two loaders">
  <article><img src="../img/r480.webp" alt="Black Dozer R480 with its bucket on the ground"><h2>Huawai Dozer R480</h2>
    <p class="cost"><strong>£3,500 + VAT</strong> £4,200 inc. VAT</p>
    <p>The bigger of the two. It has a twin-cylinder engine, electric start and a triple-stage hydraulic pump, and four attachments are available for it. Late 2024 model.</p>
    <a class="btn" href="mailto:sales@sebmm.co.uk?subject=Dozer%20R480">Email about the R480</a></article>
  <article><img src="../img/r420.webp" alt="Yellow Dozer R420 with a black bucket"><h2>Huawai Dozer R420</h2>
    <p class="cost"><strong>£3,250 + VAT</strong> £3,900 inc. VAT</p>
    <p>Lighter and simpler, with a single-cylinder engine. It is 1.36 m high and just under 2 m long, with 150 mm of ground clearance.</p>
    <a class="btn" href="mailto:sales@sebmm.co.uk?subject=Dozer%20R420">Email about the R420</a></article>
</section>

<section class="compare"><div class="wrap">
  <h2 id="compare-h">Compare the two</h2>
  <table aria-labelledby="compare-h"><thead><tr><td></td><th scope="col">Dozer R480</th><th scope="col">Dozer R420</th></tr></thead><tbody>{rows}</tbody></table>
</div></section>

<section class="wrap kit"><div class="kit-text"><h2>Attachments for the R480</h2>
  <p>Buy all four with the machine for £2,000 + VAT. Bought separately, they’re £850 each.</p></div>
  <ul>{kit}</ul></section>

<section class="wrap close" aria-labelledby="close-h"><h2 id="close-h">A closer look at the R480</h2>
  <div><figure><img src="../img/r480-kit.webp" alt="R480 in the yard with its arms raised and the attachments laid out in front" loading="lazy"><figcaption>Arms raised, with all four attachments</figcaption></figure>
  <figure><img src="../img/r480-controls.webp" alt="R480 control panel with two joysticks, gauges and switches" loading="lazy"><figcaption>Controls and gauges</figcaption></figure>
  <figure><img src="../img/r480-engine.webp" alt="Close view of the R480 engine and oil filter" loading="lazy"><figcaption>Engine</figcaption></figure></div></section>
""",
)


# ---------- Mini diggers ----------
ASK = "Ask us"
DIGGERS = [  # name, short name, photo, alt, price, width, weight, digging depth, engine, comes with, description
    ("Huawai HE-10B", "HE-10B", "he10b", "Yellow Huawai HE-10B with its arm folded", 2500, "750 mm", "980 kg", "1.2 m", "Koop 192F, 7.5 kW", "1 bucket",
     "The lowest priced. At 750 mm wide it fits through most doorways and garden gates."),
    ("Rippa R06 Pro", "R06 Pro", "r06-side", "Blue Rippa R06 Pro with its bucket on the ground", 5250, "747 mm", ASK, ASK, "Kubota Z482, 8.2 kW", "3 buckets",
     "The narrowest, with a water-cooled Kubota engine, a boom that swings left and right, and LED work lights."),
    ("Rippa R10 Eco", "R10 Eco", "r10eco", "Blue Rippa R10 Eco with its buckets and breaker on the ground", 5500, "900 mm to 1.2 m", "1 ton", ASK, "Koop K192FE", "3 buckets, quick hitch, breaker",
     "2025 model with extending tracks and blade, armrest controls and a hydraulic finger. 12 month warranty, and finance is available."),
    ("Huawai HB-18E", "HB-18E", "hb18e", "Light blue Huawai HB-18E with its arm raised", 7500, "950 mm to 1.1 m", "1.8 ton", "2 m", "Kubota D722, 10.2 kW", "3 buckets, breaker, tool kit",
     "The heaviest. It digs to 2 m and reaches 3.3 m, with a swing boom and retractable tracks."),
    ("Rippa R10 Kubota", "R10 Kubota", "r10k", "Blue Rippa R10 with a roof and its arm extended", 7750, "900 mm to 1.2 m", "1 ton", ASK, "Kubota Z482", "3 buckets, quick hitch, breaker",
     "2026 model. An R10 with a water-cooled Kubota engine, roof lights and a 50 kg rear weight. 12 month warranty, and finance is available."),
    ("Rippa R13 Pro", "R13 Pro", "r13", "Blue Rippa R13 Pro in front of the yard sign", None, ASK, "1.2 ton", ASK, "Kubota D722", ASK,
     "Steel tracks, twin speed and hidden track motors. Call for the price and full specification."),
]
def slug(name):
    return name.lower().replace(" ", "-")


cards = table = ""
for name, short, img, alt, price, width, weight, depth, engine, kit_, text in DIGGERS:
    cost = f"<strong>£{price:,} + VAT</strong> £{price * 1.2:,.0f} inc. VAT" if price else TIP
    cards += (f'<li><img src="../img/{img}.webp" alt="{alt}" loading="lazy"><h2>{name}</h2><p class="cost">{cost}</p><p>{text}</p>'
              f'<a class="btn" href="{slug(name)}.html">See the {short}</a></li>')
    cells = "".join(f"<td>{c}</td>" for c in (f"£{price:,}" if price else f'<a href="{CALL}">Call for price</a>', width, weight, depth, engine, kit_))
    table += f'<tr><th scope="row"><a href="{slug(name)}.html">{short}</a></th>{cells}</tr>'

shell(
    "mini-diggers.html",
    "Mini diggers from £2,500 + VAT | Mini Diggers For Sale",
    "Six new mini diggers up to 1.8 tons from Rippa and Huawai, from £2,500 + VAT, with prices, widths and engines compared.",
    "#diggers",
    f"""
<section class="lead sky"><div class="wrap">
  <div class="lead-text"><h1>New mini diggers</h1>
    <p>Six models up to 1.8 tons, from £2,500 + VAT. The narrowest is 747 mm wide.</p>
    <a class="btn dark" href="{CALL}">Call 07901 863 646</a></div>
  <div class="dig" data-machine="digger"><img src="img/digging-blue-still.webp" alt="" width="1200" height="900"><canvas data-paint="#0b57c9" role="img" aria-label="3D model of a blue mini digger scooping soil from a pile and swinging round to tip it out"></canvas><button type="button" hidden>Pause animation</button></div>
</div></section>

<section class="wrap" aria-label="Our mini diggers"><ul class="models">{cards}</ul></section>

<section class="compare"><div class="wrap">
  <h2 id="compare-h">Compare all six</h2>
  <div class="scroller" role="region" aria-labelledby="compare-h" tabindex="0"><table class="wide" aria-labelledby="compare-h"><thead><tr><th scope="col">Model</th><th scope="col">Price + VAT</th><th scope="col">Width</th><th scope="col">Weight</th><th scope="col">Digs to</th><th scope="col">Engine</th><th scope="col">Comes with</th></tr></thead><tbody>{table}</tbody></table></div>
  <p class="note">Where a machine shows two widths, the tracks extend from the first to the second.</p>
</div></section>
""",
)


# ---------- Tractors ----------
shell(
    "tractors.html",
    "Titan 504 tractors from £6,000 + VAT | Mini Diggers For Sale",
    "New 2025 Titan 504 compact tractor, 50hp and 4x4, from £6,000 + VAT with a 12 month warranty. Flail and topper available.",
    "#tractors",
    f"""
<section class="lead green"><div class="wrap">
  <div class="lead-text"><h1>Titan 504 tractors</h1>
    <p>New 50hp, 4x4 compact tractors from £6,000 + VAT, with a 12 month warranty.</p>
    <a class="btn" href="{CALL}">Call 07901 863 646</a></div>
  <div class="dig" data-machine="tractor"><img src="img/tractor-still.webp" alt="" width="1200" height="900"><canvas role="img" aria-label="3D model of a green Titan 504 tractor mowing long grass with a red flail"></canvas><button type="button" hidden>Pause animation</button></div>
</div></section>

<section class="wrap offer" aria-labelledby="price-h">
  <img src="../img/tractor.webp" alt="Green and blue Titan 504 tractors side by side in the yard">
  <div><h2 id="price-h">Choose your tyres</h2>
    <table class="sizes" aria-labelledby="price-h"><thead><tr><th scope="col">Tractor</th><th scope="col">Price</th></tr></thead><tbody><tr><th scope="row">Agri tyres</th><td><strong>£6,000 + VAT</strong>£7,200 inc. VAT</td></tr><tr><th scope="row">Turf tyres</th><td><strong>£6,500 + VAT</strong>£7,800 inc. VAT</td></tr></tbody></table>
    <p>The price is for the tractor on its own. Finance is available.</p>
    <a class="btn" href="mailto:sales@sebmm.co.uk?subject=Titan%20504%20tractor">Email about a tractor</a></div>
</section>

<section class="compare"><div class="wrap">
  <h2 id="spec-h">What comes as standard</h2>
  <table class="spec" aria-labelledby="spec-h"><tbody>
    <tr><th scope="row">Model</th><td>Titan 504, new 2025 model, traditional style</td></tr>
    <tr><th scope="row">Power</th><td>50hp</td></tr>
    <tr><th scope="row">Drive</th><td>Four-wheel drive</td></tr>
    <tr><th scope="row">Fuel pump</th><td>Mechanical, with no computers</td></tr>
    <tr><th scope="row">Hydraulics</th><td>Two auxiliary services, for attachments with two functions</td></tr>
    <tr><th scope="row">PTO shaft</th><td>Included</td></tr>
    <tr><th scope="row">Front weights</th><td>Included</td></tr>
    <tr><th scope="row">Warranty</th><td>12 months</td></tr></tbody></table>
</div></section>

<section class="wrap offer flip" aria-labelledby="mow-h">
  <img src="../img/tractor-flail.webp" alt="Blue Titan tractor in long grass with a red flail mower on the back" loading="lazy">
  <div><h2 id="mow-h">Add a flail or a topper</h2>
    <p>Either one is £1,000 extra when you buy a tractor.</p>
    <a class="btn" href="mailto:sales@sebmm.co.uk?subject=Titan%20504%20with%20flail%20or%20topper">Email about attachments</a></div>
</section>

<section class="wrap close" aria-labelledby="close-h"><h2 id="close-h">A closer look</h2>
  <div class="even"><figure><img src="../img/tractor-blue.webp" alt="Blue Titan 504 seen from the front corner" loading="lazy"><figcaption>Titan 504 in blue</figcaption></figure>
  <figure><img src="../img/tractor-dash.webp" alt="Steering wheel, dials and ignition key" loading="lazy"><figcaption>Steering wheel and dials</figcaption></figure>
  <figure><img src="../img/tractor-rear.webp" alt="Rear linkage arms with four hydraulic couplings above" loading="lazy"><figcaption>Rear linkage and hydraulic couplings</figcaption></figure></div></section>
""",
)


# ---------- Other machines ----------
def machine(spot, name, img, alt, price, facts, text, subject, flip=False):
    rows = "".join(f'<tr><th scope="row">{a}</th><td>{b}</td></tr>' for a, b in facts)
    table = f'<table class="facts" aria-labelledby="{spot}-h"><tbody>{rows}</tbody></table>' if facts else ""
    return f"""
<section class="wrap offer tall{' flip' if flip else ''}" id="{spot}" aria-labelledby="{spot}-h">
  <img src="../img/{img}.webp" alt="{alt}" loading="lazy">
  <div><h2 id="{spot}-h">{name}</h2>
    <p class="cost"><strong>£{price:,} + VAT</strong> £{price * 1.2:,.0f} inc. VAT</p>
    <p>{text}</p>{table}
    <a class="btn" href="mailto:sales@sebmm.co.uk?subject={subject.replace(" ", "%20")}">Email about the {subject.split(" ")[-1]}</a></div>
</section>"""


shell(
    "other-machines.html",
    "Forklift, tracked dumper and generator | Mini Diggers For Sale",
    "Titan 2.5 ton forklift at £7,500 + VAT, Titan tracked dumper at £3,000 + VAT and a 15 kW silent generator at £2,750 + VAT.",
    "#other",
    f"""
<section class="lead steel"><div class="wrap">
  <div class="lead-text"><h1>Forklift, dumper and generator</h1>
    <p>Three more machines for the yard or site, from £2,750 + VAT.</p>
    <a class="btn dark" href="{CALL}">Call 07901 863 646</a></div>
  <div class="dig" data-machine="forklift"><img src="img/forklift-still.webp" alt="" width="1200" height="900"><canvas role="img" aria-label="3D model of a red Titan forklift lifting an orange generator on a pallet"></canvas><button type="button" hidden>Pause animation</button></div>
</div></section>
"""
    + machine("forklift", "Titan 2.5 ton forklift", "forklift-side", "Red Titan forklift from the side, with its forks lowered", 7500, [],
              "A 2.5 ton lift truck with an overhead guard, front lights and a load guard behind the forks. Call us for the lift height and full specification.", "Titan 2.5 ton forklift")
    + machine("dumper", "Titan tracked dumper", "dumper", "Yellow Titan tracked dumper with a black front scoop", 3000,
              [("Lift and tip", "1,000 mm"), ("Width", "700 mm"), ("Engine", "212cc, 7hp petrol, single cylinder"), ("Warranty", "12 months"), ("Approval", "CE approved")],
              "A stand-on barrow that loads itself with a hydraulic scoop, then lifts and tips. New 2025 model.", "Titan tracked dumper", True)
    + machine("generator", "15 kW silent generator", "generator-wide", "Orange 15 kilowatt generator on a wooden pallet", 2750, [],
              "A 15 kW generator in a closed cabinet. Call us for the full specification.", "15 kW silent generator")
    + """
<section class="wrap close after" aria-labelledby="close-h"><h2 id="close-h">A closer look</h2>
  <div class="even"><figure><img src="../img/forklift-front.webp" alt="Forklift from the front, showing the mast, load guard and forks" loading="lazy"><figcaption>Forklift mast and forks</figcaption></figure>
  <figure><img src="../img/forklift-engine.webp" alt="Forklift engine with the cover open" loading="lazy"><figcaption>Forklift engine</figcaption></figure>
  <figure><img src="../img/dumper-lift.webp" alt="Scissor lift raised under the dumper’s skip" loading="lazy"><figcaption>Dumper with its lift raised</figcaption></figure></div></section>
""",
)


# ---------- Rock buckets ----------
BUCKETS = [("13 to 14 ton machines", "65 mm", 1750), ("20 ton machines", "80 mm", 2250), ("30 to 45 ton machines", "90 mm", 2750)]
sizes = "".join(f'<tr><th scope="row">{fits}</th><td>{pin}</td><td><strong>£{p:,} + VAT</strong>£{p * 1.2:,.0f} inc. VAT</td></tr>' for fits, pin, p in BUCKETS)
shell(
    "rock-buckets.html",
    "Hardox rock buckets from £1,750 + VAT | Mini Diggers For Sale",
    "Hardox rock buckets for 13 to 45 ton excavators, with 65, 80 or 90 mm pins. From £1,750 + VAT.",
    "#buckets",
    f"""
<section class="lead pale"><div class="wrap">
  <div class="lead-text"><h1>Hardox rock buckets</h1>
    <p>Heavy-duty buckets for 13 to 45 ton excavators, from £1,750 + VAT.</p>
    <a class="btn dark" href="{CALL}">Call 07901 863 646</a></div>
  <div class="dig" data-machine="bucket"><img src="img/bucket-still.webp" alt="" width="1200" height="900"><canvas role="img" aria-label="3D model of a black rock bucket with yellow teeth, scooping up rock and tipping it out"></canvas><button type="button" hidden>Pause animation</button></div>
</div></section>
<section class="wrap offer tall" aria-labelledby="sizes-h">
  <img src="../img/bucket-front.webp" alt="Black rock bucket from the front, with six yellow teeth and yellow side cutters" loading="lazy">
  <div><h2 id="sizes-h">Three sizes</h2>
    <p>Choose by the weight of your machine, then check the pin size matches.</p>
    <table class="sizes" aria-labelledby="sizes-h"><thead><tr><th scope="col">Fits</th><th scope="col">Pin</th><th scope="col">Price</th></tr></thead><tbody>{sizes}</tbody></table>
    <a class="btn" href="mailto:sales@sebmm.co.uk?subject=Hardox%20rock%20bucket">Email about a bucket</a>
    <p class="note">Not sure of your pin size? Call us with your make and model.</p></div>
</section>
<section class="wrap close" aria-labelledby="close-h"><h2 id="close-h">A closer look</h2>
  <div class="even"><figure><img src="../img/bucket-angle.webp" alt="Rock bucket from an angle, showing the open mouth, teeth and side cutters" loading="lazy"><figcaption>Six teeth and bolt-on side cutters</figcaption></figure>
  <figure><img src="../img/bucket-side.webp" alt="Side of a rock bucket, showing the wear blocks along its base" loading="lazy"><figcaption>Wear blocks along the base</figcaption></figure>
  <figure><img src="../img/bucket-pin.webp" alt="Steel pin held in the bucket’s mounting ear by a bolt" loading="lazy"><figcaption>Pins and mounting ears</figcaption></figure></div></section>
""",
)


# ---------- A page for each digger ----------
RIPPA = "SEBMM is the authorised UK supplier for Rippa."
R10 = ["Telescopic tracks and blade", "Top boom cylinder with guards", "Armrest controls", "Hydraulic finger on a pedal", "Hidden track motors", "Three buckets", "Quick hitch", "Breaker, with nitrogen gas and regulator"]
MORE = {  # photos (first is the main one), extra specs, what it comes with, finance
    "HE-10B": ("he10b", ["Yellow Huawai HE-10B diggers in a row", "Orange Huawai HE-10B with its arm folded", "HE-10B from the front, showing how narrow it is", "Hand levers in front of the seat", "Arm and bucket", "View along the arm to the seat and levers"],
        [("Reach", "2.45 m"), ("Blade digs to", "200 mm")], ["One bucket"], False),
    "R06 Pro": ("r06", ["Blue Rippa R06 Pro with its arm out", "Black adjustable seat", "Control levers and rubber floor mat", "Kubota engine with the cover open", "R06 Pro from behind", "R06 Pro with its arm raised and blade down", "Arm and swing boom", "Swing boom joint", "Blade and tracks"],
        [("Cooling", "Water-cooled"), ("Boom", "Swings left and right"), ("Lights", "LED work lights")], ["Three buckets", "Adjustable seat with safety belt and removable headrest", "Anti-slip rubber floor mat", "LED work lights and light-up logo"], False),
    "R10 Eco": ("r10eco", ["Blue Rippa R10 Eco with its buckets and breaker", "Seat with armrest controls", "Front guard with levers and gauges", "Arm with the hydraulic finger", "Engine with the cover open", "R10 Eco with its buckets and breaker, seen from the side", "R10 Eco from the front", "Extending track frame", "Swing boom joint", "Arm and bucket"],
        [("Model year", "2025"), ("Roof", "Four post"), ("Warranty", "12 months"), ("Approval", "CE approved")], R10, True),
    "HB-18E": ("hb18e", ["Light blue Huawai HB-18E with its arm raised", "Black bucket", "Breaker and tool kit", "Kubota engine", "Swing boom joint", "Rubber track"],
        [("Reach", "3.3 m"), ("Dumping height", "2.1 m"), ("Height", "2.2 m"), ("Track length", "1.3 m"), ("Track width", "180 mm"), ("Ground clearance", "385 mm"), ("Climbs", "Up to 40 degrees")], ["Three buckets", "Breaker with refill gas", "Tool kit"], False),
    "R10 Kubota": ("r10k", ["Blue Rippa R10 Kubota with its arm out", "Seat with armrest controls", "Kubota engine bay with the cover open", "Front guard with pull handles", "R10 Kubota from behind", "Engine and battery", "Starter motor"],
        [("Model year", "2026"), ("Cooling", "Water-cooled, with glow plugs"), ("Roof", "Four post, with lights, cage and pull handles"), ("Rear weight", "50 kg"), ("Warranty", "12 months"), ("Approval", "CE approved")], R10, True),
    "R13 Pro": ("r13", ["Blue Rippa R13 Pro in front of the yard sign", "Seat, controls and tracks", "Arm with the hydraulic finger", "R13 Pro from behind", "Kubota engine with the cover open", "Track motor cover", "Track motor and steel track"],
        [("Tracks", "Steel"), ("Speeds", "Two")], ["Hidden track motors", "Upgraded drive motors"], False),
}
for n, (name, short, img, alt, price, width, weight, depth, engine, kit_, text) in enumerate(DIGGERS):
    key, alts, extra, comes, finance = MORE[short]
    cost = f"<strong>£{price:,} + VAT</strong> £{price * 1.2:,.0f} inc. VAT" if price else TIP
    thumbs = "".join(f'<li><button type="button" aria-pressed="{"true" if i == 0 else "false"}"><img src="../img/d-{key}-{i + 1}.webp" alt="{a}"></button></li>' for i, a in enumerate(alts[:5]))
    photos = "".join(f'<li><a href="../img/d-{key}-{i + 1}.webp">{a}</a></li>' for i, a in enumerate(alts))
    specs = [("Width", width), ("Weight", weight), ("Digs to", depth), ("Engine", engine)] + extra
    spec_rows = "".join(f'<tr><th scope="row">{a}</th><td>{b}</td></tr>' for a, b in specs)
    others = "".join(f'<li><a href="{slug(d[0])}.html"><img src="../img/{d[2]}.webp" alt="" loading="lazy"><strong>{d[0]}</strong>{f"£{d[4]:,} + VAT" if d[4] else SMALL_TIP}</a></li>' for d in (DIGGERS[(n + 1) % 6], DIGGERS[(n + 2) % 6], DIGGERS[(n - 1) % 6]))
    shell(
        f"{slug(name)}.html",
        f"{name} mini digger{f' £{price:,} + VAT' if price else ''} | Mini Diggers For Sale",
        f"{name} mini digger: {engine} engine, {'width ' + width if width != ASK else 'weight ' + weight}. {f'£{price:,} + VAT.' if price else 'Call for price.'}",
        "#diggers",
        f"""
<div class="wrap crumb"><a href="mini-diggers.html">All mini diggers</a></div>
<section class="wrap item" aria-labelledby="item-h">
  <div class="shots"><div class="big"><img id="shot" src="../img/d-{key}-1.webp" alt="{alts[0]}" width="1200" height="1200"><button class="btn" id="open" type="button">See all {len(alts)} photos</button></div><ul aria-label="Photos">{thumbs}</ul></div>
  <dialog id="box" aria-label="{name} photos"><div class="top-row"><p id="count" role="status"></p><button type="button" id="shut">Close</button></div>
    <img id="full" src="data:," alt=""><p id="cap" aria-hidden="true"></p>
    <button type="button" id="prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><button type="button" id="next" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button>
    <ul id="strip" hidden>{photos}</ul></dialog>
  <div class="buy"><h1 id="item-h">{name}</h1><p class="cost">{cost}</p>
    {'<p class="tag">Finance available</p>' if finance else ''}
    <p>{text.replace(", and finance is available", "")}{' ' + RIPPA if name.startswith("Rippa") else ''}</p>
    <div class="acts"><a class="btn" href="{CALL}">Call 07901 863 646</a><a class="btn line" href="enquire.html?about={name.replace(' ', '%20')}">Ask about the {short}</a></div>
    <h2>What comes with it</h2><ul class="ticks">{''.join(f'<li>{c}</li>' for c in comes)}</ul></div>
</section>
<section class="compare"><div class="wrap"><h2 id="spec-h">Specification</h2><table class="spec" aria-labelledby="spec-h"><tbody>{spec_rows}</tbody></table></div></section>
<section class="wrap others" aria-labelledby="others-h"><h2 id="others-h">Other mini diggers</h2><ul>{others}</ul></section>
""",
        script='<script src="gallery.js"></script>',
    )

# ---------- Enquiry form ----------
ITEMS = [d[0] for d in DIGGERS] + ["Dozer R480", "Dozer R420", "Titan 504 tractor", "Titan 504 with flail or topper", "Hardox rock bucket", "Titan 2.5 ton forklift", "Titan tracked dumper", "15 kW silent generator", "Used excavator"]
shell(
    "enquire.html", "Ask about a machine | Mini Diggers For Sale", "Send SEBMM a question about a mini digger, loader, tractor or other machine.", "",
    f"""
<section class="wrap ask"><div><h1>Ask about a machine</h1><p>Fill this in and it opens as an email to us, ready to send. Or call <a href="{CALL}">07901 863 646</a> if it’s quicker.</p>
  <form id="ask"><p class="need">Fill in every box unless it says optional.</p>
    <label for="about-f">Machine</label><select id="about-f" name="about"><option value="">Not sure yet</option>{''.join(f'<option>{i}</option>' for i in ITEMS)}</select>
    <label for="name-f">Your name</label><input id="name-f" name="name" autocomplete="name" required>
    <label for="tel-f">Phone number</label><input id="tel-f" name="tel" type="tel" autocomplete="tel" required>
    <label for="mail-f">Email (optional)</label><input id="mail-f" name="email" type="email" autocomplete="email">
    <label for="msg-f">Your question</label><textarea id="msg-f" name="message" rows="5" required></textarea>
    <button class="btn" type="submit">Email this question</button><p id="sent" role="status"></p></form></div>
  <div class="side"><h2>Prefer to email?</h2><p><a href="mailto:sales@sebmm.co.uk">sales@sebmm.co.uk</a></p><h2>Come and see it</h2><p>Call first to arrange a viewing.</p><p><span class="tbc">Your town and postcode</span></p><p><span class="tbc">Your days and hours</span></p></div></section>
""",
    script='<script src="ask.js"></script>',
)
