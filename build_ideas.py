"""Writes the five alternative directions into mockup/ideas/. Run: python3 build_ideas.py"""
from pathlib import Path
OUT = Path(__file__).parent / "mockup" / "ideas"
TEL, HREF, MAIL, NEXT = "07901 863 646", "tel:+447901863646", "sales@sebmm.co.uk", "not-built.html"
IDEAS = [("1-the-lift", "The lift"), ("2-the-list", "The list"), ("3-stacking-panels", "Stacking panels"), ("4-photo-menu", "Photo menu"), ("5-the-yard", "The yard")]
# name, spec line, price, photo, alt, group
STOCK = [
    ("Huawai HE-10B", "980 kg, 750 mm wide", "£2,500 + VAT", "he10b", "Yellow and orange Huawai HE-10B micro diggers", "diggers"),
    ("Rippa R06 Pro", "Kubota engine, 747 mm wide", "£5,250 + VAT", "r06", "Blue Rippa R06 Pro mini digger", "diggers"),
    ("Rippa R10 Eco", "1 ton, breaker included", "£5,500 + VAT", "r10eco", "Rippa R10 Eco with buckets and breaker", "diggers"),
    ("Huawai HB-18E", "1.8 ton, digs to 2 m", "£7,500 + VAT", "hb18e", "Light blue Huawai 1.8 ton mini digger", "diggers"),
    ("Rippa R10 Kubota", "1 ton, extending tracks", "£7,750 + VAT", "r10k", "Blue Rippa R10 with its arm extended", "diggers"),
    ("Rippa R13 Pro", "1.2 ton, Kubota engine", "Call for price", "r13", "Rippa R13 Pro in front of the yard sign", "diggers"),
    ("Dozer R420 loader", "Tracked, 250 kg bucket load", "£3,250 + VAT", "r420", "Yellow Dozer R420 tracked loader", "loaders"),
    ("Dozer R480 loader", "Tracked, 450 kg bucket load", "£3,500 + VAT", "r480", "Black Dozer R480 tracked loader", "loaders"),
    ("Titan 504 tractor", "50hp, 4x4, 12 month warranty", "From £6,000 + VAT", "tractor", "Green and blue Titan 504 tractors", "tractors"),
    ("Titan tracked dumper", "700 mm wide, lifts and tips", "£3,000 + VAT", "barrow", "Yellow Titan tracked dumper", "more"),
    ("Titan 2.5 ton forklift", "2.5 ton", "£7,500 + VAT", "forklift", "Red Titan forklift", "more"),
    ("Silent generator", "15 kW", "£2,750 + VAT", "generator", "Orange 15 kW generator", "more"),
    ("Hardox rock buckets", "For 13 to 45 tonne machines", "From £1,750 + VAT", "bucket", "Black rock bucket with yellow teeth", "more"),
]
CONTACT = f'''<section class="contact" id="contact" aria-labelledby="ch"><div class="wrap"><div><h2 id="ch">Call to arrange a viewing</h2><p>SEBMM Limited, the authorised UK Rippa supplier.</p></div><div><a class="no" href="{HREF}">{TEL}</a><a href="mailto:{MAIL}">{MAIL}</a></div></div></section>'''
BRAND = '<a class="brand" href="#main"><canvas data-digger="logo" aria-hidden="true"></canvas><span>Mini Diggers<br>For Sale</span></a>'
TELA = f'<a class="tel" href="{HREF}"><span class="vh">Call </span>{TEL}</a>'

def head(links):
    return f'<header class="wrap head">{BRAND}<nav class="links" aria-label="Main">' + "".join(f'<a href="{h}">{t}</a>' for t, h in links) + f"</nav>{TELA}</header>"

def write(i, css, body, js=""):
    body = body.replace(" + VAT", "\u00a0+\u00a0VAT").replace(" mm", "\u00a0mm")
    slug, name = IDEAS[i]
    prev, nxt = IDEAS[i - 1][0], IDEAS[(i + 1) % 5][0]
    (OUT / f"{slug}.html").write_text(f'''<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Idea {i + 1}: {name} | Mini Diggers For Sale</title><link rel="icon" href="img/logo-3d.png"><link rel="stylesheet" href="common.css">
<style>{css}</style></head><body>
<a class="skip" href="#main">Skip to main content</a>
<nav class="switch" aria-label="Mockup ideas"><a href="index.html">All ideas</a><span>Idea {i + 1} of 5: {name}</span><span><a href="{prev}.html">Previous</a> &nbsp; <a href="{nxt}.html">Next</a></span></nav>
{body}
{CONTACT}
<script src="digger.js"></script><script>{js}</script></body></html>''', encoding="utf-8")

