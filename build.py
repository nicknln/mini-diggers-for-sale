"""Writes the mockup pages into mockup/. Run: python3 build.py"""
from pathlib import Path

OUT = Path(__file__).parent / "mockup"
TEL = "07901 863 646"
TEL_HREF = "tel:+447901863646"
MAIL = "sales@sebmm.co.uk"
SOON = "coming-next.html"
CURRENT_PAGE = 'aria-current="page"'
CURRENT_ITEM = 'aria-current="true"'

NAV = [
    ("Mini diggers", "excavators.html"),
    ("Skip loaders", "index.html#skip-loaders"),
    ("Tractors", "index.html#tractors"),
    ("All machines", "index.html#machines"),
    ("About", "index.html#about"),
    ("Contact", "#contact"),
]

SCRIPT = """
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  function setMenu(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
  });

  var main = document.getElementById('main-photo');
  if (main) document.querySelector('.thumbs').addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    main.src = a.href;
    main.alt = a.querySelector('img').alt;
    this.querySelector('[aria-current]').removeAttribute('aria-current');
    a.setAttribute('aria-current', 'true');
  });
});
"""


def attr(text, on):
    return " " + text if on else ""


def gbp(n):
    return f"£{n:,.0f}"


def price(n):
    if n is None:
        return '<p class="price">Call for price</p>'
    return f'<p class="price">{gbp(n)} <small>+ VAT</small></p><p class="inc">{gbp(n * 1.2)} including VAT</p>'


def page(name, title, desc, body, current=None):
    body = body.replace(" + VAT", "\u00a0+\u00a0VAT").replace(" mm", "\u00a0mm")
    items = "".join(
        f'<li><a href="{h}"{attr(CURRENT_PAGE, h == current)}>{t}</a></li>' for t, h in NAV
    )
    (OUT / name).write_text(f"""<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="img/logo.png">
<link rel="stylesheet" href="style.css">
<script>{SCRIPT}</script>
</head>
<body>
<a class="skip" href="#main">Skip to main content</a>
<header>
  <div class="wrap top">
    <a class="brand" href="index.html"><img src="img/logo.png" alt="" width="168" height="127"><span>Mini Diggers For Sale</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav class="nav" id="nav" aria-label="Main"><ul>{items}</ul></nav>
    <a class="top-phone" href="{TEL_HREF}"><span class="vh">Call </span>{TEL}</a>
  </div>
</header>
<main id="main" tabindex="-1">
{body}
</main>
<section class="contact on-blue" id="contact" aria-labelledby="contact-h">
  <div class="wrap section contact-in">
    <div>
      <h2 id="contact-h">Call to arrange a viewing</h2>
      <p>Ask about stock, sizes or which machine suits the job. If you prefer to write, email us and we’ll get back to you.</p>
    </div>
    <div>
      <a class="big" href="{TEL_HREF}">{TEL}</a>
      <a class="mail" href="mailto:{MAIL}">{MAIL}</a>
    </div>
  </div>
</section>
<footer class="wrap foot"><p>SEBMM Limited. Company registration no. 14769587. VAT no. 43786163.</p></footer>
</body>
</html>
""", encoding="utf-8")


# ---------- Home ----------
FEATURED = [
    ("Huawai HE-10B", "980 kg, 750 mm wide", 2500, "he10b", "Yellow Huawai HE-10B micro diggers in the yard", SOON),
    ("Rippa R10 Kubota", "1 ton, extending tracks, breaker included", 7750, "r10k", "Blue Rippa R10 mini digger with its arm extended", "rippa-r10-kubota.html"),
    ("Huawai HB-18E", "1.8 ton, Kubota engine, digs to 2 m", 7500, "hb18e", "Light blue Huawai 1.8 ton mini digger", SOON),
]
featured = "".join(
    f'<li><img src="img/{img}.webp" alt="{alt}"><h3><a href="{href}">{n}</a></h3><p>{line}</p>'
    f'<p class="tag">{gbp(p)} + VAT</p></li>'
    for n, line, p, img, alt, href in FEATURED
)

