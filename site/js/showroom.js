{ // keeps these names separate from the other scripts
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

// The Machines menu opens when a mouse rests on it, or by click, touch or keyboard
const mores = [...document.querySelectorAll('.panel-button')], listOf = (b) => document.getElementById(b.getAttribute('aria-controls'));
const setMenu = (b, open) => { const list = listOf(b); if (list.hidden === !open) return; b.setAttribute('aria-expanded', open); list.hidden = !open; };
const shutAll = (but) => mores.forEach((b) => { if (b !== but) setMenu(b, false); });
mores.forEach((b) => {
  const item = b.parentElement; let timer = 0, byMouse = false;
  b.addEventListener('click', () => { const open = byMouse || b.getAttribute('aria-expanded') !== 'true'; byMouse = false; shutAll(b); setMenu(b, open); });
  item.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => { if (listOf(b).hidden) byMouse = true; shutAll(b); setMenu(b, true); }, 120); });
  item.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => { byMouse = false; if (!item.contains(document.activeElement) || !document.activeElement.matches(':focus-visible')) setMenu(b, false); }, 280); });
  item.addEventListener('focusout', (e) => { if (e.relatedTarget && !item.contains(e.relatedTarget)) shutAll(); });
});
document.addEventListener('keydown', (e) => { const b = e.key === 'Escape' && mores.find((x) => x.getAttribute('aria-expanded') === 'true'); if (b) { const inside = b.parentElement.contains(document.activeElement); shutAll(); if (inside) b.focus(); } });
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) shutAll(); });
// 3D machine chooser on the home page. It moves on by itself every few seconds until someone picks a machine,
// and waits while it is paused, pointed at, used from the keyboard, off screen or in a background tab.
const tabs = [...document.querySelectorAll('.tabs button')], stage = document.querySelector('.hero .stage'), TURN = 6000;
const show = (b) => {
  tabs.forEach((x) => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('[data-slot]').forEach((s) => { s.hidden = s.dataset.slot !== b.dataset.show; });
  const row = b.parentElement, left = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
  if (row.scrollWidth > row.clientWidth) row.scrollTo({ left, behavior: lessMotion.matches ? 'auto' : 'smooth' }); // phones: keep the chosen button in view
};
if (stage && tabs.length > 1) {
  let shown = 0, onScreen = false, pointed = false, last = performance.now();
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.4 }).observe(stage);
  stage.addEventListener('pointerenter', () => { pointed = true; }); stage.addEventListener('pointerleave', () => { pointed = false; });
  const timer = setInterval(() => {
    const now = performance.now(), gap = Math.min(500, now - last); last = now;
    const wait = lessMotion.matches || document.hidden || !onScreen || pointed || stage.querySelector(':focus-visible, .slot:not([hidden]) .pause.paused');
    shown = wait ? 0 : shown + gap;
    if (shown >= TURN) { shown = 0; show(tabs[(tabs.findIndex((b) => b.getAttribute('aria-pressed') === 'true') + 1) % tabs.length]); }
  }, 250);
  tabs.forEach((b) => b.addEventListener('click', () => { clearInterval(timer); show(b); }));
}
// If the menu has more links than fit across the screen, use the Machines button instead
const strip = document.querySelector('.bar > .wrap'), fit = () => { strip.classList.remove('tight'); strip.classList.toggle('tight', strip.scrollWidth > strip.clientWidth + 1); };
fit(); addEventListener('resize', fit); document.fonts.ready.then(fit); new ResizeObserver(fit).observe(strip.querySelector('.brand')); // also when the letter spacing changes
}
{ // Machine pages: the name, price and quote button follow down the page once the main button has gone
const bar = document.querySelector('.follow'), button = document.querySelector('.buy .btn');
if (bar && button) new IntersectionObserver(([e]) => { const past = !e.isIntersecting && e.boundingClientRect.top < 100 && e.boundingClientRect.height > 0; bar.classList.toggle('on', past); bar.inert = !past; document.documentElement.classList.toggle('past', past); }, { rootMargin: '-80px 0px 0px' }).observe(button);
}

{ // Comparison tables: a keyboard stop only when there's something to slide sideways
const tables = [...document.querySelectorAll('.compare')], fit = () => tables.forEach((t) => { if (t.scrollWidth > t.clientWidth + 1) t.tabIndex = 0; else t.removeAttribute('tabindex'); });
fit(); addEventListener('resize', fit); document.fonts.ready.then(fit);
// Phones: the footer's lists fold up
document.querySelectorAll('.foot .fold').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true')));
}

{ // The phone button splits into phone and WhatsApp: point at it, tap it, or press Enter
const ring = document.querySelector('.dial'), b = ring.querySelector('button'), first = ring.querySelector('.pair a'); let t = 0;
  const set = (on) => { clearTimeout(t); ring.classList.toggle('open', on); b.setAttribute('aria-expanded', on); };
  ring.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') set(true); });
  ring.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') t = setTimeout(() => { if (!ring.querySelector(':focus-visible')) set(false); }, 250); });
  b.addEventListener('click', () => { set(true); first.focus({ focusVisible: false }); });
  ring.addEventListener('focusout', (e) => { if (!ring.contains(e.relatedTarget) && !ring.matches(':hover')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ring.classList.contains('open')) { const inside = ring.contains(document.activeElement); set(false); if (inside) b.focus(); } });
  document.addEventListener('click', (e) => { if (!ring.contains(e.target)) set(false); });
}
{ // The first line of the home page heading names the machine on show
const box = document.querySelector('.turning');
  if (box) { const tabs = document.querySelector('.hero .tabs'); let now = box.textContent;
    const say = () => { const k = tabs.querySelector('[aria-pressed=true]')?.dataset.title; if (!k || k === now) return; now = k; box.querySelectorAll('.out').forEach((o) => o.remove()); const old = box.lastElementChild, next = document.createElement('span'); next.textContent = k; next.className = 'in'; box.append(next); next.offsetWidth; old.className = 'out'; next.className = ''; setTimeout(() => old.remove(), 450); };
    new MutationObserver(say).observe(tabs, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] }); } }