# ---------------------------------------------------------------- 1. The lift
CH = [("diggers", "Mini diggers", "Six new models up to 1.8 tonnes. Three of them are narrow enough or adjustable for tight access.", "From £2,500 + VAT", "r10k", "Blue Rippa R10 mini digger"),
      ("loaders", "Skip loaders", "Compact tracked loaders. Forks, auger, sweeper and mower are available for the R480.", "From £3,250 + VAT", "r480", "Black Dozer R480 tracked loader"),
      ("tractors", "Tractors", "The Titan 504 is a 50hp 4x4 with a mechanical fuel pump and a 12 month warranty.", "From £6,000 + VAT", "tractor", "Green and blue Titan tractors"),
      ("buckets", "Rock buckets", "Hardox buckets for demolition work, with pins from 65 to 90 mm.", "From £1,750 + VAT", "bucket", "Rock bucket with yellow teeth")]
CH[0] = (CH[0][0], CH[0][1], "Six new models up to 1.8 tonnes, including two that are 750 mm wide or less.", *CH[0][3:])
write(0, '''
.head { position: sticky; top: 0; z-index: 5; background: #fff; }
.lift { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 2rem; }
.stage { position: sticky; top: 4.5rem; height: calc(100svh - 4.5rem); display: grid; place-items: center; align-self: start; order: 2; }
.stage canvas { width: 112%; max-width: none; height: auto; aspect-ratio: 4 / 3; margin-inline: -6%; }
.step { min-height: 78svh; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 0.75rem; }
.step h1 { font-size: clamp(1.875rem, 1.4rem + 1.6vw, 2.75rem); } .step h2 { font-size: 1.625rem; }
.step p { max-width: 27em; color: var(--muted); } .step .price { color: var(--ink); }
.step img { width: min(100%, 19rem); aspect-ratio: 3 / 2; object-fit: cover; border-radius: 4px; }
@media (max-width: 52rem) { .lift { display: block; } .stage { height: 15rem; background: linear-gradient(#fff 88%, #fff0); z-index: 2; margin-inline: calc(-1 * var(--gutter)); } .stage canvas { width: auto; height: 14.5rem; margin: 0; } .step { min-height: 0; padding-block: 2.5rem 4rem; } }
''', head([(c[1], "#" + c[0]) for c in CH] + [("Contact", "#contact")]) + '''
<main id="main" tabindex="-1" class="wrap"><div class="lift"><div class="stage"><canvas id="big" data-digger="lift" role="img" aria-label="3D model of a yellow excavator with a bucket of soil"></canvas></div>
<div class="steps"><section class="step"><h1>New mini diggers, in the UK and ready to go</h1><p>We visit the factories, check the machines and keep our regular stock here. Come and see one before you buy.</p><a class="btn" href="#diggers">See the machines</a></section>'''
+ "".join(f'<section class="step" id="{i}"><img src="../img/{im}.webp" alt="{alt}"><h2>{n}</h2><p>{t}</p><p class="price">{p}</p><a class="btn" href="{NEXT}">See all {n.lower()}</a></section>' for i, n, t, p, im, alt in CH)
+ "</div></div></main>", '''
{ const d = new Digger(document.getElementById('big')), steps = document.querySelectorAll('.step'), box = document.querySelector('.steps');
  // Each new section raises or lowers the bucket
  follow(() => through(box) * (steps.length - 1), (v) => d.lift(still ? 0.7 : wave(v))); }''')

# ---------------------------------------------------------------- 2. The list
rows, seen = "", set()
for n, s, p, im, alt, g in STOCK:
    anchor = "" if g in seen else f' id="{g}"'; seen.add(g)
    rows += f'<li{anchor}><a href="{NEXT}"><img src="../img/{im}.webp" alt=""><span class="n">{n}</span><span class="s">{s}</span><span class="p">{p}</span></a></li>'