RANGE = [  # id, name, line, image, alt
    ("skip-loaders", "Skip loaders", "Tracked loaders from £3,250 + VAT", "r480", "Black Dozer R480 tracked loader with bucket"),
    ("tractors", "Tractors", "Titan 504, 50hp 4x4, from £6,000 + VAT", "tractor", "Green and blue Titan 504 tractors side by side"),
    ("rock-buckets", "Rock buckets", "From £1,750 + VAT", "bucket", "Black rock bucket with yellow teeth and side cutters"),
    ("dumper", "Tracked dumper", "£3,000 + VAT", "barrow", "Yellow Titan tracked dumper with a front scoop"),
    ("forklift", "Forklift", "£7,500 + VAT", "forklift", "Red Titan 2.5 ton forklift"),
    ("generator", "Generator", "£2,750 + VAT", "generator", "Orange 15 kilowatt generator in a sound-proof cabinet"),
    ("used", "Used excavators", "Call for stock", "used", "Used yellow tracked excavator parked by trees"),
]
range_items = "".join(
    f'<li id="{i}"><img src="img/{img}.webp" alt="{alt}" loading="lazy"><h3><a href="{SOON}">{n}</a></h3><p>{line}</p></li>'
    for i, n, line, img, alt in RANGE
)

page("index.html", "Mini diggers for sale | New excavators, loaders and tractors",
     "New mini diggers from £2,500 + VAT, plus tracked loaders, tractors, dumpers and rock buckets. UK stock, ready to go.", f"""
<section class="hero on-blue">
  <div class="hero-text">
    <h1>New mini diggers, in the UK and ready to go</h1>
    <p>Prices start at £2,500 + VAT. Come and see the machine before you buy.</p>
    <a class="btn btn-call" href="excavators.html">See all mini diggers</a>
  </div>
  <img src="img/hero.webp" width="1368" height="1200" alt="Blue Rippa R10 Eco mini digger in the yard with its three buckets and breaker laid out in front">
</section>

<section class="section" aria-labelledby="diggers-h">
  <div class="wrap">
    <div class="head-row"><h2 id="diggers-h">Mini diggers</h2><a href="excavators.html">See all six models</a></div>
    <ul class="cards">{featured}</ul>
  </div>
</section>

<section class="section range" id="machines" aria-labelledby="range-h">
  <div class="wrap">
    <h2 id="range-h">Other machines and buckets</h2>
    <ul class="cards mixed">{range_items}</ul>
  </div>
</section>

<section class="section" id="about" aria-labelledby="about-h">
  <div class="wrap about">
    <img src="img/r13.webp" loading="lazy" alt="Rippa R13 Pro mini digger in front of the SEBMM sign on the yard fence">
    <div>
      <h2 id="about-h">About us</h2>
      <p>We’re SEBMM, the authorised UK supplier for Rippa. We visit the factories in person to check every product meets our standard, and our regular stock is kept here in the UK.</p>
      <p>Rippa R10 diggers and Titan tractors come with a 12 month warranty, and finance is available on both.</p>
    </div>
  </div>
</section>
""")

# ---------- Excavators ----------
DIGGERS = [
    ("Huawai HE-10B", "he10b", "Yellow Huawai HE-10B micro digger", 2500, [("Weight", "980 kg"), ("Width", "750 mm"), ("Digs to", "1.2 m"), ("Engine", "Koop 192F"), ("Includes", "1 bucket")], SOON),
    ("Rippa R06 Pro", "r06", "Blue Rippa R06 Pro mini digger", 5250, [("Width", "747 mm"), ("Engine", "Kubota Z482, 8.2 kW"), ("Includes", "3 buckets")], SOON),
    ("Rippa R10 Eco", "r10eco", "Rippa R10 Eco with buckets and breaker", 5500, [("Weight", "1 ton class"), ("Width", "900 to 1,200 mm, extending tracks"), ("Engine", "Koop K192FE"), ("Includes", "3 buckets, quick hitch, breaker")], SOON),
    ("Huawai HB-18E", "hb18e", "Light blue Huawai 1.8 ton mini digger", 7500, [("Weight", "1.8 ton"), ("Width", "950 to 1,100 mm, extending tracks"), ("Digs to", "2 m"), ("Engine", "Kubota D722, Euro 5"), ("Includes", "3 buckets, breaker, tool kit")], SOON),
    ("Rippa R10 Kubota Z482", "r10k", "Rippa R10 with Kubota engine", 7750, [("Weight", "1 ton class"), ("Width", "900 to 1,200 mm, extending tracks"), ("Engine", "Kubota Z482, water-cooled"), ("Includes", "3 buckets, quick hitch, breaker")], "rippa-r10-kubota.html"),
    ("Rippa R13 Pro", "r13", "Rippa R13 Pro mini digger", None, [("Weight", "1.2 ton"), ("Engine", "Kubota D722"), ("Tracks", "Steel, twin speed")], SOON),
]
rows = ""
for n, img, alt, p, facts, href in DIGGERS:
    dl = "".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in facts)
    rows += (f'<li><img src="img/{img}.webp" alt="{alt}" loading="lazy"><div><h2><a href="{href}">{n}</a></h2>'
             f'<dl class="facts">{dl}</dl></div><div class="buyline">{price(p)}'
             f'<a class="btn btn-line" href="{href}">View details<span class="vh"> of {n}</span></a></div></li>')