pics = "".join(f'<img src="../img/{im}.webp" alt="">' for _, _, _, im, _, _ in STOCK)
write(1, '''
html { scroll-padding-top: 0; } body { background: #e9ecef; }
.intro { padding-block: 2.5rem 1rem; } .intro h1 { font-size: clamp(1.75rem, 1.4rem + 1.2vw, 2.375rem); max-width: 18em; } .intro p { margin-top: 0.625rem; }
.stock { position: relative; padding-block: 12svh 30svh; }
.view { position: sticky; top: calc(50svh - 13rem); height: 26rem; margin-bottom: -26rem; display: grid; place-items: center; pointer-events: none; }
.view div { position: relative; width: min(34rem, 42vw); height: 100%; border-radius: 4px; overflow: hidden; }
.view img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.25s; } .view img.on { opacity: 1; }
.still .view img { transition: none; }
.stock li { scroll-margin-top: 48svh; }
.stock a { display: grid; grid-template-columns: 1fr min(36rem, 45vw) 1fr; align-items: center; min-height: 4.75rem; color: #55606c; text-decoration: none; }
.stock a img { display: none; }
.stock .n { font-size: 1.25rem; font-weight: 600; grid-column: 1; } .stock .s { grid-column: 3; padding-left: 1.25rem; } .stock .p { grid-column: 3; padding-left: 1.25rem; font-weight: 650; margin-top: -1.25rem; } .stock .s { margin-bottom: -0.25rem; }
.stock li.on a { color: var(--ink); } .stock li.on .n { color: var(--fence); font-weight: 700; } .stock a:hover .n { text-decoration: underline; }
.dock { position: sticky; bottom: 1rem; z-index: 6; display: flex; justify-content: center; pointer-events: none; }
.dock ul { display: flex; gap: 0.25rem; padding: 0.3125rem; border-radius: 6px; background: var(--ink); color: #fff; pointer-events: auto; }
.dock a { display: flex; align-items: center; min-height: 2.75rem; padding-inline: 1rem; border-radius: 4px; font-size: 0.9375rem; text-decoration: none; } .dock a:hover { background: #33404e; } .dock a[aria-current] { background: var(--yellow); color: var(--ink); font-weight: 600; }
.dock :focus-visible { outline-color: var(--yellow); box-shadow: none; }
@media (max-width: 52rem) { .view { display: none; } .stock { padding-block: 1rem 2rem; } .stock li { scroll-margin-top: 1rem; } .stock a { grid-template-columns: 6.5rem 1fr; gap: 0 1rem; padding-block: 0.625rem; color: var(--ink); } .stock a img { display: block; grid-row: 1 / 4; width: 6.5rem; height: 5rem; object-fit: cover; border-radius: 4px; } .stock .n, .stock .s, .stock .p { grid-column: 2; padding: 0; margin: 0; } .stock .n { font-size: 1.0625rem; } .dock a { padding-inline: 0.75rem; font-size: 0.875rem; } }
''', head([]) + f'''
<main id="main" tabindex="-1"><div class="wrap intro"><h1>Every machine we sell, with the price</h1><p>New stock, in the UK and ready to go. Scroll the list to see each one.</p></div>
<div class="wrap stock"><div class="view" aria-hidden="true"><div>{pics}</div></div><ul id="rows">{rows}</ul></div>
<nav class="dock" aria-label="Machine types"><ul><li><a href="#diggers" aria-current="true">Diggers</a></li><li><a href="#loaders">Loaders</a></li><li><a href="#tractors">Tractors</a></li><li><a href="#more">More</a></li></ul></nav></main>''', '''
{ const rows = [...document.querySelectorAll('#rows li')], pics = document.querySelectorAll('.view img'), tabs = document.querySelectorAll('.dock a');
  const order = rows.map((r) => r.id); let group = ''; const groups = order.map((id) => (group = id || group));
  const pick = () => { const mid = innerHeight / 2; let best = 0, dist = 1e9;
    rows.forEach((r, i) => { const b = r.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < dist) { dist = d; best = i; } });
    rows.forEach((r, i) => r.classList.toggle('on', i === best)); pics.forEach((p, i) => p.classList.toggle('on', i === best));
    tabs.forEach((t) => t.hash === '#' + groups[best] ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')); };
  addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick(); }''')

# ---------------------------------------------------------------- 3. Stacking panels
PAN = [("start", "New mini diggers, in the UK and ready to go", "Six models from £2,500 + VAT. Come and see one before you buy.", "See mini diggers", "hero", "Rippa R10 Eco in the yard with its buckets and breaker", "#0c4f95", "#fff"),
       ("loaders", "Skip loaders", "Tracked loaders with up to 450 kg bucket load, from £3,250 + VAT.", "See skip loaders", "r480", "Black Dozer R480 tracked loader", "#f7b500", "#16202b"),
       ("tractors", "Tractors", "Titan 504, 50hp and 4x4, from £6,000 + VAT. 12 month warranty.", "See tractors", "tractor", "Green and blue Titan tractors", "#1f4a33", "#fff"),
       ("buckets", "Hardox rock buckets", "Heavy-duty buckets for 13 to 45 tonne machines, from £1,750 + VAT.", "See rock buckets", "bucket", "Rock bucket with yellow teeth", "#e4e7ea", "#16202b"),
       ("more", "Dumpers, forklifts and generators", "Tracked dumper £3,000, forklift £7,500 and 15 kW generator £2,750, all + VAT.", "See other machines", "forklift", "Red Titan forklift", "#a32018", "#fff")]
write(2, '''
.head { position: sticky; top: 0; z-index: 9; max-width: none; background: #fff; }
.panel { position: sticky; top: 4.5rem; height: calc(100svh - 4.5rem); min-height: 26rem; display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); overflow: hidden; background: var(--bg); color: var(--fg); }
.panel > div { align-self: center; padding: 2rem clamp(1.5rem, 5vw, 5rem); } .panel h1, .panel h2 { font-size: clamp(1.75rem, 1.4rem + 1.3vw, 2.5rem); } .panel p { margin: 0.875rem 0 1.5rem; max-width: 24em; font-size: 1.0625rem; }
.panel .btn { background: var(--fg); color: var(--bg); } .panel .btn:hover { text-decoration: underline; }
.panel > .pic { overflow: hidden; height: 100%; padding: 0; align-self: stretch; } .pic img { width: 100%; height: 112%; object-fit: cover; transform: translateY(calc(var(--p, 0) * -10%)); }
.dots { position: fixed; right: 1rem; top: 50%; translate: 0 -50%; z-index: 8; background: #fff; border-radius: 4px; padding: 0.25rem; box-shadow: 0 1px 8px #0003; } .dots a { display: block; min-height: 1.75rem; padding: 0.1875rem 0.75rem; font-size: 0.875rem; text-decoration: none; border-left: 3px solid transparent; } .dots a:hover { text-decoration: underline; } .dots a[aria-current] { border-color: var(--fence); font-weight: 650; }
.contact { position: relative; z-index: 9; }
.still .panel { position: static; }
@media (max-width: 52rem) { .panel { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); } .panel > div:first-child { padding: 1.75rem var(--gutter); } .panel p { margin-block: 0.5rem 1rem; } .dots { display: none; } }
''', head([]) + '<main id="main" tabindex="-1">' + "".join(
    f'<section class="panel" data-id="{i}" style="--bg:{bg};--fg:{fg}"><div><h{1 if k == 0 else 2}>{h}</h{1 if k == 0 else 2}><p>{t}</p><a class="btn" href="{NEXT}">{b}</a></div><div class="pic"><img src="../img/{im}.webp" alt="{alt}"></div></section>'
    for k, (i, h, t, b, im, alt, bg, fg) in enumerate(PAN)) + '</main><nav class="dots" aria-label="Machine types"><a href="#start">Mini diggers</a><a href="#loaders">Skip loaders</a><a href="#tractors">Tractors</a><a href="#buckets">Rock buckets</a><a href="#more">Other machines</a></nav>', '''
{ const panels = [...document.querySelectorAll('.panel')], main = document.querySelector('main'), dots = [...document.querySelectorAll('.dots a')];
  const at = () => (scrollY - main.offsetTop + 72) / panels[0].offsetHeight;
  const go = (i) => scrollTo({ top: main.offsetTop - 72 + i * panels[0].offsetHeight, behavior: still ? 'auto' : 'smooth' });
  dots.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); go(i); panels[i].querySelector('.btn').focus({ preventScroll: true }); }));
  // Keep a focused button from sitting underneath a later panel
  panels.forEach((p, i) => p.addEventListener('focusin', () => { if (Math.abs(at() - i) > 0.4) go(i); }));
  follow(at, (v) => { panels.forEach((p, i) => still || p.style.setProperty('--p', Math.min(1, Math.max(-0, v - i)))); const n = Math.min(panels.length - 1, Math.max(0, Math.round(v))); dots.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }); }''')