page("excavators.html", "New mini diggers and excavators | Mini Diggers For Sale",
     "Six new mini diggers up to 1.8 tonnes, with prices, widths and engines side by side.", f"""
<div class="wrap">
  <div class="page-head">
    <h1>New mini diggers</h1>
    <p class="lede">Six machines up to 1.8 tonnes, lowest price first.</p>
  </div>
  <ul class="rows">{rows}</ul>
</div>
""", "excavators.html")

# ---------- Product ----------
PHOTOS = [
    ("r10k", "Rippa R10 Kubota from the front, arm extended"),
    ("r10k-2", "Rear of the R10 showing the blade and ballast weight"),
    ("r10k-7", "Operator’s seat with armrest pilot controls"),
    ("r10k-3", "Front guard, foot pedals and control levers"),
    ("r10k-4", "Engine bay with the cover open"),
    ("r10k-5", "Close view of the Kubota Z482 engine"),
]
thumbs = "".join(
    f'<li><a href="img/{f}.webp"{attr(CURRENT_ITEM, i == 0)}><img src="img/{f}.webp" alt="{a}"></a></li>'
    for i, (f, a) in enumerate(PHOTOS)
)
SPEC = [
    ("Engine", "Kubota Z482 water-cooled diesel, with pre-heat glow plugs"),
    ("Track width", "900 mm in, 1,200 mm out. The blade extends to match."),
    ("Track motors", "Hidden, 2026 model"),
    ("Controls", "Armrest pilot controls, with a thumb control for the swing boom"),
    ("Hydraulic finger", "Worked from the pedal"),
    ("Roof", "Four posts, with lights, cage and pull handles"),
    ("Ballast", "50 kg rear weight"),
    ("Protection", "Top boom cylinder and guards"),
    ("Approval", "CE approved"),
]
spec = "".join(f'<tr><th scope="row">{k}</th><td>{v}</td></tr>' for k, v in SPEC)

page("rippa-r10-kubota.html", "Rippa R10 Kubota Z482 mini digger, £7,750 + VAT | Mini Diggers For Sale",
     "2026 Rippa R10 with Kubota Z482 diesel, extending tracks, three buckets, quick hitch and breaker. £7,750 + VAT.", f"""
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="excavators.html">Mini diggers</a></li><li aria-current="page">Rippa R10 Kubota</li></ol></nav>
  <div class="product">
    <div>
      <img class="main-photo" id="main-photo" src="img/r10k.webp" alt="{PHOTOS[0][1]}">
      <ul class="thumbs" aria-label="Photos">{thumbs}</ul>
    </div>
    <div class="buy">
      <h1>Rippa R10 Kubota Z482</h1>
      <p class="sub">1 ton mini digger, 2026 model, from the authorised UK Rippa supplier</p>
      {price(7750)}
      <div class="actions">
        <a class="btn btn-call" href="{TEL_HREF}">Call {TEL}</a>
        <a class="btn btn-line" href="mailto:{MAIL}?subject=Rippa%20R10%20Kubota%20Z482">Email about this digger</a>
      </div>
      <h2>Included in the price</h2>
      <ul class="ticks">
        <li>Three buckets</li>
        <li>Quick hitch</li>
        <li>Breaker, with nitrogen gas and a regulator to charge it</li>
        <li>12 month warranty</li>
      </ul>
      <p class="note">Finance is available. Call us to talk it through.</p>
    </div>
  </div>
</div>
<section class="section spec" aria-labelledby="spec-h">
  <div class="wrap spec-in">
    <h2 id="spec-h">Specification</h2>
    <table><caption class="vh">Rippa R10 Kubota Z482 specification</caption><tbody>{spec}</tbody></table>
  </div>
</section>
""", "excavators.html")

page(SOON, "Page not in the mockup yet | Mini Diggers For Sale", "Placeholder for pages still to be built.", """
<div class="wrap section">
  <h1>This page isn’t in the mockup yet</h1>
  <p class="lede">The finished site will have a page here in the same style as the Rippa R10 Kubota page.</p>
  <p class="actions" style="margin-top:2rem"><a class="btn btn-call" href="rippa-r10-kubota.html">See the Rippa R10 Kubota page</a><a class="btn btn-line" href="index.html">Back to home</a></p>
</div>
""")