# ---------------------------------------------------------------- 4. Photo menu
MENU = [("Mini diggers", "From £2,500", "r10eco"), ("Skip loaders", "From £3,250", "r480"), ("Tractors", "From £6,000", "tractor"), ("Rock buckets", "From £1,750", "bucket"), ("Tracked dumper", "£3,000", "barrow"), ("Forklift", "£7,500", "forklift"), ("Generator", "£2,750", "generator"), ("Used excavators", "Call for stock", "used")]
write(3, '''
.bar { position: sticky; top: 0.75rem; z-index: 9; margin: 0.75rem auto -5.25rem; width: min(100% - 1.5rem, 64rem); }
.bar .head { padding-inline: 0.75rem 1.25rem; background: #fff; border-radius: 6px; box-shadow: 0 2px 14px #0002; }
.bar .btn { cursor: pointer; font-family: inherit; }
.mega { position: absolute; inset: calc(100% + 0.5rem) 0 auto; padding: 1rem; background: #fff; border-radius: 6px; box-shadow: 0 10px 40px #0004; max-height: calc(100svh - 7rem); overflow: auto; } .mega[hidden] { display: none; }
.mega ul { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; } .mega a { display: block; text-decoration: none; font-size: 0.875rem; color: var(--muted); } .mega img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: 4px; margin-bottom: 0.375rem; } .mega strong { display: block; font-size: 1rem; color: var(--ink); font-weight: 650; } .mega a:hover strong { text-decoration: underline; }
.hero { position: relative; height: min(46rem, 92svh); overflow: hidden; } .hero > img { width: 100%; height: 118%; object-fit: cover; object-position: 50% 60%; transform: translateY(calc(var(--p, 0) * 8%)); }
.hero div { position: absolute; left: max(var(--gutter), calc((100% - 64rem) / 2)); bottom: 2.5rem; padding: 1.5rem 1.75rem; width: min(26rem, 100% - 2 * var(--gutter)); background: #fff; border-radius: 6px; } .hero h1 { font-size: 1.75rem; } .hero p { margin-block: 0.5rem 1rem; color: var(--muted); }
.row { padding-block: 3.5rem; } .row h2 { font-size: 1.5rem; text-align: center; }
.flow { display: flex; gap: 1.25rem; margin-top: 1.5rem; padding: 1rem max(1rem, calc(50% - 13rem)); overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: thin; } .flow li { flex: 0 0 min(26rem, 82vw); scroll-snap-align: center; transform: scale(calc(1 - var(--d, 0) * 0.14)); } .flow a { display: block; text-decoration: none; } .flow img { width: 100%; aspect-ratio: 5 / 4; object-fit: cover; border-radius: 6px; margin-bottom: 0.75rem; } .flow strong { font-weight: 650; font-size: 1.125rem; display: block; } .flow span { color: var(--muted); display: flex; justify-content: space-between; gap: 1rem; } .flow a:hover strong { text-decoration: underline; }
.arrows { display: flex; justify-content: center; gap: 0.5rem; margin-top: 1rem; } .arrows button { min-height: 2.75rem; padding-inline: 1.125rem; border: 1px solid var(--muted); border-radius: 4px; background: #fff; font: inherit; font-size: 0.9375rem; color: var(--ink); cursor: pointer; } .arrows button:hover { background: var(--tint); }
.about { background: var(--tint); } .about .wrap { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 2rem; padding-block: 2rem; } .about canvas { width: 100%; height: auto; aspect-ratio: 4 / 3; } .about h2 { font-size: 1.5rem; } .about p { margin-top: 0.75rem; max-width: 32em; }
@media (max-width: 52rem) { .mega ul { grid-template-columns: 1fr 1fr; } .about .wrap { grid-template-columns: 1fr; } .bar .head { gap: 0.625rem; } .bar .tel { display: none; } }
''', f'''<header class="bar"><div class="head">{BRAND}{TELA}<button class="btn" id="mb" type="button" aria-expanded="false" aria-controls="mega">Machines</button></div>
<nav class="mega" id="mega" aria-label="Machines" hidden><ul>''' + "".join(f'<li><a href="{NEXT}"><img src="../img/{im}.webp" alt=""><strong>{n}</strong>{p}{"" if "Call" in p else " + VAT"}</a></li>' for n, p, im in MENU) + '''</ul></nav></header>
<main id="main" tabindex="-1"><section class="hero"><img src="../img/he10b.webp" alt="Yellow and orange Huawai micro diggers lined up in the yard"><div><h1>New mini diggers, in the UK and ready to go</h1><p>From £2,500 + VAT. Come and see the machine before you buy.</p><a class="btn" href="#six">See all six</a></div></section>
<section class="row" id="six" aria-labelledby="sixh"><h2 id="sixh">Our six mini diggers</h2><ul class="flow" id="flow" tabindex="0" aria-label="Mini diggers, scroll sideways">''' + "".join(f'<li><a href="{NEXT}"><img src="../img/{im}.webp" alt="{alt}"><strong>{n}</strong><span><span>{s}</span><b class="price" style="color:var(--ink)">{p}</b></span></a></li>' for n, s, p, im, alt, g in STOCK if g == "diggers") + '''</ul><div class="arrows"><button type="button" data-d="-1">Previous</button><button type="button" data-d="1">Next</button></div></section>
<section class="about"><div class="wrap"><canvas data-digger="lift" data-auto role="img" aria-label="3D model of a yellow excavator lifting soil"></canvas><div><h2>Checked by us, kept in the UK</h2><p>We visit the factories in person to check every product meets our standard, and our regular stock is kept here in the UK.</p><p>We’re the authorised UK supplier for Rippa.</p></div></div></section></main>''', '''
{ const b = document.getElementById('mb'), m = document.getElementById('mega'), set = (o) => { m.hidden = !o; b.setAttribute('aria-expanded', o); b.textContent = o ? 'Close' : 'Machines'; };
  b.addEventListener('click', () => set(m.hidden)); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } }); document.addEventListener('click', (e) => { if (!e.target.closest('.bar')) set(false); });
  document.querySelector('.bar').addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('.bar')) set(false); });
  const hero = document.querySelector('.hero'); follow(() => scrollY / hero.offsetHeight, (v) => still || hero.style.setProperty('--p', -Math.min(1, v)));
  const f = document.getElementById('flow'), li = [...f.children], size = () => { if (still) return; const mid = f.getBoundingClientRect().left + f.clientWidth / 2; li.forEach((x) => { const r = x.getBoundingClientRect(); x.style.setProperty('--d', Math.min(1, Math.abs(r.left + r.width / 2 - mid) / r.width).toFixed(3)); }); };
  f.addEventListener('scroll', size, { passive: true }); addEventListener('resize', size); f.scrollLeft = li[1].offsetWidth + 20; size();
  document.querySelectorAll('.arrows button').forEach((x) => x.addEventListener('click', () => f.scrollBy({ left: x.dataset.d * (li[0].offsetWidth + 20), behavior: still ? 'auto' : 'smooth' }))); }''')

# ---------------------------------------------------------------- 5. The yard
signs, seen = "", set()
for n, s, p, im, alt, g in STOCK:
    anchor = "" if g in seen else f' data-group="{g}"'; seen.add(g)
    signs += f'<li{anchor}><a href="{NEXT}"><img src="../img/{im}.webp" alt="{alt}"><strong>{n}</strong><span>{s}</span><b class="price">{p}</b></a></li>'
write(4, '''
.yard { position: relative; height: var(--len, 500vh); }
.scene { position: sticky; top: 0; height: 100svh; min-height: 34rem; overflow: clip; display: flex; flex-direction: column; background: linear-gradient(#dcebf5, #f4f8fa 6.5rem, #f4f8fa); }
.scene .head { position: relative; z-index: 3; width: 100%; flex: none; }
.fence { position: absolute; inset: 6.75rem 0 21%; background: linear-gradient(90deg, #0003 2px, #0000 2px), linear-gradient(#0000 32%, #0002 32% calc(32% + 2px), #0000 calc(32% + 2px) 68%, #0002 68% calc(68% + 2px), #0000 calc(68% + 2px)), var(--fence); background-size: 22rem 100%, auto, auto; background-position-x: var(--fx, 0), 0, 0; }
.ground { position: absolute; inset: auto 0 0; height: 21%; background: #b98d63; border-top: 6px solid #8d6845; }
.signs { position: relative; z-index: 1; display: flex; align-items: flex-start; gap: 3.5rem; margin-top: 3.75rem; padding-inline: max(var(--gutter), calc((100vw - 72rem) / 2)); width: max-content; transform: translateX(var(--x, 0)); }
.signs > li { flex: none; width: min(19rem, 70vw); } .signs .say { width: min(24rem, 82vw); color: #fff; padding-top: 1.5rem; } .say h1 { font-size: 2.125rem; } .say p { margin-block: 0.75rem 1.25rem; font-size: 1.0625rem; }
.signs li > a:not(.btn) { display: grid; padding: 0.625rem 0.625rem 0.875rem; background: #fff; border-radius: 2px; text-decoration: none; box-shadow: 0 4px 10px #0004; } .signs a img { width: 100%; height: clamp(8rem, 27svh, 14rem); object-fit: cover; margin-bottom: 0.625rem; } .signs strong { font-weight: 650; font-size: 1.0625rem; } .signs span { color: var(--muted); font-size: 0.9375rem; } .signs a:hover strong { text-decoration: underline; }
.truck { position: absolute; z-index: 2; bottom: 4%; left: calc(4% + var(--t, 0) * 1%); width: clamp(14rem, 36vw, 33rem); pointer-events: none; }
.jump { position: absolute; z-index: 3; right: var(--gutter); bottom: 3.25rem; display: flex; gap: 0.25rem; padding: 0.25rem; background: #fff; border-radius: 4px; } .jump button { min-height: 2.5rem; padding-inline: 0.875rem; border: 0; border-radius: 3px; background: none; color: var(--ink); font: inherit; font-size: 0.9375rem; cursor: pointer; } .jump button:hover { background: var(--tint); } .jump [aria-current] { background: var(--yellow); font-weight: 600; }
.still .yard { height: auto; } .still .scene { position: relative; height: auto; } .still .signs { flex-wrap: wrap; width: auto; gap: 2rem; padding-bottom: 20rem; } .still .jump { display: none; }
@media (max-width: 52rem) { .signs { gap: 1.75rem; } .jump { left: var(--gutter); justify-content: space-between; } .jump button { padding-inline: 0.625rem; font-size: 0.875rem; } .truck { bottom: 14%; } .ground { height: 27%; } .fence { bottom: 27%; } .say h1 { font-size: 1.75rem; } }
''', f'''<main id="main" tabindex="-1"><div class="yard"><div class="scene">{head([("Contact", "#contact")])}<div class="fence"></div><div class="ground"></div>
<ul class="signs"><li class="say"><h1>Take a drive round the yard</h1><p>New machines, in the UK and ready to go. Scroll down to drive along the fence.</p><a class="btn" href="{HREF}">Call {TEL}</a></li>{signs}</ul>
<canvas class="truck" data-digger="drive" aria-hidden="true"></canvas>
<div class="jump" role="group" aria-label="Drive to"><button type="button" data-to="diggers">Diggers</button><button type="button" data-to="loaders">Loaders</button><button type="button" data-to="tractors">Tractors</button><button type="button" data-to="more">More</button></div></div></div></main>''', '''
{ const yard = document.querySelector('.yard'), scene = document.querySelector('.scene'), signs = document.querySelector('.signs'), d = new Digger(document.querySelector('.truck')), btns = [...document.querySelectorAll('.jump button')];
  let run = 0; const size = () => { run = Math.max(0, signs.scrollWidth - innerWidth); if (!still) yard.style.setProperty('--len', run + scene.offsetHeight + 'px'); }; size(); addEventListener('resize', size); addEventListener('load', size);
  const stop = (el) => Math.min(run, Math.max(0, el.offsetLeft - innerWidth * 0.34)), go = (el) => scrollTo({ top: yard.offsetTop + stop(el), behavior: still ? 'auto' : 'smooth' });
  btns.forEach((b) => b.addEventListener('click', () => go(signs.querySelector(`[data-group="${b.dataset.to}"]`))));
  // Tabbing to a sign drives to it
  if (!still) signs.addEventListener('focusin', (e) => { const li = e.target.closest('li'), r = li.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) go(li); });
  follow(() => Math.min(run, Math.max(0, scrollY - yard.offsetTop)), (x) => { if (still) return d.frame(0);
    scene.style.setProperty('--x', -x + 'px'); scene.style.setProperty('--fx', -x + 'px'); scene.style.setProperty('--t', run ? x / run * 14 : 0);
    d.frame(Math.floor(x / 5) % 8);
    let cur = 'diggers'; signs.querySelectorAll('[data-group]').forEach((s) => { if (stop(s) <= x + 40) cur = s.dataset.group; }); btns.forEach((b) => b.dataset.to === cur ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }); }''')

# ---------------------------------------------------------------- Chooser and placeholder
ABOUT = ["The 3D digger stays on screen and raises or lowers its bucket as each type of machine scrolls in.", "All 13 products in one list with prices. The photo in the middle changes as you scroll.", "Each type of machine gets a full screen with its own colour, sliding over the last one.", "One Machines button opens a menu made of photos. The diggers sit in a sideways gallery.", "Your blue fence, with the machines hung on it as signs. Scrolling drives the digger along."]
def simple(name, title, body, css=""):
    (OUT / name).write_text(f'<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title}</title><link rel="icon" href="img/logo-3d.png"><link rel="stylesheet" href="common.css"><style>{css}</style></head><body><main class="wrap" id="main">{body}</main><script src="digger.js"></script></body></html>', encoding="utf-8")
simple("index.html", "Five ideas | Mini Diggers For Sale", '<h1>Five ideas for the website</h1><p>Open one and scroll. The new 3D digger is in the header of each.</p><p class="new"><a href="combined.html"><img src="img/combined.jpg" alt=""><strong>Combined version</strong></a><span>The header and footer you picked, with the panels from idea 3. The digger at the bottom digs on its own.</span></p><h2>The five ideas it came from</h2><ol>' + "".join(f'<li><a href="{s}.html"><img src="img/{s}.jpg" alt=""><strong>{i + 1}. {n}</strong></a><p>{ABOUT[i]}</p></li>' for i, (s, n) in enumerate(IDEAS)) + "</ol>", '''
main { padding-block: 3rem; } .new { margin-block: 2rem 3rem; max-width: 44rem; } .new img { width: 100%; border: 1px solid var(--line); border-radius: 4px; margin-bottom: 0.625rem; } .new strong { display: block; font-size: 1.25rem; font-weight: 650; } .new span { color: var(--muted); } h2 { font-size: 1.375rem; } h1 { font-size: 1.875rem; } h1 + p { margin-top: 0.5rem; color: var(--muted); } ol { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr)); gap: 2rem 1.5rem; margin-top: 2rem; } li img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: top; border: 1px solid var(--line); border-radius: 4px; margin-bottom: 0.625rem; } li strong { font-size: 1.125rem; font-weight: 650; } li p { color: var(--muted); max-width: 30em; }''')
simple(NEXT, "Not in this mock | Mini Diggers For Sale", '<h1>This page isn’t in the mock</h1><p style="margin-block:.75rem 1.5rem">Each idea is a single page for now, so you can compare the feel.</p><a class="btn" href="combined.html" id="back">Go back</a><script>document.getElementById("back").addEventListener("click", (e) => { if (history.length > 1) { e.preventDefault(); history.back(); } });</script>', "main { padding-block: 4rem; }")
